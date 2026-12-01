import { PassifloraLogo } from "./PassifloraLogo";
import { ScrollReveal } from "./ScrollReveal";

export function Footer() {
  return (
    <footer className="bellumi-footer border-t border-lilac/25 py-8">
      <ScrollReveal className="mx-auto mb-10 max-w-md px-5 text-center">
        <div className="footer-gift rounded-[1.75rem] border px-7 py-8 shadow-sm">
          <PassifloraLogo className="float-flower mx-auto h-12 w-12 fill-none stroke-current text-lilac-deep" />
          <p className="mt-5 font-[family-name:var(--font-display)] text-2xl leading-tight text-ink">You made it all the way here.</p>
          <p className="mt-2 text-sm leading-6 text-ink/75">Keep going gently.</p>
          <a href="/a-little-gift" className="mt-5 inline-flex rounded-full border border-lilac-deep/65 px-5 py-2.5 text-sm font-bold text-lilac-deep transition hover:-translate-y-0.5 hover:bg-lilac-deep hover:text-mist">
            Here’s a little gift for you
          </a>
        </div>
      </ScrollReveal>

      <div className="diary-edge flex w-full flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <a href="#top" className="inline-flex min-h-11 items-center gap-2.5 text-ink">
          <img src="/images/passiflora-logo.jpeg" alt="" width="36" height="36" className="h-9 w-9 rounded-full object-cover ring-2 ring-lilac/35" />
          <span className="font-[family-name:var(--font-display)] text-xl">Bellumi’s Diary</span>
        </a>
        <p className="text-xs text-ink/75">© {new Date().getFullYear()} Bellumi’s Diary. Collected with love.</p>
      </div>
    </footer>
  );
}
