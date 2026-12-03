import { getHomeContent, safeUrl } from './content'
import { blocksToText } from './seo'
import { getSiteUrl } from './site'

const oneLine = (s?: string) => (s ?? '').replace(/\s+/g, ' ').trim()

/**
 * llms.txt: a short, link-based map of the site for AI agents (https://llmstxt.org).
 * Built from the same CMS content as the pages, so it can never go stale.
 */
export async function buildLlmsTxt(): Promise<string> {
  const [c, base] = await Promise.all([getHomeContent(), getSiteUrl()])
  const { settings: s, hero } = c
  const L = s.labels
  const lines: string[] = [
    `# ${s.siteName}`,
    '',
    `> ${oneLine(s.seoDescription || hero.pitch || hero.role)}`,
    '',
    `${s.siteName} is ${oneLine(hero.role)}${s.location ? `, based in ${s.location}` : ''}. This is a personal portfolio site. The full text of every page is at ${base}/llms-full.txt.`,
    '',
    '## Pages',
    `- [Home](${base}/): profile, background, work, research, skills, experience and education`,
  ]
  if (c.research.length) {
    lines.push('', `## ${L.researchTitle}`)
    c.research.forEach((r) =>
      lines.push(`- [${r.title}](${base}/research/${r.slug}): ${oneLine(r.summary)}`),
    )
  }
  if (c.projects.length) {
    lines.push('', `## ${L.workTitle}`)
    c.projects.forEach((p) =>
      lines.push(`- [${p.title}](${base}/projects/${p.slug}): ${oneLine(p.summary)}`),
    )
  }
  const elsewhere = [
    ...s.socials.flatMap((x) => {
      const u = safeUrl(x.url)
      return u && /^https?:/.test(u) ? [`- [${x.label}](${u})`] : []
    }),
    ...(safeUrl(s.companyUrl) ? [`- [${s.companyName || L.footerCompany}](${s.companyUrl})`] : []),
    ...(safeUrl(s.legacyUrl) ? [`- [${L.footerLegacy}](${s.legacyUrl})`] : []),
  ]
  if (elsewhere.length) lines.push('', '## Elsewhere', ...elsewhere)
  lines.push(
    '',
    '## Contact',
    `- Use the contact form at ${base}/#contact${s.email ? ` or email ${s.email}` : ''}`,
    `- The CV is emailed on request: use "${L.downloadCv}" at ${base}/#about`,
  )
  return lines.join('\n') + '\n'
}

/** llms-full.txt: the whole site as one markdown document. Contact details of third parties are never included. */
export async function buildLlmsFullTxt(): Promise<string> {
  const [c, base] = await Promise.all([getHomeContent(), getSiteUrl()])
  const { settings: s, hero, about } = c
  const L = s.labels
  const out: string[] = [`# ${s.siteName}`, '', `Source: ${base}/`, '']
  const section = (title: string, ...body: (string | undefined)[]) => {
    const text = body.filter(Boolean).join('\n\n')
    if (text) out.push(`## ${title}`, '', text, '')
  }

  section(
    'Summary',
    oneLine(hero.role),
    hero.pitch,
    s.location && `Location: ${s.location}`,
    s.email && `Email: ${s.email}`,
    hero.stats?.length ? hero.stats.map((x) => `- ${x.number} ${x.label}`).join('\n') : undefined,
  )
  section(
    L.aboutTitle,
    blocksToText(about.body) || about.text,
    about.highlights?.map((h) => `- **${h.number} ${h.label}**: ${oneLine(h.text)}`).join('\n'),
    about.facts?.map((f) => `- ${f.label}: ${f.value}`).join('\n'),
    about.quote && `> ${oneLine(about.quote)}`,
  )
  section(L.storyTitle, blocksToText(about.story))
  if (about.journey)
    section(
      about.journey.title || L.experienceTitle,
      about.journey.text,
      about.journey.points?.map((p) => `- ${p}`).join('\n'),
    )
  section(
    L.educationTitle,
    c.education.map((e) => `- ${e.degree}, ${e.institution} (${e.period})`).join('\n'),
  )
  section(
    L.experienceTitle,
    c.experience
      .map((e) => `### ${e.role}, ${e.organization} (${e.period})\n\n${oneLine(e.description)}`)
      .join('\n\n'),
  )
  section(
    L.researchTitle,
    c.research
      .map((r) =>
        [
          `### [${r.title}](${base}/research/${r.slug})`,
          [r.kind, r.status, r.period].filter(Boolean).join(' | '),
          r.summary,
          r.question && `Research question: ${oneLine(r.question)}`,
          r.tags?.length ? `Topics: ${r.tags.join(', ')}` : undefined,
        ]
          .filter(Boolean)
          .join('\n\n'),
      )
      .join('\n\n'),
  )
  section(
    L.workTitle,
    c.projects
      .map((p) =>
        [
          `### [${p.title}](${base}/projects/${p.slug})`,
          p.summary,
          p.role && `Role: ${p.role}`,
          p.outcome && `Outcome: ${p.outcome}`,
          p.stack?.length ? `Stack: ${p.stack.join(', ')}` : undefined,
        ]
          .filter(Boolean)
          .join('\n\n'),
      )
      .join('\n\n'),
  )
  section(
    L.skillsTitle,
    c.skills.map((g) => `- **${g.title}**: ${(g.skills ?? []).join(', ')}`).join('\n'),
  )
  section(
    L.servicesTitle,
    c.services
      .map(
        (x) => `- **${x.title}**${x.tagline ? ` (${x.tagline})` : ''}: ${oneLine(x.description)}`,
      )
      .join('\n'),
  )
  section(
    L.blogTitle,
    c.posts
      .map(
        (p) =>
          `- ${p.date ? p.date + ': ' : ''}${p.title}${p.externalUrl ? ` (${p.externalUrl})` : ''}`,
      )
      .join('\n'),
  )
  return out.join('\n').trim() + '\n'
}

export const textHeaders = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
  'X-Robots-Tag': 'noindex',
}
