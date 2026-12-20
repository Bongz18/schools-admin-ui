"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "react-hot-toast";
import supabase from "@/lib/supabaseClient";
import { adminFetch } from "@/lib/adminFetch";
import { FEE_CURRENCIES, formatFeeGroups, parseFeeGroups } from "@/lib/fees";
import { BOARDING_LABELS, CURRICULUM_OPTIONS, GENDER_LABELS, SCHOOL_COLUMNS, TYPE_LABELS, type School } from "@/lib/schools";

type FormState = Record<string, string>;

const TEXT_FIELDS: { key: keyof School; label: string; hint?: string; long?: boolean }[] = [
  { key: "name", label: "School name" },
  { key: "suburb", label: "Suburb or area", hint: "Area only, e.g. Borrowdale. Shown above the school name." },
  { key: "address", label: "Street address", hint: "e.g. 3 Borrowdale Road. Shown in the contact box." },
  { key: "city", label: "City or town" },
  { key: "province", label: "Province" },
  { key: "levels", label: "Levels", hint: "e.g. Forms 1–6, or ECD to Grade 7" },
  { key: "gender_note", label: "Note on pupils", hint: "e.g. Girls in Sixth Form only" },
  { key: "religion", label: "Religious ethos" },
  { key: "founded", label: "Founded" },
  { key: "website", label: "Website" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "description", label: "Short description", long: true, hint: "One or two plain sentences parents will see first." },
];

function toForm(school: School): FormState {
  const form: FormState = {};
  for (const [key, value] of Object.entries(school)) {
    if (Array.isArray(value) || (value !== null && typeof value === "object")) continue;
    form[key] = value == null ? "" : String(value);
  }
  form.highlights = (school.highlights ?? []).join("\n");
  form.fee_groups = formatFeeGroups(school.fee_groups ?? []);
  form.contacts = (school.contacts ?? []).map((c) => `${c.label}: ${c.email}`).join("\n");
  form.social_links = (school.social_links ?? []).map((l) => `${l.label}: ${l.url}`).join("\n");
  const notice = school.notice;
  form.notice_label = notice?.label ?? "";
  form.notice_title = notice?.title ?? "";
  form.notice_body = notice?.body ?? "";
  form.notice_closes_on = notice?.closes_on ?? "";
  form.notice_link_url = notice?.link_url ?? "";
  form.notice_link_label = notice?.link_label ?? "";
  form.awards = (school.awards ?? [])
    .map((a) => [a.count ?? "", a.title, a.year ?? "", a.note ?? ""].join(" | ").replace(/( \| )+$/, ""))
    .join("\n");
  // "Sciences: Mathematics; Biology; Chemistry" (one group per line; a line with no group name is a plain list)
  form.subjects = (school.subjects ?? [])
    .map((g) => `${g.group ? `${g.group}: ` : ""}${g.subjects.join("; ")}`)
    .join("\n");
  // "# School uniform | note", "## Forms 1–4", then one item per line
  form.requirements = (school.requirements ?? [])
    .map((sec) =>
      [
        `# ${sec.title}${sec.note ? ` | ${sec.note}` : ""}`,
        ...sec.parts.flatMap((part) => [...(part.heading ? [`## ${part.heading}`] : []), ...part.items]),
      ].join("\n"),
    )
    .join("\n\n");
  return form;
}

// "# Title | note" starts a section, "## Heading" starts a part, any other line is an item.
function parseRequirements(text: string) {
  const sections: { title: string; note: string; parts: { heading: string; items: string[] }[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim().replace(/^[-•]\s*/, "");
    if (!line) continue;
    if (line.startsWith("## ")) {
      const sec = sections[sections.length - 1];
      if (sec) sec.parts.push({ heading: line.slice(3).trim(), items: [] });
    } else if (line.startsWith("# ")) {
      const [title = "", ...rest] = line.slice(2).split("|");
      sections.push({ title: title.trim(), note: rest.join("|").trim(), parts: [] });
    } else {
      if (!sections.length) sections.push({ title: "What to bring", note: "", parts: [] });
      const sec = sections[sections.length - 1];
      if (!sec.parts.length) sec.parts.push({ heading: "", items: [] });
      sec.parts[sec.parts.length - 1].items.push(line);
    }
  }
  return sections.map((sec) => ({ ...sec, parts: sec.parts.filter((p) => p.items.length) })).filter((sec) => sec.parts.length);
}

// "Admissions (Registrar): registrar@school.co.zw" -> { label, email }. The last colon splits label from email.
function parseContacts(text: string) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const at = line.lastIndexOf(":");
      return at === -1 ? { label: "", email: line } : { label: line.slice(0, at).trim(), email: line.slice(at + 1).trim() };
    });
}

