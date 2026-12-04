/**
 * Content service: the only module pages talk to. Each function maps 1:1 to a planned Laravel endpoint.
 * With VITE_DATA_SOURCE=placeholder it serves the labelled preview content instead.
 */
import type {
  AboutContent, ApplicationPayload, Article, ArticleCategory, ContactPayload, ContactSettings, Department, EventCategory, EventItem, Member,
  Partner, Project, Statistic,
} from "@/types/content";
import { http } from "./http";
import { dataSource } from "./source";
import * as ph from "./placeholder";

type Envelope<T> = { data: T };
const get = async <T,>(path: string, signal?: AbortSignal) => (await http<Envelope<T>>(path, { signal })).data;
const local = <T,>(value: T) => Promise.resolve(structuredClone(value));
const notFound = () => Promise.reject(Object.assign(new Error("Not found"), { status: 404 }));
const bySlug = <T extends { slug: string }>(list: T[], slug: string) => {
  const item = list.find((x) => x.slug === slug);
  return item ? local(item) : notFound();
};
const usePh = dataSource === "placeholder";

export const contentApi = {
  about: (s?: AbortSignal): Promise<AboutContent> => (usePh ? local(ph.about) : get("/pages/about", s)),
  contactSettings: (s?: AbortSignal): Promise<ContactSettings> => (usePh ? local(ph.contact) : get("/settings/contact", s)),

  departments: (s?: AbortSignal): Promise<Department[]> => (usePh ? local(ph.departments) : get("/departments", s)),
  members: (s?: AbortSignal): Promise<Member[]> => (usePh ? local(ph.members) : get("/members?per_page=200", s)),
  member: (slug: string, s?: AbortSignal): Promise<Member> => (usePh ? bySlug(ph.members, slug) : get(`/members/${slug}`, s)),

  eventCategories: (s?: AbortSignal): Promise<EventCategory[]> => (usePh ? local(ph.eventCategories) : get("/event-categories", s)),
  events: (s?: AbortSignal): Promise<EventItem[]> => (usePh ? local(ph.events) : get("/events?per_page=100", s)),
  event: (slug: string, s?: AbortSignal): Promise<EventItem> => (usePh ? bySlug(ph.events, slug) : get(`/events/${slug}`, s)),

  projects: (s?: AbortSignal): Promise<Project[]> => (usePh ? local(ph.projects) : get("/projects?per_page=100", s)),
  project: (slug: string, s?: AbortSignal): Promise<Project> => (usePh ? bySlug(ph.projects, slug) : get(`/projects/${slug}`, s)),

  articleCategories: (s?: AbortSignal): Promise<ArticleCategory[]> => (usePh ? local(ph.articleCategories) : get("/article-categories", s)),
  articles: (s?: AbortSignal): Promise<Article[]> => (usePh ? local(ph.articles) : get("/articles?per_page=100", s)),
  article: (slug: string, s?: AbortSignal): Promise<Article> => (usePh ? bySlug(ph.articles, slug) : get(`/articles/${slug}`, s)),

  partners: (s?: AbortSignal): Promise<Partner[]> => (usePh ? local(ph.partners) : get("/partners", s)),
  statistics: (s?: AbortSignal): Promise<Statistic[]> => (usePh ? local(ph.statistics) : get("/statistics", s)),
};

/** Submissions always go to the real API. If it isn't running, the caller shows an honest error. */
export const submissionsApi = {
  application(p: ApplicationPayload) {
    const fd = new FormData();
    fd.append("full_name", p.fullName);
    fd.append("email", p.email);
    fd.append("phone", p.phone);
    fd.append("institution", p.institution);
    fd.append("program", p.program);
    fd.append("study_year", p.studyYear);
    fd.append("motivation", p.motivation);
    p.skills.forEach((s) => fd.append("skills[]", s));
    fd.append("experience", p.experience);
    fd.append("linkedin_url", p.linkedin);
    fd.append("consent", p.consent ? "1" : "0");
    if (p.cv) fd.append("cv", p.cv);
    return http<{ message: string }>("/applications", { method: "POST", body: fd, timeoutMs: 30000 });
  },
  contact(p: ContactPayload) {
    return http<{ message: string }>("/contact-messages", {
      method: "POST",
      body: { name: p.name, email: p.email, subject: p.subject, topic: p.topic, message: p.message, consent: p.consent },
    });
  },
};
