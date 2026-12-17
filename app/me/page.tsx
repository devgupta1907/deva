import type { Metadata } from "next";
import TechCard from "@/components/sections/TechCard";
import { portfolioRepo } from "@/lib/repositories";

const [socials, techStack] = await Promise.all([
  portfolioRepo.getSocials(),
  portfolioRepo.getStack(),
]);


export const metadata: Metadata = {
  title: "Me",
  description:
    "About Dev Gupta — Technical Engineer working on backend APIs, cloud infrastructure, and AI tooling.",
};

export default function MePage() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16 md:px-12 md:py-24">
      {/* Intro Bio */}
      <div className="max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
          I'm Dev Gupta.
        </h1>

        <div className="mt-8 space-y-6 text-lg leading-relaxed text-white/80">
          <p>
            I am a developer with a strong interest in backend engineering and
            AI. I love developing LLM-powered tools, and enjoy building things
            that are practical and genuinely useful.
          </p>
          <p>
            Currently, I am working as a Technical Engineer at Just Apps Pvt
            Ltd, New Delhi. I work on backend APIs and develop AI-powered tools
            and features. <br />I also contribute to India's and the UAE's
            e-invoicing systems, working across APIs, UI, and queue processing.
          </p>
          <p>
            Alongside work, I've completed my B.Sc. in Programming and Data Science from IIT Madras and am currently extending it to the BS degree.
          </p>
        </div>
      </div>

      {/* Tools & Stack */}
      <div className="mt-20">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-semibold text-white/90 md:text-3xl">
            Tools &amp; Stack
          </h2>
          <p className="mt-3 leading-relaxed text-white/70">
            The technologies I&apos;ve worked with across production apps, cloud
            deployments, and coursework. I care more about understanding how the
            pieces fit together and being comfortable building, debugging, and
            shipping with them.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {techStack.map((group) => (
            <TechCard key={group.category} group={group} />
          ))}
        </div>
      </div>

      {/* Connect Card */}
      <div className="mt-20 rounded-3xl bg-surface p-8 shadow-neu-raised sm:p-10 md:flex md:items-center md:justify-between md:gap-8">
        <div className="max-w-xl">
          <h2 className="text-2xl font-semibold text-white/90">
            Let's connect
          </h2>
          <p className="mt-3 text-white/70">
            If you're working on something interesting in AI tooling, or
            developer infrastructure, let's connect. I'm always up for a good
            conversation.
          </p>
        </div>

        <div className="mt-8 shrink-0 md:mt-0">
          <a
            href={socials.find((s) => s.name === "Email")?.href}
            className="inline-block rounded-xl bg-surface px-8 py-3 font-medium text-white/90 shadow-neu-raised transition-all hover:text-white active:shadow-neu-inset"
          >
            Say Hello
          </a>
        </div>
      </div>
    </section>
  );
}
