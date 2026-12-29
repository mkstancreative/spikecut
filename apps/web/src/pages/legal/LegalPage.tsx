import { useEffect, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { Eyebrow } from '@/components/ui/SectionHeading'
import { brand } from '@/lib/brand'
import { legal } from '@/lib/legal'

export type LegalSection = { id: string; title: string; body: ReactNode }

const others = [
  { to: '/privacy', label: 'Privacy policy' },
  { to: '/terms', label: 'Terms of service' },
  { to: '/copyright', label: 'Copyright & DMCA' },
]

// Long-form legal document: title, effective date, contents list and numbered sections.
export default function LegalPage({
  path,
  title,
  intro,
  sections,
}: {
  path: string
  title: string
  intro: ReactNode
  sections: LegalSection[]
}) {
  const { hash } = useLocation()

  // The page renders after the URL loads, so jump to #section ourselves (e.g. links to /copyright#opt-out).
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [hash, path])

  useEffect(() => {
    document.title = `${title} — ${brand.name}`
    return () => {
      document.title = `${brand.name} — ${brand.tagline}`
    }
  }, [title])

  return (
    <article className="container-page py-16 sm:py-24">
      <header className="max-w-3xl">
        <Eyebrow>Legal</Eyebrow>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 font-mono text-xs tracking-wide text-ink-500">Effective {legal.effective}</p>
        <div className="legal-prose mt-6 text-lg text-ink-300">{intro}</div>
      </header>

      <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="On this page" className="lg:sticky lg:top-24 lg:self-start">
          <p className="font-mono text-xs tracking-[0.16em] text-ink-500 uppercase">On this page</p>
          <ol className="mt-4 space-y-2 text-sm">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex gap-2 text-ink-400 hover:text-spike">
                  <span className="font-mono text-ink-500">{String(i + 1).padStart(2, '0')}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-8 font-mono text-xs tracking-[0.16em] text-ink-500 uppercase">Also see</p>
          <ul className="mt-4 space-y-2 text-sm">
            {others
              .filter((o) => o.to !== path)
              .map((o) => (
                <li key={o.to}>
                  <Link to={o.to} className="text-ink-400 hover:text-spike">
                    {o.label}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>

        <div className="max-w-3xl space-y-14">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="flex items-baseline gap-3 font-display text-2xl font-bold tracking-tight">
                <span className="font-mono text-sm text-spike">{String(i + 1).padStart(2, '0')}</span>
                {s.title}
              </h2>
              <div className="legal-prose mt-4 text-ink-300">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </article>
  )
}

export function Mail({ to }: { to: string }) {
  return <a href={`mailto:${to}`}>{to}</a>
}

export function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}
