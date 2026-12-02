"use client";

import { useState, type CSSProperties } from "react";
import { ScrollReveal } from "./ScrollReveal";

export function Portugal() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  return <section id="portugal" className="roots-world relative overflow-hidden px-5 py-24 text-ink sm:px-10 lg:px-16 lg:py-36">
    <div className="roots-world__sun" />
    <div className="roots-world__curve" />
    <ScrollReveal className="relative mx-auto grid max-w-7xl items-end gap-10 lg:grid-cols-[1fr_.8fr] lg:gap-20">
      <div>
        <p className="section-kicker text-moss">02 — Portugal</p>
        <h2 className="mt-8 max-w-3xl font-[family-name:var(--font-display)] text-6xl leading-[.83] sm:text-8xl">Olá,<br /><em className="font-normal text-moss">Portugal.</em></h2>
        <p className="mt-9 max-w-xl border-l border-moss/40 pl-6 text-base leading-8 text-ink/80 sm:text-lg">I grew up surrounded by this light, wild nature and music in the street. I&apos;m finding my way back — one small, honest step at a time.</p>
      </div>
      <figure onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        setTilt({ x: ((event.clientX - bounds.left) / bounds.width - .5) * 2, y: ((event.clientY - bounds.top) / bounds.height - .5) * 2 });
      }} onPointerLeave={() => setTilt({ x: 0, y: 0 })} className="roots-photo-shell roots-photo-shell--alive overflow-hidden rounded-[2rem] border border-moss/20 bg-mist p-2" style={{ "--tilt-x": tilt.x, "--tilt-y": tilt.y } as CSSProperties}>
        <img src="/images/portugal-forest.jpg" alt="A sunlit forest path in Portugal" className="h-full w-full rounded-[1.5rem] object-cover object-center" />
        <figcaption className="roots-photo-shell__hint">Move through the light</figcaption>
      </figure>
    </ScrollReveal>
  </section>;
}
