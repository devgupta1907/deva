import Image from "next/image";
import { hero, navItems } from "@/config/nav";
import Link from "next/link";

export default function Hero() {
  const meHref = navItems.find((item) => item.label === "Me")?.href || "/me";

  return (
    <section className="grid items-center gap-10 px-6 py-12 md:grid-cols-2 md:gap-12 md:px-12 md:py-8">
      {/* Text: second on mobile, left on desktop */}
      <div className="order-2 text-center md:order-1 md:text-left">
        <h1 className="text-5xl font-bold md:text-6xl lg:text-8xl">
          Hi, I&apos;m{" "}
          <span className="inline-block bg-linear-to-r from-brand-purple via-brand-pink to-brand-blue bg-clip-text pb-1 text-transparent">
            <Link href={meHref}>{hero.name}</Link>
          </span>
        </h1>

        <p className="mt-6 text-xl md:text-3xl lg:text-4xl">{hero.headline}</p>
        <p className="mt-3 text-base text-white/60 md:text-xl">
          {hero.subline.map((line, idx) => (
            <span key={idx} className="block">
              {line}
            </span>
          ))}
        </p>
      </div>

      {/* Photo in a raised neumorphic frame: first on mobile, right on desktop */}
      <div className="relative order-1 mx-auto w-full max-w-sm md:order-2 md:max-w-md lg:max-w-xl">
        <div className="absolute -inset-4 -z-10 rounded-3xl bg-linear-to-br from-brand-purple/40 via-brand-pink/30 to-brand-blue/30 blur-2xl" />

        <div className="rounded-3xl bg-surface p-3 shadow-neu-raised">
          <Image
            src={hero.image}
            alt="Portrait of Deva"
            width={800}
            height={1000}
            priority
            className="h-auto w-full rounded-2xl object-cover"
          />
        </div>
      </div>
    </section>
  );
}
