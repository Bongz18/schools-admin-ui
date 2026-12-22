// ZIMSEC candidate registration for the 2027 exams (circular EA16 of 2026, as reported 15-19 December 2026).
// Used by the home page line and the notice on the ZIMSEC guide. Both hide themselves after the closing date;
// if ZIMSEC extends it, change CLOSES_ON here and the dates in the wording.
const CLOSES_ON = "2026-12-31";

export function examRegistrationOpen(now = new Date()): boolean {
  // en-CA gives YYYY-MM-DD, so the dates compare as text (Zimbabwe time).
  return now.toLocaleDateString("en-CA", { timeZone: "Africa/Harare" }) <= CLOSES_ON;
}
