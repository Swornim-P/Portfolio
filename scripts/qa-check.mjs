// Quick QA probe. Usage: node scripts/qa-check.mjs [baseUrl]
// Checks status codes, canonical/robots tags, security headers and the contact API's guards.
const base = process.argv[2] || 'http://localhost:3000'
const pages = ['/', '/projects/warmth-care', '/projects/does-not-exist', '/robots.txt', '/sitemap.xml']

let failures = 0
const check = (ok, msg) => {
  if (!ok) failures++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`)
}

for (const p of pages) {
  const r = await fetch(base + p, { redirect: 'manual' })
  const t = await r.text()
  const canonical = t.match(/<link rel="canonical" href="([^"]*)"/)?.[1]
  const robots = t.match(/<meta name="robots" content="([^"]*)"/)?.[1]
  console.log(`\n${p} -> ${r.status}  canonical=${canonical ?? '-'}  robots=${robots ?? '-'}`)
  if (p === '/' || p.startsWith('/projects/warmth')) {
    check(r.status === 200, `${p} returns 200`)
    check(!!canonical, `${p} has a canonical tag`)
    if (!base.includes('localhost')) check(!!canonical && new URL(canonical).origin === new URL(base).origin, `${p} canonical host matches the site URL`)
    else check(!!canonical && !canonical.includes('localhost'), `${p} canonical is not localhost (uses the configured public URL)`)
    check(!!canonical && new URL(canonical).pathname === p, `${p} canonical points at itself`)
    check((t.match(/<h1[\s>]/g) ?? []).length === 1, `${p} has exactly one h1`)
    check(/<meta name="description"/.test(t), `${p} has a meta description`)
  }
  if (p.includes('does-not-exist')) {
    check(r.status === 404, `${p} returns 404`)
    check(!canonical || !canonical.endsWith('/') || canonical.includes('does-not'), `${p} does not claim the home page as canonical`)
  }
  if (p === '/robots.txt' || p === '/sitemap.xml') console.log(t.split('\n').slice(0, 12).join('\n'))
}

const home = await fetch(base + '/')
const h = Object.fromEntries(home.headers)
console.log('\nSecurity headers')
for (const k of ['content-security-policy', 'strict-transport-security', 'x-content-type-options', 'x-frame-options', 'referrer-policy', 'permissions-policy']) {
  check(!!h[k], k)
}
check(!h['x-powered-by'], 'x-powered-by hidden')

console.log('\nContact API guards')
const post = (body, headers = {}) =>
  fetch(base + '/api/contact', { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) })
let r = await fetch(base + '/api/contact')
check(r.status === 405, 'GET /api/contact -> 405')
r = await post({ name: 'a', email: 'a@b.co', message: 'hello world 123', token: 'x' })
check(r.status === 403, `POST without Origin -> 403 (got ${r.status})`)
r = await post({ name: '', email: 'bad', message: 'x', token: '' }, { origin: base })
check(r.status === 400, `POST invalid body -> 400 (got ${r.status})`)
r = await post({ name: 'a', email: 'a@b.co', message: 'hello world 123', token: 'fake' }, { origin: 'https://evil.example' })
check(r.status === 403, `POST from foreign Origin -> 403 (got ${r.status})`)
r = await post({ name: 'a', email: 'a@b.co', message: 'hello world 123', token: 'fake', website: 'bot' }, { origin: base })
check(r.status === 400, `Honeypot filled -> 400 (got ${r.status})`)

console.log('\nRevalidate endpoint')
r = await fetch(base + '/api/revalidate', { method: 'POST' })
check([400, 401, 403, 405].includes(r.status), `POST /api/revalidate without secret is rejected (got ${r.status})`)

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
