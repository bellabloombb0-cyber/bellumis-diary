import type { CSSProperties } from "react";
import { ScrollReveal } from "./ScrollReveal";

const keepsakes = [
  { href: "#top", name: "water", detail: "for growing" },
  { href: "#music", name: "a song", detail: "for carrying" },
  { href: "#portugal", name: "a path", detail: "for returning" },
  { href: "#philosophy", name: "a letter", detail: "for opening" },
  { href: "/a-little-gift", name: "a postcard", detail: "for keeping" },
] as const;

export function MemoryShelf() {
  return <section className="memory-shelf px-5 py-20 sm:px-10 lg:px-16 lg:py-28" aria-label="Little things collected along the way">
    <ScrollReveal className="mx-auto max-w-6xl">
      <div className="max-w-xl">
        <p className="section-kicker text-lilac-deep">Collected along the way</p>
        <h2 className="mt-5 font-[family-name:var(--font-display)] text-5xl leading-[.9] text-ink sm:text-7xl">Little things<br /><em className="font-normal text-lilac-deep">to take with you.</em></h2>
      </div>
      <div className="memory-shelf__row mt-12 grid gap-4 sm:grid-cols-5">
        {keepsakes.map((keepsake, index) => <a key={keepsake.name} href={keepsake.href} className="memory-shelf__item" style={{ "--item": index } as CSSProperties}>
          <span className="memory-shelf__object" aria-hidden="true"><i /></span>
          <strong>{keepsake.name}</strong>
          <small>{keepsake.detail}</small>
        </a>)}
      </div>
    </ScrollReveal>
  </section>;
}
