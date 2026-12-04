import Reveal from "@/animations/Reveal";
import Button from "@/components/buttons/Button";

export default function JoinCall() {
  return (
    <section data-env="join" aria-labelledby="join-title" className="relative overflow-hidden py-32 sm:py-44">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        {[110, 80, 54].map((s, i) => (
          <span key={s} className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border ${i === 1 ? "border-electric/25" : "border-ice/[0.08]"}`} style={{ width: `${s}vmin`, height: `${s}vmin` }} />
        ))}
        <span className="absolute left-1/2 top-1/2 size-[30vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(25_217_208/0.18),transparent_65%)]" />
      </div>
      <div className="container-wide relative text-center">
        <Reveal>
          <p className="eyebrow">09 — Join us</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 id="join-title" className="mx-auto mt-6 max-w-5xl text-mega font-medium uppercase">
            Step through <span className="text-ice">the portal.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <Button to="/join" size="lg" icon>Become an ambassador</Button>
            <Button to="/contact" variant="ghost" size="lg">Contact us</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
