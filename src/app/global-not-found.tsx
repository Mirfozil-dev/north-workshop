import "./globals.css";

/**
 * Last-resort 404 for URLs that do not match any route at all (bypasses the
 * locale layout). Links let visitors pick one of the four language versions.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="bg-paper text-ink antialiased">
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-6 py-24">
          <p className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
            404
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.6rem,8vw,4.2rem)] leading-[0.95] tracking-[-0.02em]">
            This page isn’t in the workshop.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ink-soft">
            The address may have changed or never existed. The workshop’s work
            lives on the home page, in four languages.
          </p>
          <nav aria-label="Languages" className="mt-8 flex flex-wrap gap-3">
            {[
              ["en", "English"],
              ["ru", "Русский"],
              ["uz", "O‘zbekcha"],
              ["ar", "العربية"],
            ].map(([code, label]) => (
              <a
                key={code}
                href={`/${code}`}
                hrefLang={code}
                lang={code}
                className="rounded-full border border-ink/15 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-ink/40 hover:bg-cream"
              >
                {label}
              </a>
            ))}
          </nav>
        </main>
      </body>
    </html>
  );
}
