// Shared types and display helpers for SchoolSpot school profiles.
import type { FeeGroup } from "@/lib/fees";

/** An extra email for a department, e.g. { label: "Admissions (Registrar)", email: "registrar@school.co.zw" }. */
export type SchoolContact = { label: string; email: string };

/** A school's social media page, e.g. { label: "Instagram", url: "https://www.instagram.com/..." }. */
export type SocialLink = { label: string; url: string };

/**
 * A time-limited announcement shown prominently on a profile, e.g. "Lower Sixth 2027
 * applications close 30 November". Hidden automatically after closes_on (Harare time).
 */
export type SchoolNotice = {
  label: string | null;
  title: string;
  body: string | null;
  closes_on: string | null; // YYYY-MM-DD
  link_url: string | null;
  link_label: string | null;
};

/** An award the school has confirmed, e.g. { count: 7, title: "Cambridge Learner Excellence Awards", year: "2025" }. */
export type SchoolAward = { count: number | null; title: string; year: string | null; note?: string | null };

/** Subjects offered, in optional groups, e.g. { group: "Sciences", subjects: ["Mathematics", "Biology"] }. */
export type SubjectGroup = { group: string | null; subjects: string[] };

/** Uniform and what to bring: titled lists, optionally split by level, e.g. Forms 1–4 / Forms 5 & 6. */
export type RequirementPart = { heading: string | null; items: string[] };
export type RequirementSection = { title: string; note: string | null; parts: RequirementPart[] };

/** Today's date in Zimbabwe as YYYY-MM-DD. */
export function harareToday(now = new Date()) {
  return now.toLocaleDateString("en-CA", { timeZone: "Africa/Harare" });
}

