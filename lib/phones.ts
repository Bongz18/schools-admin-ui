// Turns a school's stored phone line into labelled groups of numbers, so each number can be
// shown on its own line (never split across lines) and dialled on its own.
//
// "Admissions +263 77 565 4235 / +263 77 328 5539 · Secretary 0773 747 030"
//   -> [{ label: "Admissions", numbers: [...] }, { label: "Secretary", numbers: [...] }]

export type PhoneNumber = { display: string; href: string | null };
export type PhoneGroup = { label: string | null; note: string | null; numbers: PhoneNumber[] };

const digitsOf = (s: string) => s.replace(/[^\d+]/g, "");

function hrefFor(display: string, previous: string | null): string | null {
  let digits = digitsOf(display);
  // "+263 54 2224930 / 2223153": the second number borrows the first one's prefix.
  if (previous && !digits.startsWith("+") && !digits.startsWith("0")) {
    const missing = previous.length - digits.length;
    if (missing > 0) digits = previous.slice(0, missing) + digits;
  }
  return digits.replace(/\+/g, "").length >= 6 ? `tel:${digits}` : null;
}

function parseGroup(raw: string, out: PhoneGroup[]) {
  let text = raw.trim();
  let note: string | null = null;

  // Bracketed extras: "(WhatsApp +263 772 169 831)" becomes its own group; "(Bulawayo landlines)" a note.
  for (const match of [...text.matchAll(/\(([^)]*)\)/g)]) {
    text = text.replace(match[0], " ").trim();
    if (match[1].replace(/\D/g, "").length >= 6) parseGroup(match[1], out);
    else note = match[1].trim();
  }

  const firstDigit = text.search(/[+\d]/);
  if (firstDigit === -1) return;
  const label = text.slice(0, firstDigit).replace(/[:\-–]\s*$/, "").trim() || null;

  const numbers: PhoneNumber[] = [];
  let previous: string | null = null;
  for (const piece of text.slice(firstDigit).split(/\s*\/\s*|\s*,\s*|\s+or\s+/i)) {
    const display = piece.trim().replace(/\s+/g, " ");
    if (!display) continue;
    // "772 169 830/1": a short ending means "…830 or …831"; keep it with the number before.
    if (numbers.length && digitsOf(display).length < 4) {
      numbers[numbers.length - 1].display += `/${display}`;
      continue;
    }
    const href = hrefFor(display, previous);
    numbers.push({ display, href });
    if (href) previous = href.slice(4);
  }
  if (numbers.length) out.unshift({ label, note, numbers });
}

export function parsePhones(phone: string | null | undefined): PhoneGroup[] {
  if (!phone) return [];
  const groups: PhoneGroup[] = [];
  for (const part of phone.split(/\s*[·;]\s*/)) {
    const found: PhoneGroup[] = [];
    parseGroup(part, found);
    for (const group of found) {
      // Unlabelled numbers next to each other go in one list.
      const last = groups[groups.length - 1];
      if (last && !last.label && !last.note && !group.label && !group.note) last.numbers.push(...group.numbers);
      else groups.push(group);
    }
  }
  return groups;
}
