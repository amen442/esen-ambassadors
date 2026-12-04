import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Seo from "@/components/seo/Seo";
import CinematicHero from "@/components/hero/CinematicHero";
import Button from "@/components/buttons/Button";
import Field, { inputClass } from "@/components/forms/Field";
import { Checkbox, Counter, FileDrop, FormAlert, TagInput } from "@/components/forms/Controls";
import type { ApplicationPayload } from "@/types/content";
import { submissionsApi } from "@/services/content";
import { describeSubmitError } from "@/services/submitError";
import { first, rules, validateCv, type Errors } from "@/lib/validation";

type Form = ApplicationPayload;
type Step = { key: string; title: string; caption: string; fields: (keyof Form)[] };

const STEPS: Step[] = [
  { key: "identity", title: "Identity", caption: "Who are you?", fields: ["fullName", "email", "phone", "linkedin"] },
  { key: "academic", title: "Academic path", caption: "Where do you study?", fields: ["institution", "program", "studyYear"] },
  { key: "motivation", title: "Motivation", caption: "Why the ambassadors?", fields: ["motivation", "skills", "experience"] },
  { key: "documents", title: "CV & review", caption: "Last check before launch.", fields: ["cv", "consent"] },
];

const YEARS = ["1st year (Licence)", "2nd year (Licence)", "3rd year (Licence)", "Master 1", "Master 2", "Engineering cycle", "Other"];
const SKILL_SUGGESTIONS = ["Event management", "Communication", "Design", "Video", "Web development", "Data", "Public speaking", "Partnerships", "Writing"];
const DRAFT_KEY = "esen-join-draft";

const empty: Form = { fullName: "", email: "", phone: "", institution: "", program: "", studyYear: "", motivation: "", skills: [], experience: "", linkedin: "", cv: null, consent: false };

function validate(f: Form, fields: (keyof Form)[]): Errors<Form> {
  const all: Errors<Form> = {
    fullName: first(rules.required(f.fullName, "Full name"), rules.min(f.fullName, 3, "Full name")) ?? undefined,
    email: first(rules.required(f.email, "Email"), rules.email(f.email)) ?? undefined,
    phone: first(rules.required(f.phone, "Phone"), rules.phone(f.phone)) ?? undefined,
    linkedin: rules.linkedin(f.linkedin) ?? undefined,
    institution: rules.required(f.institution, "Institution") ?? undefined,
    program: rules.required(f.program, "Programme") ?? undefined,
    studyYear: rules.required(f.studyYear, "Year of study") ?? undefined,
    motivation: first(rules.required(f.motivation, "Motivation"), rules.min(f.motivation, 150, "Motivation"), rules.max(f.motivation, 2000, "Motivation")) ?? undefined,
    skills: f.skills.length === 0 ? "Add at least one skill." : undefined,
    experience: rules.max(f.experience, 1500, "Experience") ?? undefined,
    cv: validateCv(f.cv) ?? undefined,
    consent: f.consent ? undefined : "Your consent is required to process the application.",
  };
  return Object.fromEntries(fields.filter((k) => all[k]).map((k) => [k, all[k]])) as Errors<Form>;
}

// API field names (snake_case) → form keys, to place server-side validation errors.
const API_FIELDS: Record<string, keyof Form> = { full_name: "fullName", email: "email", phone: "phone", institution: "institution", program: "program", study_year: "studyYear", motivation: "motivation", skills: "skills", experience: "experience", linkedin_url: "linkedin", cv: "cv", consent: "consent" };

