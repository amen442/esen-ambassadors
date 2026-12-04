/**
 * Content contracts shared by the public site and (later) the admin dashboard.
 * They mirror the planned Laravel API Resources one-to-one, so swapping the placeholder
 * source for the real API requires no component change.
 */

/** Every record can be flagged as placeholder: the UI then labels it visibly. */
export type Flagged = { isPlaceholder?: boolean };

export type ID = number | string;
export type ISODate = string; // "2026-03-14" or full ISO datetime

export type Media = {
  url: string | null; // null → generative placeholder visual
  alt: string;
  type?: "image" | "video";
  width?: number;
  height?: number;
};

export type SocialLink = { network: "linkedin" | "instagram" | "facebook" | "x" | "github" | "website" | "tiktok" | "youtube"; url: string };

/* ── Team ─────────────────────────────────────────── */
export type Department = Flagged & { id: ID; slug: string; name: string; description: string | null; order: number };

export type Member = Flagged & {
  id: ID;
  slug: string;
  name: string;
  role: string;
  departmentId: ID | null;
  bio: string | null;
  photo: Media | null;
  socials: SocialLink[];
  order: number;
};

/* ── Events ───────────────────────────────────────── */
export type EventCategory = Flagged & { id: ID; slug: string; name: string };

/** `group` gathers speakers by session (e.g. "Panel 1 · Data Origins"); `moderator` flags the host of that session. */
export type Speaker = Flagged & { name: string; title: string | null; photo: Media | null; group?: string; moderator?: boolean };

export type EventFigure = { value: string; label: string };
export type ProgrammeSlot = { time: string; title: string; detail?: string };
export type PartnerGroup = { tier: string; names: string[] };
export type EventLink = { label: string; url: string };

export type EventItem = Flagged & {
  id: ID;
  slug: string;
  title: string;
  excerpt: string;
  description: string; // plain text paragraphs separated by blank lines (rich text later)
  categoryId: ID | null;
  startsAt: ISODate | null; // null = date to be announced
  endsAt: ISODate | null;
  location: string | null;
  cover: Media | null;
  gallery: Media[];
  speakers: Speaker[];
  registrationUrl: string | null;
  // Optional detail blocks of the event page.
  theme?: string;
  figures?: EventFigure[];
  programme?: ProgrammeSlot[];
  partners?: PartnerGroup[];
  links?: EventLink[];
  sources?: EventLink[];
};

/* ── Projects ─────────────────────────────────────── */
export type ProjectStatus = "planned" | "in_progress" | "completed";

export type Project = Flagged & {
  id: ID;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: string | null;
  status: ProjectStatus;
  date: ISODate | null;
  cover: Media | null;
  gallery: Media[];
  memberIds: ID[];
  links: { label: string; url: string }[];
};

/* ── Journal ──────────────────────────────────────── */
export type ArticleCategory = Flagged & { id: ID; slug: string; name: string };
export type ArticleKind = "article" | "interview" | "news" | "story";

export type Article = Flagged & {
  id: ID;
  slug: string;
  title: string;
  excerpt: string;
  body: string; // paragraphs separated by blank lines; "## " lines become subheadings
  kind: ArticleKind;
  categoryId: ID | null;
  author: { name: string; role: string | null } | null;
  publishedAt: ISODate | null;
  readingMinutes: number;
  cover: Media | null;
  featured: boolean;
};

/* ── Partners ─────────────────────────────────────── */
export type Partner = Flagged & {
  id: ID;
  name: string;
  description: string | null;
  category: string | null;
  logo: Media | null;
  website: string | null;
};

/* ── Impact ───────────────────────────────────────── */
export type StatisticKey = "members" | "events" | "projects" | "participants" | "partners";

/** value === null means "not yet verified": the UI must never invent a figure. */
export type Statistic = Flagged & {
  key: StatisticKey | string;
  label: string;
  value: number | null;
  suffix?: string;
  description: string | null;
  updatedAt: ISODate | null;
};

/* ── About & settings ─────────────────────────────── */
export type Milestone = Flagged & { id: ID; period: string; title: string; text: string };
export type Value = Flagged & { title: string; text: string };

export type AboutContent = Flagged & {
  intro: string;
  whoWeAre: string;
  mission: string;
  vision: string;
  identity: string;
  values: Value[];
  journey: Milestone[];
};

export type ContactSettings = Flagged & {
  email: string | null;
  phone: string | null;
  address: string | null;
  mapUrl: string | null;
  hours: string | null;
  socials: SocialLink[];
};

/* ── Submissions ──────────────────────────────────── */
export type ApplicationPayload = {
  fullName: string;
  email: string;
  phone: string;
  institution: string;
  program: string;
  studyYear: string;
  motivation: string;
  skills: string[];
  experience: string;
  linkedin: string;
  cv: File | null;
  consent: boolean;
};

export type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  topic: string;
  message: string;
  consent: boolean;
};

/* ── API envelopes (Laravel style) ────────────────── */
export type Paginated<T> = {
  data: T[];
  meta: { currentPage: number; lastPage: number; perPage: number; total: number };
};
