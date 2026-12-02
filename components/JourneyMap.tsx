"use client";

import { useState, type CSSProperties } from "react";
import { ScrollReveal } from "./ScrollReveal";

const stops = [
  { id: "top", number: "01", title: "Grow", note: "A little water. A little patience." },
  { id: "music", number: "02", title: "Listen", note: "The thing I love." },
  { id: "portugal", number: "03", title: "Return", note: "The place I grew up." },
  { id: "philosophy", number: "04", title: "Open", note: "A letter, from my heart to yours." },
  { id: "contact", number: "05", title: "Leave something", note: "A little note is enough." },
  { id: "a-little-gift", number: "06", title: "Keep", note: "A small gift for the road." },
] as const;

export function JourneyMap() {
  const [active, setActive] = useState(0);
  const [secretOpen, setSecretOpen] = useState(false);
  const stop = stops[active];

  return <section className="journey-map px-5 py-20 sm:px-10 lg:px-16 lg:py-28" aria-label="A small map of Bellumi’s Diary">
    <ScrollReveal className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[.72fr_1.28fr] lg:items-center">
      <div>
        <p className="section-kicker text-lilac-deep">A small map</p>
        <h2 className="mt-5 font-[family-name:var(--font-display)] text-5xl leading-[.88] text-ink sm:text-7xl">Follow the<br /><em className="font-normal text-lilac-deep">thread.</em></h2>
        <p className="mt-6 max-w-sm text-base leading-8 text-ink/75">Every place holds a little piece of the story. Stay where something feels alive.</p>
        <button type="button" onClick={() => setSecretOpen((open) => !open)} className="journey-map__secret mt-8 text-left text-sm font-semibold text-lilac-deep underline-offset-4 hover:underline" aria-expanded={secretOpen}>
          {secretOpen ? "A small thing to remember" : "For people who look twice"}
        </button>
        {secretOpen && <p className="journey-map__whisper mt-3 max-w-xs text-sm leading-6 text-ink/75">You don&apos;t have to have the whole path figured out to take one gentle step.</p>}
      </div>

      <div className="journey-map__board" style={{ "--active-stop": active } as CSSProperties}>
        <div className="journey-map__line" aria-hidden="true" />
        <ol className="relative grid gap-2">
          {stops.map((item, index) => <li key={item.id}>
            <a href={item.id === "a-little-gift" ? "/a-little-gift" : `#${item.id}`} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => setActive(index)} className={`journey-map__stop ${active === index ? "is-active" : ""}`}>
              <span className="journey-map__seed">{item.number}</span>
              <span><strong>{item.title}</strong><small>{item.note}</small></span>
              <span className="journey-map__petal" aria-hidden="true" />
            </a>
          </li>)}
        </ol>
        <p className="journey-map__now" aria-live="polite"><span>{stop.number}</span> {stop.note}</p>
      </div>
    </ScrollReveal>
  </section>;
}