export default function JoinPage() {
  const [form, setForm] = useState<Form>(() => {
    try {
      return { ...empty, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}"), cv: null };
    } catch {
      return empty;
    }
  });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors<Form>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState<{ title: string; detail: string } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // Draft persistence (text fields only, this tab only).
  useEffect(() => {
    const { cv, ...rest } = form;
    void cv;
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
  }, [form]);

  // Move focus to the new step heading for keyboard and screen-reader users.
  useEffect(() => {
    if (firstRender.current) return void (firstRender.current = false);
    panel.current?.querySelector<HTMLElement>("h2")?.focus();
  }, [step]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const focusFirstError = () =>
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());

  const next = () => {
    const e = validate(form, STEPS[step].fields);
    setErrors(e);
    if (Object.keys(e).length) return focusFirstError();
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (step < STEPS.length - 1) return next();
    const all = validate(form, STEPS.flatMap((s) => s.fields));
    setErrors(all);
    if (Object.keys(all).length) {
      const bad = STEPS.findIndex((s) => s.fields.some((f) => all[f]));
      setStep(bad);
      return focusFirstError();
    }
    setStatus("sending");
    setFailure(null);
    try {
      await submissionsApi.application(form);
      sessionStorage.removeItem(DRAFT_KEY);
      setStatus("sent");
    } catch (e) {
      const d = describeSubmitError(e, "application");
      const mapped = Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [API_FIELDS[k] ?? k, v[0]])) as Errors<Form>;
      if (Object.keys(mapped).length) {
        setErrors(mapped);
        const bad = STEPS.findIndex((s) => s.fields.some((f) => mapped[f]));
        if (bad >= 0) setStep(bad);
      }
      setFailure({ title: d.title, detail: d.detail });
      setStatus("idle");
    }
  };

  const progress = status === "sent" ? 1 : step / STEPS.length;
  const R = 46;
  const C = 2 * Math.PI * R;

  return (
    <>
      <Seo title="Join Us" description="Apply to become an ESEN Ambassador: a generation of creators, innovators and changemakers." />
      <CinematicHero
        id="join-title"
        index="09"
        eyebrow="Join us"
        envKey="join"
        uppercase
        lines={["Step through", { text: "the portal.", accent: "ice" }]}
        statement={["Your story", "starts here."]}
        scrollCue="Scroll to apply"
      />

      <section aria-label="Application" className="container-wide">
        <div className="grid gap-14 border-t border-line pt-14 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-24">
          {/* Progress portal */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="flex items-center gap-8 lg:block">
              <div className="relative size-28 shrink-0 lg:size-48">
                <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
                  <circle cx="50" cy="50" r={R} fill="none" stroke="#B6D8FF" strokeOpacity="0.12" strokeWidth="1" />
                  <motion.circle cx="50" cy="50" r={R} fill="none" stroke="#19D9D0" strokeWidth="2.2" strokeLinecap="round" strokeDasharray={C} animate={{ strokeDashoffset: C * (1 - progress) }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
                </svg>
                <div className="absolute inset-0 grid place-items-center text-center">
                  <p className="font-display text-2xl text-stellar lg:text-4xl">{status === "sent" ? <Check className="size-8 text-cyan lg:size-12" /> : `${Math.round(progress * 100)}%`}</p>
                </div>
              </div>
              <ol className="space-y-3 lg:mt-10" aria-label="Application steps">
                {STEPS.map((s, i) => (
                  <li key={s.key} aria-current={i === step ? "step" : undefined} className="flex items-center gap-3">
                    <span className={`grid size-6 place-items-center rounded-full border text-[0.65rem] ${i < step || status === "sent" ? "border-cyan bg-cyan text-space" : i === step ? "border-cyan text-cyan" : "border-line text-ice/40"}`}>
                      {i < step || status === "sent" ? <Check className="size-3" aria-hidden /> : i + 1}
                    </span>
                    <span className={`font-display text-sm ${i === step ? "text-stellar" : "text-ice/50"}`}>{s.title}</span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>

          <div ref={panel}>
            {status === "sent" ? (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} role="status" className="py-10">
                <p className="eyebrow text-cyan">Application received</p>
                <h2 tabIndex={-1} className="mt-6 text-display font-medium outline-none">Welcome to the orbit, {form.fullName.split(" ")[0]}.</h2>
                <p className="mt-6 max-w-xl text-lg text-ice/70">Your application has been recorded. The team will review it and contact you at {form.email}.</p>
                <div className="mt-10 flex flex-wrap gap-3"><Button to="/" icon>Back to the universe</Button><Button to="/experiences" variant="ghost">Upcoming experiences</Button></div>
              </motion.div>
            ) : (
              <form noValidate onSubmit={submit}>
                <AnimatePresence mode="wait">
                  <motion.fieldset key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="space-y-10">
                    <legend className="sr-only">{STEPS[step].title}</legend>
                    <div>
                      <p className="eyebrow">Step {step + 1} of {STEPS.length}</p>
                      <h2 tabIndex={-1} className="mt-4 font-display text-4xl font-medium tracking-tight outline-none sm:text-5xl">{STEPS[step].caption}</h2>
                    </div>

                    {step === 0 && (
                      <div className="grid gap-10 md:grid-cols-2">
                        <div className="md:col-span-2"><Field label="Full name" required error={errors.fullName}>{(p) => <input {...p} autoComplete="name" className={inputClass} value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />}</Field></div>
                        <Field label="Email" required error={errors.email}>{(p) => <input {...p} type="email" autoComplete="email" className={inputClass} value={form.email} onChange={(e) => set("email", e.target.value)} />}</Field>
                        <Field label="Phone" required error={errors.phone} hint="Include the country code, e.g. +216">{(p) => <input {...p} type="tel" autoComplete="tel" className={inputClass} value={form.phone} onChange={(e) => set("phone", e.target.value)} />}</Field>
                        <div className="md:col-span-2"><Field label="LinkedIn profile" error={errors.linkedin}>{(p) => <input {...p} type="url" inputMode="url" placeholder="https://www.linkedin.com/in/…" className={inputClass} value={form.linkedin} onChange={(e) => set("linkedin", e.target.value)} />}</Field></div>
                      </div>
                    )}

                    {step === 1 && (
                      <div className="grid gap-10 md:grid-cols-2">
                        <div className="md:col-span-2"><Field label="Institution" required error={errors.institution}>{(p) => <input {...p} autoComplete="organization" placeholder="e.g. ESEN" className={inputClass} value={form.institution} onChange={(e) => set("institution", e.target.value)} />}</Field></div>
                        <Field label="Programme" required error={errors.program}>{(p) => <input {...p} placeholder="Your degree or speciality" className={inputClass} value={form.program} onChange={(e) => set("program", e.target.value)} />}</Field>
                        <Field label="Year of study" required error={errors.studyYear}>
                          {(p) => (
                            <select {...p} className={`${inputClass} appearance-none bg-[url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8'><path d='M1 1l5 5 5-5' stroke='%23B6D8FF' fill='none'/></svg>")] bg-[position:right_0.25rem_center] bg-no-repeat`} value={form.studyYear} onChange={(e) => set("studyYear", e.target.value)}>
                              <option value="" className="bg-navy">Select…</option>
                              {YEARS.map((y) => <option key={y} value={y} className="bg-navy">{y}</option>)}
                            </select>
                          )}
                        </Field>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="space-y-10">
                        <Field label="Motivation" required error={errors.motivation} hint="Between 150 and 2,000 characters." aside={<Counter value={form.motivation} max={2000} min={150} />}>
                          {(p) => <textarea {...p} rows={7} className={`${inputClass} resize-y`} placeholder="What would you bring to the community, and what do you hope to build?" value={form.motivation} onChange={(e) => set("motivation", e.target.value)} />}
                        </Field>
                        <Field label="Skills" required error={errors.skills} hint="Up to 10. Press Enter after each one.">
                          {(p) => <TagInput {...p} value={form.skills} onChange={(v) => set("skills", v)} suggestions={SKILL_SUGGESTIONS} />}
                        </Field>
                        <Field label="Relevant experience" error={errors.experience} aside={<Counter value={form.experience} max={1500} />}>
                          {(p) => <textarea {...p} rows={4} className={`${inputClass} resize-y`} placeholder="Clubs, volunteering, projects, internships…" value={form.experience} onChange={(e) => set("experience", e.target.value)} />}
                        </Field>
                      </div>
                    )}

                    {step === 3 && (
                      <div className="space-y-10">
                        <Field label="CV" required error={errors.cv}>{(p) => <FileDrop {...p} accept=".pdf,.doc,.docx" file={form.cv} onChange={(f) => set("cv", f)} />}</Field>
                        <div className="border border-line p-6">
                          <p className="eyebrow mb-5">Review</p>
                          <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
                            {[["Name", form.fullName], ["Email", form.email], ["Phone", form.phone], ["Institution", form.institution], ["Programme", form.program], ["Year", form.studyYear], ["Skills", form.skills.join(", ")], ["LinkedIn", form.linkedin || "—"]].map(([k, v]) => (
                              <div key={k} className="min-w-0"><dt className="text-ice/45">{k}</dt><dd className="truncate text-stellar">{v || "—"}</dd></div>
                            ))}
                          </dl>
                          <button type="button" onClick={() => setStep(0)} className="mt-5 text-xs uppercase tracking-[0.2em] text-cyan hover:underline">Edit answers</button>
                        </div>
                        <Field label="Consent" required error={errors.consent}>
                          {(p) => (
                            <Checkbox {...p} checked={form.consent} onChange={(v) => set("consent", v)}>
                              I agree that ESEN Ambassadors stores and processes the information in this application, including my CV, for the sole purpose of reviewing it.
                            </Checkbox>
                          )}
                        </Field>
                      </div>
                    )}
                  </motion.fieldset>
                </AnimatePresence>

                {failure && <div className="mt-10"><FormAlert tone="error" title={failure.title}>{failure.detail}</FormAlert></div>}

                <div className="mt-14 flex items-center justify-between gap-4 border-t border-line pt-8">
                  <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-[0.2em] text-ice/60 hover:text-stellar disabled:invisible">
                    <ArrowLeft className="size-4" aria-hidden /> Back
                  </button>
                  <Button type="submit" size="lg" disabled={status === "sending"}>
                    <span className="inline-flex items-center gap-3">
                      {step < STEPS.length - 1 ? <>Continue <ArrowRight className="size-4" aria-hidden /></> : status === "sending" ? "Sending…" : "Submit application"}
                    </span>
                  </Button>
                </div>
                <p className="mt-6 text-xs text-ice/40">Fields marked * are required. Your draft (without the CV) is kept in this browser tab only.</p>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
