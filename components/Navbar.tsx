"use client";

import { useEffect, useState } from "react";

const links = [
  { label: "Music", href: "#music", id: "music" },
  { label: "Portugal", href: "#portugal", id: "portugal" },
  { label: "A Letter for You", href: "#philosophy", id: "philosophy" },
  { label: "Leave Me a Note", href: "#contact", id: "contact" },
  { label: "A Gift for You", href: "/a-little-gift" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActiveId(entry.target.id)),
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );
    links.filter((link) => link.id).forEach((link) => {
      const section = document.getElementById(link.id!);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  const linkClass = (id?: string) => `relative text-[.68rem] font-semibold uppercase tracking-[.11em] transition after:absolute after:-bottom-2 after:left-0 after:h-px after:bg-lilac-deep after:transition-all ${id && activeId === id ? "text-lilac-deep after:w-full" : "text-ink/70 after:w-0 hover:text-lilac-deep hover:after:w-full"}`;

  return <header className="bellumi-nav fixed inset-x-0 top-0 z-50">
    <nav aria-label="Main navigation" className="diary-edge flex h-18 w-full items-center justify-between">
      <a href="#top" aria-label="Bellumi’s Diary home" onClick={() => setOpen(false)} className="inline-flex h-11 w-11 items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-deep"><img src="/images/passiflora-logo.jpeg" alt="" width="40" height="40" className="h-10 w-10 rounded-full object-cover ring-2 ring-lilac/35" /></a>
      <div className="hidden items-center gap-4 lg:flex">{links.map((link) => <a key={link.href} href={link.href} className={linkClass(link.id)}>{link.label}</a>)}</div>
      <button className="min-h-11 rounded-full border border-lilac/60 px-4 py-2 text-sm font-bold lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open}>Menu</button>
    </nav>
    {open && <div className="border-t border-lilac/15 bg-mist/95 px-5 py-5 backdrop-blur-xl lg:hidden">{links.map((link) => <a key={link.href} href={link.href} onClick={() => setOpen(false)} className={`block py-3 text-sm font-semibold ${link.id === activeId ? "text-lilac-deep" : "text-ink"}`}>{link.label}</a>)}</div>}
  </header>;
}
