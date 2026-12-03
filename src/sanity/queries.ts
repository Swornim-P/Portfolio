export const settingsQuery = `*[_type == "siteSettings"][0]{
  siteName, email, phone, location, siteUrl, socials[]{label, url}, seoTitle, seoDescription,
  shareImage, footerBlurb, companyName, companyUrl, legacyUrl, labels, sections[]{_key, section, visible}
}`
/** Server-only: the private CV file. Its URL is never sent to the browser or put in a page. */
export const cvFileQuery = `*[_type == "siteSettings"][0].cv.asset->{url, originalFilename}`
export const heroQuery = `*[_type == "hero"][0]{titleLead, name, role, pitch, status, stats, image}`
export const aboutQuery = `*[_type == "about"][0]{heading, designation, body, quote, journey, highlights, facts, photo}`
export const storyQuery = `*[_type == "story"][0].body`
export const servicesQuery = `*[_type == "service"] | order(order asc){_id, title, tagline, description, image}`
export const projectsQuery = `*[_type == "project"] | order(order asc){
  _id, title, "slug": slug.current, category, summary, role, stack, outcome, link, image
}`
export const projectQuery = `*[_type == "project" && slug.current == $slug][0]{
  _id, _updatedAt, title, "slug": slug.current, category, summary, role, stack, outcome, link, image,
  problem, built, testing, result, seoTitle, seoDescription
}`
export const projectSlugsQuery = `*[_type == "project" && defined(slug.current)]{"slug": slug.current}`
export const researchQuery = `*[_type == "research"] | order(order asc){
  _id, _updatedAt, title, "slug": slug.current, kind, status, period, summary, question, tags, link, repo, image
}`
export const researchOneQuery = `*[_type == "research" && slug.current == $slug][0]{
  _id, _updatedAt, title, "slug": slug.current, kind, status, period, summary, question, tags, link, repo, image,
  approach, findings, seoTitle, seoDescription
}`
export const researchSlugsQuery = `*[_type == "research" && defined(slug.current)]{"slug": slug.current, "updated": _updatedAt}`
export const projectUpdatesQuery = `*[_type == "project" && defined(slug.current)]{"slug": slug.current, "updated": _updatedAt}`
/** Latest edit to any content document, used as the home page's lastModified in the sitemap. */
export const lastUpdatedQuery = `*[_type in ["siteSettings","hero","about","story","service","project","research","skillGroup","experience","education","testimonial","brand","post"]] | order(_updatedAt desc)[0]._updatedAt`
export const skillsQuery = `*[_type == "skillGroup"] | order(order asc){_id, title, skills}`
export const experienceQuery = `*[_type == "experience"] | order(order asc){_id, role, organization, period, description}`
export const educationQuery = `*[_type == "education"] | order(order asc){_id, degree, institution, period}`

export const testimonialsQuery = `*[_type == "testimonial"] | order(order asc){_id, name, designation, quote, photo}`
export const brandsQuery = `*[_type == "brand"] | order(order asc){_id, name, logo}`
export const postsQuery = `*[_type == "post"] | order(date desc){_id, title, date, image, body, source, externalUrl, excerpt}`