export default function EditSchoolPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [school, setSchool] = useState<School | null>(null);
  const [form, setForm] = useState<FormState>({});
  const [curriculum, setCurriculum] = useState<string[]>([]);
  const [specialNeeds, setSpecialNeeds] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("schools").select(SCHOOL_COLUMNS).eq("id", params.id).maybeSingle();
      const row = (data as unknown as School | null) ?? null;
      setSchool(row);
      if (row) {
        setForm(toForm(row));
        setCurriculum(row.curriculum ?? []);
        setSpecialNeeds(!!row.special_needs);
      }
      setLoading(false);
    };
    load();
  }, [params.id]);

  const set = (key: string) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  const toggleCurriculum = (option: string) =>
    setCurriculum((current) => (current.includes(option) ? current.filter((c) => c !== option) : [...current, option]));

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!school) return;

    const fields: Record<string, unknown> = { curriculum, special_needs: specialNeeds };
    for (const field of TEXT_FIELDS) fields[field.key] = form[field.key] ?? "";
    for (const key of ["school_type", "gender", "boarding", "fees_text", "fees_source", "fee_currency"]) fields[key] = form[key] ?? "";
    fields.fee_groups = parseFeeGroups(form.fee_groups ?? "");
    fields.highlights = (form.highlights ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
    fields.contacts = parseContacts(form.contacts ?? "");
    // "Instagram: https://..." -> { label, url }. The first ": " splits label from link.
    fields.social_links = (form.social_links ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const at = line.indexOf(": ");
        return at === -1 ? { label: "", url: line } : { label: line.slice(0, at).trim(), url: line.slice(at + 2).trim() };
      });
    fields.notice = {
      label: form.notice_label ?? "",
      title: form.notice_title ?? "",
      body: form.notice_body ?? "",
      closes_on: form.notice_closes_on ?? "",
      link_url: form.notice_link_url ?? "",
      link_label: form.notice_link_label ?? "",
    };
    // "7 | Cambridge Learner Excellence Awards | 2025 | optional note" -> { count, title, year, note }
    fields.awards = (form.awards ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [count = "", title = "", year = "", note = ""] = line.split("|").map((part) => part.trim());
        return { count: count === "" ? null : Number(count.replace(/[^0-9]/g, "")), title, year, note };
      });
    // "Sciences: Mathematics; Biology" -> { group, subjects }. Subjects are split on ";" (or on "," if a line has no ";").
    fields.subjects = (form.subjects ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const at = line.indexOf(": ");
        const group = at > 0 && at <= 60 ? line.slice(0, at).trim() : "";
        const list = at > 0 && at <= 60 ? line.slice(at + 2) : line;
        const subjects = list.split(list.includes(";") ? ";" : ",").map((part) => part.trim()).filter(Boolean);
        return { group, subjects };
      });
    fields.requirements = parseRequirements(form.requirements ?? "");
    for (const key of ["fee_term_min_usd", "fee_term_max_usd"]) {
      const raw = (form[key] ?? "").replace(/[^0-9.]/g, "");
      fields[key] = raw === "" ? null : Number(raw);
    }

    setSaving(true);
    const response = await adminFetch(`/api/admin/schools/${school.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields }),
    });
    const result = await response.json().catch(() => ({}));
    setSaving(false);

    if (!response.ok) {
      toast.error(result?.error ?? "Changes weren't saved.");
      return;
    }
    const count = (result.changedFields ?? []).length;
    toast.success(count ? `Saved ${count} change${count === 1 ? "" : "s"}` : "No changes to save");
    router.push("/admin/schools");
  };

  if (loading) return <p className="text-slate-600">Loading school…</p>;
  if (!school) return <p className="text-slate-600">School not found.</p>;

  const input = "mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-slate-900";
  const label = "block text-sm font-medium text-slate-800";
  const hint = "mt-1 text-xs text-slate-500";

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-3xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Edit {school.name}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {school.status === "published"
              ? "This school is live. Changes show on SchoolSpot within a minute."
              : school.status === "listed"
                ? "Basic listing: parents see the name, area, type, levels, highlights and contacts. Fees, results, notices, subjects and uniform lists stay hidden until you publish the full profile."
                : "Hidden draft."}
          </p>
        </div>
        <Link href={`/admin/schools/${school.id}/preview`} className="text-sm text-sky-700 underline">
          Preview
        </Link>
      </div>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Fees</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fee_term_min_usd" className={label}>Lowest fee per term (US$)</label>
            <input id="fee_term_min_usd" inputMode="numeric" value={form.fee_term_min_usd ?? ""} onChange={set("fee_term_min_usd")} className={input} />
            <p className={hint}>Used for the fee filter and the &quot;About US$… a term&quot; line.</p>
          </div>
          <div>
            <label htmlFor="fee_term_max_usd" className={label}>Highest fee per term (US$, optional)</label>
            <input id="fee_term_max_usd" inputMode="numeric" value={form.fee_term_max_usd ?? ""} onChange={set("fee_term_max_usd")} className={input} />
            <p className={hint}>Fill in for a range, e.g. day vs boarding or junior vs senior.</p>
          </div>
        </div>
        <div>
          <label htmlFor="fee_currency" className={label}>Currency of the fee table</label>
          <select id="fee_currency" value={form.fee_currency ?? ""} onChange={set("fee_currency")} className={input}>
            <option value="">Not confirmed yet</option>
            {Object.keys(FEE_CURRENCIES).map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="fee_groups" className={label}>Fee table</label>
          <textarea id="fee_groups" rows={9} value={form.fee_groups ?? ""} onChange={set("fee_groups")} className={`${input} font-mono text-sm`} />
          <p className={hint}>
            Amounts per term. Start each block with ## Title (add | Column | Column for more than one price per row), add a
            note with &gt;, then one row per line as Label | amount. Example: ## Boarding | Full | Weekly, then Forms 1–6 | 2400 | 2100.
            The first block sets the &quot;From … a term&quot; headline.
          </p>
        </div>
        <div>
          <label htmlFor="fees_text" className={label}>Extra fee notes (optional)</label>
          <textarea id="fees_text" rows={3} value={form.fees_text ?? ""} onChange={set("fees_text")} className={input} />
          <p className={hint}>e.g. Day US$3,950 a term; boarding US$6,100 a term (2026 Term 3). Plus US$500 registration.</p>
        </div>
        <div>
          <label htmlFor="fees_source" className={label}>Where the fees came from</label>
          <input id="fees_source" value={form.fees_source ?? ""} onChange={set("fees_source")} className={input} />
          <p className={hint}>e.g. Confirmed by the bursar by phone, 4 November 2026.</p>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">About the school</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="school_type" className={label}>Type</label>
            <select id="school_type" value={form.school_type ?? ""} onChange={set("school_type")} className={input}>
              <option value="">Not set</option>
              {Object.entries(TYPE_LABELS).map(([value, text]) => (
                <option key={value} value={value}>{text}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="gender" className={label}>Pupils</label>
            <select id="gender" value={form.gender ?? ""} onChange={set("gender")} className={input}>
              <option value="">Not set</option>
              {Object.entries(GENDER_LABELS).map(([value, text]) => (
                <option key={value} value={value}>{text}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="boarding" className={label}>Day or boarding</label>
            <select id="boarding" value={form.boarding ?? ""} onChange={set("boarding")} className={input}>
              <option value="">Not set</option>
              {Object.entries(BOARDING_LABELS).map(([value, text]) => (
                <option key={value} value={value}>{text}</option>
              ))}
            </select>
          </div>
        </div>
        <fieldset>
          <legend className={label}>Curriculum</legend>
          <div className="mt-2 flex flex-wrap gap-4">
            {CURRICULUM_OPTIONS.map((option) => (
              <label key={option} className="flex items-center gap-2 text-slate-800">
                <input type="checkbox" checked={curriculum.includes(option)} onChange={() => toggleCurriculum(option)} />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-start gap-2 text-slate-800">
          <input type="checkbox" className="mt-1" checked={specialNeeds} onChange={(event) => setSpecialNeeds(event.target.checked)} />
          <span>
            Special needs and inclusive school
            <span className="block text-sm text-slate-500">
              Tick for a school for learners with special needs, or an inclusive school with special needs support. It then
              shows under the &ldquo;Learning support&rdquo; filter. Describe the needs it supports in the school&rsquo;s own words.
            </span>
          </span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          {TEXT_FIELDS.map((field) => (
            <div key={field.key} className={field.long ? "sm:col-span-2" : ""}>
              <label htmlFor={field.key} className={label}>{field.label}</label>
              {field.long ? (
                <textarea id={field.key} rows={3} value={form[field.key] ?? ""} onChange={set(field.key)} className={input} />
              ) : (
                <input id={field.key} value={form[field.key] ?? ""} onChange={set(field.key)} className={input} />
              )}
              {field.hint && <p className={hint}>{field.hint}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Notice (temporary)</h2>
        <p className="text-sm text-slate-600">
          A highlighted announcement near the top of the profile, e.g. an application deadline. It disappears on its own
          after the closing date. Leave the title empty for no notice.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="notice_title" className={label}>Title</label>
            <input id="notice_title" value={form.notice_title ?? ""} onChange={set("notice_title")} className={input} />
            <p className={hint}>e.g. Lower Sixth 2027</p>
          </div>
          <div>
            <label htmlFor="notice_label" className={label}>Small label above the title</label>
            <input id="notice_label" value={form.notice_label ?? ""} onChange={set("notice_label")} className={input} />
            <p className={hint}>e.g. Now enrolling (the default), Open day</p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="notice_body" className={label}>Text</label>
            <textarea id="notice_body" rows={3} value={form.notice_body ?? ""} onChange={set("notice_body")} className={input} />
          </div>
          <div>
            <label htmlFor="notice_closes_on" className={label}>Closing date</label>
            <input id="notice_closes_on" type="date" value={form.notice_closes_on ?? ""} onChange={set("notice_closes_on")} className={input} />
            <p className={hint}>Shows a countdown. The notice hides itself the day after.</p>
          </div>
          <div>
            <label htmlFor="notice_link_url" className={label}>Button link (optional)</label>
            <input id="notice_link_url" value={form.notice_link_url ?? ""} onChange={set("notice_link_url")} className={input} />
            <p className={hint}>Must start with https://</p>
          </div>
          <div>
            <label htmlFor="notice_link_label" className={label}>Button text</label>
            <input id="notice_link_label" value={form.notice_link_label ?? ""} onChange={set("notice_link_label")} className={input} />
            <p className={hint}>e.g. Apply on the school website</p>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Awards</h2>
        <div>
          <label htmlFor="awards" className={label}>Awards and recognition</label>
          <textarea id="awards" rows={3} value={form.awards ?? ""} onChange={set("awards")} className={`${input} font-mono text-sm`} />
          <p className={hint}>
            One per line, up to 6: number | award | year | optional note. e.g. 7 | Cambridge Learner Excellence Awards | 2025.
            Leave the number empty for a single award. Only awards the school has confirmed.
          </p>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Subjects</h2>
        <div>
          <label htmlFor="subjects" className={label}>Subjects offered</label>
          <textarea id="subjects" rows={5} value={form.subjects ?? ""} onChange={set("subjects")} className={`${input} font-mono text-sm`} />
          <p className={hint}>
            One group per line, up to 8: group: subject; subject; subject. e.g. Sciences: Mathematics; Biology; Chemistry; Physics.
            Separate subjects with semicolons, so names with commas (e.g. Physical Education, Sport and Mass Displays) stay whole.
            Leave out the group name for a plain list.
          </p>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Uniform and what to bring</h2>
        <div>
          <label htmlFor="requirements" className={label}>Uniform, stationery and practical subject requirements</label>
          <textarea id="requirements" rows={12} value={form.requirements ?? ""} onChange={set("requirements")} className={`${input} font-mono text-sm`} />
          <p className={hint}>
            &quot;# Title | optional note&quot; starts a list (e.g. # School uniform | Basic uniform combo: US$277). &quot;## Heading&quot; splits it
            (e.g. ## Forms 1–4). Every other line is one item. Up to 10 lists.
          </p>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">More for parents</h2>
        <div>
          <label htmlFor="contacts" className={label}>Other email contacts</label>
          <textarea id="contacts" rows={4} value={form.contacts ?? ""} onChange={set("contacts")} className={input} />
          <p className={hint}>One per line, in the form Label: email. e.g. Admissions (Registrar): registrar@school.co.zw</p>
        </div>
        <div>
          <label htmlFor="social_links" className={label}>Social media pages</label>
          <textarea id="social_links" rows={3} value={form.social_links ?? ""} onChange={set("social_links")} className={input} />
          <p className={hint}>One per line, in the form Label: link. e.g. Instagram: https://www.instagram.com/schoolname</p>
        </div>
        <div>
          <label htmlFor="highlights" className={label}>Highlights</label>
          <textarea id="highlights" rows={5} value={form.highlights ?? ""} onChange={set("highlights")} className={input} />
          <p className={hint}>One per line, up to 12. Start with a short heading and a colon, e.g. Driving lessons: lessons for students aged 16 and over. Only what the school has confirmed.</p>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-emerald-700 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
        <Link href="/admin/schools" className="text-slate-600 underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