/** Whole days from today (Harare) to a YYYY-MM-DD date: 0 = today, negative = past. */
export function daysUntil(date: string, now = new Date()) {
  const start = Date.parse(`${harareToday(now)}T00:00:00Z`);
  const end = Date.parse(`${date}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

/** The notice to show now, or null if there is none or its closing date has passed. */
export function activeNotice(notice: SchoolNotice | null | undefined, now = new Date()) {
  if (!notice || !notice.title) return null;
  if (notice.closes_on && /^\d{4}-\d{2}-\d{2}$/.test(notice.closes_on) && daysUntil(notice.closes_on, now) < 0) return null;
  return notice;
}

export type School = {
  id: string;
  slug: string | null;
  name: string;
  school_type: string | null;
  city: string | null;
  suburb: string | null;
  address: string | null;
  contacts: SchoolContact[] | null;
  social_links: SocialLink[] | null;
  highlights: string[] | null;
  notice: SchoolNotice | null;
  awards: SchoolAward[] | null;
  subjects: SubjectGroup[] | null;
  requirements: RequirementSection[] | null;
  fee_groups: FeeGroup[] | null;
  fee_currency: string | null;
  province: string | null;
  levels: string | null;
  gender: string | null;
  gender_note: string | null;
  boarding: string | null;
  curriculum: string[] | null;
  religion: string | null;
  founded: string | null;
  fees_text: string | null;
  fee_term_min_usd: number | null;
  fee_term_max_usd: number | null;
  fees_source: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  description: string | null;
  /** A school for learners with special needs, or an inclusive school with special needs provision. */
  special_needs: boolean | null;
  verified: boolean;
  verified_at: string | null;
  status: string;
  updated_at: string | null;
};

// Columns safe to show the public. Kept in one place so every query asks for the same thing.
export const SCHOOL_COLUMNS =
  "id,slug,name,school_type,city,suburb,address,contacts,social_links,highlights,notice,awards,subjects,requirements,province,levels,gender,gender_note,boarding,curriculum,religion,founded,fees_text,fee_groups,fee_currency,fee_term_min_usd,fee_term_max_usd,fees_source,website,phone,email,description,special_needs,verified,verified_at,status,updated_at";

/**
 * Statuses parents can see. "published" = the school approved its full profile.
 * "listed" = a basic listing from public sources (name, area, type, contacts), shown before
 * the school has confirmed anything. Fees, results and the school's own lists stay hidden.
 */
export const PUBLIC_STATUSES = ["published", "listed"];

export function isBasicListing(school: Pick<School, "status">) {
  return school.status === "listed";
}

/**
 * Some listings were saved as "boarding and day" instead of "day_boarding", which hid them from the
 * day and boarding filters. Read both as the same thing.
 */
function normalBoarding(boarding: string) {
  return /^(boarding and day|day and boarding)$/i.test(boarding.trim()) ? "day_boarding" : boarding;
}

/**
 * What the public pages may show. A basic listing drops everything that should come from the
 * school itself: fees, notices, awards, subjects and uniform lists. (Exam results are kept out by
 * the database rules.)
 */
export function forPublic<T extends Partial<School> & Pick<School, "status">>(raw: T): T {
  const school = raw.boarding ? { ...raw, boarding: normalBoarding(raw.boarding) } : raw;
  if (!isBasicListing(school)) return school;
  return {
    ...school,
    fee_groups: null,
    fees_text: null,
    fee_term_min_usd: null,
    fee_term_max_usd: null,
    fees_source: null,
    notice: null,
    awards: null,
    subjects: null,
    requirements: null,
  };
}

/** One exam result for one year, as supplied by the school. */
export type ExamResult = {
  year: number;
  exam: string;
  subject: string | null;
  pass_rate: number | null;
  top_grade_rate: number | null;
  top_grade_label: string | null;
  sort_order: number;
  source: string | null;
};

export const EXAM_RESULT_COLUMNS = "year,exam,subject,pass_rate,top_grade_rate,top_grade_label,sort_order,source";

export type ExamResultRow = {
  key: string;
  label: string;
  topGradeLabel: string | null;
  byYear: Map<number, ExamResult>;
};

/** Groups results into one row per exam (or exam subject), with the years newest first. */
export function groupExamResults(results: ExamResult[]) {
  const years = [...new Set(results.map((r) => r.year))].sort((a, b) => b - a);
  const rows = new Map<string, ExamResultRow & { order: number }>();
  for (const result of results) {
    const key = `${result.exam}|${result.subject ?? ""}`;
    let row = rows.get(key);
    if (!row) {
      row = {
        key,
        label: result.subject ? `${result.exam} ${result.subject}` : result.exam,
        topGradeLabel: result.top_grade_label,
        byYear: new Map(),
        order: result.sort_order,
      };
      rows.set(key, row);
    }
    row.topGradeLabel ??= result.top_grade_label;
    row.byYear.set(result.year, result);
  }
  const sorted = [...rows.values()].sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
  return { years, rows: sorted as ExamResultRow[] };
}

/** "98.7%", "100%" (no trailing ".0"). */
export function formatPercent(value: number | string | null) {
  if (value == null) return null;
  const n = Number(value);
  if (Number.isNaN(n)) return null;
  return `${Number(n.toFixed(1))}%`;
}

export const GENDER_LABELS: Record<string, string> = {
  girls: "Girls",
  boys: "Boys",
  coed: "Co-ed",
};

export const BOARDING_LABELS: Record<string, string> = {
  day: "Day only",
  day_boarding: "Day and boarding",
  boarding: "Boarding only",
};

export const TYPE_LABELS: Record<string, string> = {
  private: "Private",
  trust: "Independent trust",
  mission: "Mission / church",
  government: "Government",
  international: "International",
};

/** Broad groups parents filter by. Each group covers one or more school_type values. */
export const SECTOR_OPTIONS: { value: string; label: string; types: string[] }[] = [
  { value: "private", label: "Private / independent", types: ["private", "trust", "international"] },
  { value: "government", label: "Government", types: ["government"] },
  { value: "mission", label: "Mission / church", types: ["mission"] },
];

export const CURRICULUM_OPTIONS = ["Cambridge", "ZIMSEC", "IB", "British"];

export const FEE_OPTIONS = [500, 1000, 1500, 2000, 3000, 4000, 6000];

export function formatUsd(amount: number) {
  return `US$${Math.round(amount).toLocaleString("en-US")}`;
}

/** Short fee line for lists, e.g. "About US$3,800 a term". */
export function feeSummary(school: Pick<School, "fee_term_min_usd" | "fee_term_max_usd" | "fees_text">) {
  const min = school.fee_term_min_usd;
  const max = school.fee_term_max_usd;
  if (min != null && max != null && max > min) return `${formatUsd(min)}–${formatUsd(max)} a term`;
  if (min != null) return `About ${formatUsd(min)} a term`;
  if (school.fees_text) return "Fees: see profile";
  return "Fees not listed yet";
}

/** Fee line for lists and cards. Basic listings never show fees, so parents are told to ask. */
// Short fee line for the Find a school list: "From US$2,400" plus "a term" (the full range is on the profile).
export function listFeeShort(
  school: Pick<School, "status" | "fee_term_min_usd" | "fee_term_max_usd" | "fees_text">,
): { amount: string; suffix: string | null } {
  if (isBasicListing(school)) return { amount: "Fees: ask the school", suffix: null };
  const min = school.fee_term_min_usd;
  const max = school.fee_term_max_usd;
  if (min != null) return { amount: `${max != null && max > min ? "From " : ""}${formatUsd(min)}`, suffix: "a term" };
  return { amount: feeSummary(school), suffix: null };
}

export function listFeeLine(
  school: Pick<School, "status" | "fee_term_min_usd" | "fee_term_max_usd" | "fees_text">,
) {
  return isBasicListing(school) ? "Fees: ask the school" : feeSummary(school);
}

export function locationLine(school: Pick<School, "suburb" | "city">) {
  return [school.suburb, school.city].filter(Boolean).join(", ") || "Location not listed yet";
}

export function schoolHref(school: Pick<School, "slug" | "id">) {
  return `/schools/${school.slug ?? school.id}`;
}

// Province line shown with each city (home page cards and the Find a school header). Taken from the
// schools' own province field, so every town gets one. Harare and Bulawayo are provinces of their own.
export function provinceLabel(province: string | null | undefined) {
  if (!province) return null;
  return province === "Harare" || province === "Bulawayo" ? `${province} Province` : province;
}

// The province most of a city's schools are in (a few Harare-area schools sit in Mashonaland East).
export function cityProvinces(schools: { city: string | null; province?: string | null }[]) {
  const tally = new Map<string, Map<string, number>>();
  for (const s of schools) {
    if (!s.city || !s.province) continue;
    const forCity = tally.get(s.city) ?? new Map<string, number>();
    forCity.set(s.province, (forCity.get(s.province) ?? 0) + 1);
    tally.set(s.city, forCity);
  }
  const result = new Map<string, string>();
  for (const [city, counts] of tally) {
    const [top] = Array.from(counts).sort((a, b) => b[1] - a[1]);
    // A city that shares its name with a province belongs to it (Harare, Bulawayo).
    const own = counts.has(city) ? city : top[0];
    result.set(city, provinceLabel(own) as string);
  }
  return result;
}

// Filters that live in the Filters panel (search text, city and sort are handled separately).
export const PANEL_FILTER_KEYS = ["needs", "gender", "boarding", "sector", "maxfee", "curriculum"] as const;

// Wording for schools flagged special_needs. Each school's own page says which needs it supports.
export const SPECIAL_NEEDS_LABEL = "Special needs and inclusive";
export const SPECIAL_NEEDS_TAG = "Special needs";

// Builds a /schools link from the current filters, with some values changed or removed.
export function schoolsHref(filters: SchoolFilters, changes: Partial<Record<keyof SchoolFilters, string | undefined>> = {}) {
  const merged: Record<string, string | undefined> = { ...filters, ...changes };
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) if (value) params.set(key, value);
  const query = params.toString();
  return query ? `/schools?${query}` : "/schools";
}

export type SchoolFilters = {
  q?: string;
  city?: string;
  gender?: string;
  boarding?: string;
  sector?: string;
  curriculum?: string;
  maxfee?: string;
  /** "special" = only schools for learners with special needs (and inclusive schools). */
  needs?: string;
  sort?: string;
};

export function readFilters(params: Record<string, string | string[] | undefined>): SchoolFilters {
  const pick = (key: string) => {
    const value = params[key];
    const first = Array.isArray(value) ? value[0] : value;
    return first && first.trim() ? first.trim().slice(0, 80) : undefined;
  };
  return {
    q: pick("q"),
    city: pick("city"),
    gender: pick("gender"),
    boarding: pick("boarding"),
    sector: pick("sector"),
    curriculum: pick("curriculum"),
    maxfee: pick("maxfee"),
    needs: pick("needs") === "special" ? "special" : undefined,
    sort: pick("sort"),
  };
}

export function applyFilters(schools: School[], filters: SchoolFilters) {
  const q = filters.q?.toLowerCase();
  const maxFee = filters.maxfee ? Number(filters.maxfee) : undefined;

  const result = schools.filter((school) => {
    if (q) {
      const haystack = [school.name, school.suburb, school.address, school.city, school.religion, school.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (filters.city && school.city !== filters.city) return false;
    if (filters.needs === "special" && !school.special_needs) return false;
    if (filters.gender && school.gender !== filters.gender) return false;
    if (filters.boarding === "boarding" && !(school.boarding === "boarding" || school.boarding === "day_boarding")) {
      return false;
    }
    if (filters.boarding === "day" && !(school.boarding === "day" || school.boarding === "day_boarding")) {
      return false;
    }
    if (filters.sector) {
      const group = SECTOR_OPTIONS.find((option) => option.value === filters.sector);
      if (group && !(school.school_type && group.types.includes(school.school_type))) return false;
    }
    if (filters.curriculum && !(school.curriculum ?? []).includes(filters.curriculum)) return false;
    if (maxFee && !Number.isNaN(maxFee)) {
      if (school.fee_term_min_usd == null || school.fee_term_min_usd > maxFee) return false;
    }
    return true;
  });

  if (filters.sort === "fee") {
    result.sort((a, b) => (a.fee_term_min_usd ?? Infinity) - (b.fee_term_min_usd ?? Infinity));
  } else {
    // Schools that confirmed their details come first, then basic listings, each by name.
    result.sort((a, b) => Number(b.verified) - Number(a.verified) || a.name.localeCompare(b.name));
  }
  return result;
}
