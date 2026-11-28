// Seeds Sanity with the template's placeholder content so every section is visible in the Studio.
// Safe to re-run: uses createIfNotExists, so documents you already edited are never overwritten.
// Needs SANITY_API_WRITE_TOKEN (Editor token) in .env.local. Run: npm run seed
import { createReadStream } from 'node:fs'
import path from 'node:path'
import { createClient } from 'next-sanity'

const { NEXT_PUBLIC_SANITY_PROJECT_ID: projectId, NEXT_PUBLIC_SANITY_DATASET: dataset } = process.env
const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN
if (!projectId || !dataset || !token) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET or SANITY_API_WRITE_TOKEN in .env.local')
  process.exit(1)
}

const client = createClient({ projectId, dataset, token, apiVersion: '2025-01-01', useCdn: false })
const imgDir = path.join(process.cwd(), 'public', 'images')
const cache = new Map()

async function image(file, alt) {
  if (!cache.has(file)) {
    const asset = await client.assets.upload('image', createReadStream(path.join(imgDir, file)), { filename: file })
    cache.set(file, asset._id)
  }
  return { _type: 'image', asset: { _type: 'reference', _ref: cache.get(file) }, alt }
}

const para = 'Placeholder text from the template layout. Replace it in the Studio.'
const blocks = (...texts) =>
  texts.map((t, i) => ({
    _type: 'block',
    _key: `b${i}`,
    style: 'normal',
    markDefs: [],
    children: [{ _type: 'span', _key: `s${i}`, text: t, marks: [] }],
  }))

const docs = []
const add = (d) => docs.push(d)

add({
  _id: 'about',
  _type: 'about',
  heading: 'Swornim Pangeni',
  designation: 'Cofounder, Technical Lead - Kathmandu, Nepal',
  body: blocks(para),
  quote: 'Placeholder quote. Edit it in the Studio.',
  highlights: [
    { _key: 'h1', number: '00+', label: 'Highlight number', text: para },
    { _key: 'h2', number: '00+', label: 'Another highlight', text: para },
  ],
  photo: await image('about-banner.png', 'Portrait of Swornim Pangeni'),
})

;['Web design', 'Apps', 'AI-assisted builds', 'Data'].forEach((title, i) =>
  add({ _id: `service-${i + 1}`, _type: 'service', title, tagline: 'Short line about this service', description: para, order: i + 1 }),
)
for (let i = 1; i <= 4; i++) {
  const s = docs.find((d) => d._id === `service-${i}`)
  s.image = await image(`services-${i}.jpg`, `${s.title} illustration`)
}

for (let n = 1; n <= 4; n++) {
  add({
    _id: `project-${n}`,
    _type: 'project',
    title: `Project ${n}`,
    slug: { _type: 'slug', current: `project-${n}` },
    category: 'Case study',
    summary: para,
    stack: ['Next.js', 'Sanity'],
    image: await image(`services-${n}.jpg`, `Project ${n} preview`),
    problem: blocks(para),
    built: blocks(para),
    testing: blocks(para),
    result: blocks(para),
    order: n,
  })
}

add({ _id: 'skills-web', _type: 'skillGroup', title: 'Web', skills: ['React', 'Next.js', 'TypeScript'], order: 1 })
add({ _id: 'skills-ai', _type: 'skillGroup', title: 'AI', skills: ['Agents', 'LLM tooling'], order: 2 })
add({ _id: 'skills-data', _type: 'skillGroup', title: 'Data', skills: ['Python', 'SQL'], order: 3 })

add({ _id: 'exp-1', _type: 'experience', role: 'Cofounder, Technical Lead', organization: 'Alpineroot', period: '2024 - Present', order: 1 })
add({ _id: 'edu-1', _type: 'education', degree: 'Degree', institution: 'University', period: '2021 - 2025', order: 1 })

for (let n = 1; n <= 2; n++) {
  add({
    _id: `testimonial-${n}`,
    _type: 'testimonial',
    name: 'Person name',
    designation: 'Position, Company',
    quote: 'Placeholder testimonial. Only publish real quotes with permission.',
    photo: await image(`avatar-${n}.jpg`, 'Portrait'),
    order: n,
  })
}
for (let n = 1; n <= 4; n++) {
  add({ _id: `brand-${n}`, _type: 'brand', name: `Brand ${n}`, logo: await image(`brand-${n}.png`, `Brand ${n} logo`), order: n })
}
for (let n = 1; n <= 4; n++) {
  add({
    _id: `post-${n}`,
    _type: 'post',
    title: `Blog post ${n}`,
    date: '2026-11-28',
    image: await image(`blog-${n}.jpg`, `Blog post ${n} cover`),
    body: blocks(para, para),
  })
}

let created = 0
for (const d of docs) {
  const before = await client.getDocument(d._id)
  await client.createIfNotExists(d)
  if (!before) created++
}
console.log(`Done. Created ${created} new documents, left ${docs.length - created} existing ones untouched.`)
console.log('Publish happens automatically (no drafts). Reload the site.')
