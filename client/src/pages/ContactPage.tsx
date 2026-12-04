import { useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import Seo from "@/components/seo/Seo";
import CinematicHero from "@/components/hero/CinematicHero";
import Button from "@/components/buttons/Button";
import Field, { inputClass } from "@/components/forms/Field";
import { Checkbox, Counter, FormAlert } from "@/components/forms/Controls";
import PlaceholderBadge from "@/components/feedback/PlaceholderBadge";
import type { ContactPayload } from "@/types/content";
import { contentApi, submissionsApi } from "@/services/content";
import { describeSubmitError } from "@/services/submitError";
import { useResource } from "@/hooks/useResource";
import { first, rules, type Errors } from "@/lib/validation";

const TOPICS = [
  { value: "general", label: "General question" },
  { value: "partnership", label: "Partnership" },
  { value: "events", label: "Events" },
  { value: "press", label: "Press & media" },
  { value: "other", label: "Other" },
];

function validate(f: ContactPayload): Errors<ContactPayload> {
  const e: Errors<ContactPayload> = {
    name: first(rules.required(f.name, "Name"), rules.min(f.name, 2, "Name")) ?? undefined,
    email: first(rules.required(f.email, "Email"), rules.email(f.email)) ?? undefined,
    subject: first(rules.required(f.subject, "Subject"), rules.max(f.subject, 150, "Subject")) ?? undefined,
    message: first(rules.required(f.message, "Message"), rules.min(f.message, 20, "Message"), rules.max(f.message, 3000, "Message")) ?? undefined,
    consent: f.consent ? undefined : "Your consent is required so we can answer you.",
  };
  return Object.fromEntries(Object.entries(e).filter(([, v]) => v)) as Errors<ContactPayload>;
}

export default function ContactPage() {
  const [params] = useSearchParams();
  const initialTopic = TOPICS.some((t) => t.value === params.get("topic")) ? params.get("topic")! : "general";
  const settings = useResource((s) => contentApi.contactSettings(s));
  const [form, setForm] = useState<ContactPayload>({ name: "", email: "", subject: "", topic: initialTopic, message: "", consent: false });
  const [errors, setErrors] = useState<Errors<ContactPayload>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState<{ title: string; detail: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends keyof ContactPayload>(k: K, v: ContactPayload[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) return requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
    setStatus("sending");
    setFailure(null);
    try {
      await submissionsApi.contact(form);
      setStatus("sent");
    } catch (err) {
      const d = describeSubmitError(err, "message");
      setErrors(Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, v[0]])) as Errors<ContactPayload>);
      setFailure({ title: d.title, detail: d.detail });
      setStatus("idle");
    }
  };

  const s = settings.status === "success" ? settings.data : null;
  const channels = [
    { icon: Mail, label: "Email", value: s?.email, href: s?.email ? `mailto:${s.email}` : undefined },
    { icon: Phone, label: "Phone", value: s?.phone, href: s?.phone ? `tel:${s.phone.replace(/\s/g, "")}` : undefined },
    { icon: MapPin, label: "Location", value: s?.address, href: s?.mapUrl ?? undefined },
    { icon: Clock, label: "Hours", value: s?.hours, href: undefined },
  ];

  return (
    <>
      <Seo title="Contact" description="Contact ESEN Ambassadors: questions, partnerships, events and press." />

      <div className="relative">
        {/* Signal rings radiating from the corner */}
        <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[44rem]">
          {[0, 1, 2, 3].map((i) => (
            <motion.span key={i} className="absolute inset-0 rounded-full border border-cyan/20" initial={{ scale: 0.3, opacity: 0.6 }} animate={{ scale: 1.2, opacity: 0 }} transition={{ duration: 6, delay: i * 1.5, repeat: Infinity, ease: "easeOut" }} />
          ))}
        </div>
        <CinematicHero
          id="contact-title"
          index="10"
          eyebrow="Contact"
          envKey="contact"
          lines={["Let’s", { text: "talk.", accent: "cyan" }]}
          statement={["Every signal", "gets an answer."]}
          scrollCue="Scroll to write to us"
        />
      </div>

      <section className="container-wide grid gap-16 pt-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-24">
        {/* Channels */}
        <aside className="space-y-12">
          <p className="max-w-sm text-lg leading-relaxed text-ice/70">Questions, partnership ideas, press requests: send a signal and the right ambassador will answer.</p>
          <div>
            <div className="mb-6 flex items-center gap-3">
              <p className="eyebrow">Official channels</p>
              {s?.isPlaceholder && <PlaceholderBadge label="To be provided" />}
            </div>
            <ul className="border-t border-line">
              {channels.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex items-center gap-5 border-b border-line py-5">
                  <Icon className="size-5 shrink-0 text-cyan" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs uppercase tracking-[0.2em] text-ice/45">{label}</p>
                    {value ? (
                      href ? <a href={href} className="mt-1 inline-flex items-center gap-1 text-stellar hover:text-cyan" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{value}{href.startsWith("http") && <ArrowUpRight className="size-3.5" aria-hidden />}</a>
                        : <p className="mt-1 text-stellar">{value}</p>
                    ) : (
                      <p className="mt-1 text-ice/40">Not provided yet</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5">Follow the community</p>
            {s && s.socials.length > 0 ? (
              <ul className="flex flex-wrap gap-3">
                {s.socials.map((so) => (
                  <li key={so.url}><a href={so.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm capitalize text-ice/80 hover:border-cyan hover:text-cyan">{so.network}<ArrowUpRight className="size-3.5" aria-hidden /></a></li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ice/45">Official social accounts will be listed here once provided by the team.</p>
            )}
          </div>
        </aside>

        {/* Form */}
        <div>
          {status === "sent" ? (
            <motion.div role="status" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border border-cyan/30 p-10">
              <p className="eyebrow text-cyan">Signal received</p>
              <p className="mt-5 font-display text-4xl font-medium">Thank you, {form.name.split(" ")[0]}.</p>
              <p className="mt-4 text-ice/70">Your message has been delivered. We will reply to {form.email}.</p>
              <div className="mt-8"><Button variant="ghost" onClick={() => { setForm({ name: "", email: "", subject: "", topic: "general", message: "", consent: false }); setStatus("idle"); }}>Send another message</Button></div>
            </motion.div>
          ) : (
            <form ref={formRef} noValidate onSubmit={submit} className="space-y-10" aria-label="Contact form">
              <fieldset>
                <legend className="mb-4 font-display text-xs uppercase tracking-[0.2em] text-ice/70">Topic</legend>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((t) => (
                    <label key={t.value} className="cursor-pointer">
                      <input type="radio" name="topic" value={t.value} checked={form.topic === t.value} onChange={() => set("topic", t.value)} className="peer sr-only" />
                      <span className="inline-block rounded-full border border-line px-4 py-2 font-display text-xs tracking-wide text-ice/70 transition-colors peer-checked:border-cyan peer-checked:bg-cyan/10 peer-checked:text-cyan peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cyan hover:text-stellar">{t.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="grid gap-10 md:grid-cols-2">
                <Field label="Name" required error={errors.name}>{(p) => <input {...p} autoComplete="name" className={inputClass} value={form.name} onChange={(e) => set("name", e.target.value)} />}</Field>
                <Field label="Email" required error={errors.email}>{(p) => <input {...p} type="email" autoComplete="email" className={inputClass} value={form.email} onChange={(e) => set("email", e.target.value)} />}</Field>
              </div>
              <Field label="Subject" required error={errors.subject}>{(p) => <input {...p} className={inputClass} value={form.subject} onChange={(e) => set("subject", e.target.value)} />}</Field>
              <Field label="Message" required error={errors.message} aside={<Counter value={form.message} max={3000} min={20} />}>
                {(p) => <textarea {...p} rows={7} className={`${inputClass} resize-y`} value={form.message} onChange={(e) => set("message", e.target.value)} />}
              </Field>
              <Field label="Consent" required error={errors.consent}>
                {(p) => <Checkbox {...p} checked={form.consent} onChange={(v) => set("consent", v)}>I agree that ESEN Ambassadors stores my name, email and message to answer this request.</Checkbox>}
              </Field>
              {failure && <FormAlert tone="error" title={failure.title}>{failure.detail}</FormAlert>}
              <div className="flex items-center justify-between gap-6 border-t border-line pt-8">
                <p className="text-xs text-ice/40">Fields marked * are required.</p>
                <Button type="submit" size="lg" icon disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</Button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
