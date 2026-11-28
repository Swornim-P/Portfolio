# Portfolio Website PRD & Build Plan

Nov 28, 2026 · @Pardesi

## 1. Overview and goals

This plan turns an existing React portfolio template into your own personal site: rebranded, restyled in a four-color navy and cream palette, upgraded to current dependencies, content-managed in Sanity, with a Turnstile-protected contact form. It is built in Cursor and pushed to GitHub by hand.

**Purpose.** One place that shows who you are, what you have built (Alpineroot, your final-year agentic AI project, earlier game development, data work) and how to reach you. It should also work as a link you can attach to scholarship and master's applications.

**Audience.** Potential clients for Alpineroot, employers, and admissions or scholarship reviewers. All three skim, so the first screen must say who you are and what you do.

**Success criteria**

- No leftover template name, author, demo text, images or analytics IDs anywhere in the repo or the live site.
- All text and images editable in Sanity without touching code.
- Only your four colors are used, and body text meets WCAG AA contrast.
- `npm audit` shows no high or critical issues at launch, and the contact form works with Turnstile verified on the server.
- Lighthouse score of 90 or more for performance, accessibility, best practices and SEO on mobile.

## 2. Starting point and template audit

Before changing anything, spend one session finding out what the template actually is. Every later decision (upgrade path, Sanity fetching, where the contact form's server code lives) depends on these answers.

| Check | Where to look | Why it matters |
| --- | --- | --- |
| Framework and bundler | `package.json`, config files | Create React App, Vite or Next.js each need a different upgrade and a different way to talk to Sanity |
| Rendering mode | Does `npm run build` output static HTML per page, or one JS bundle? | A client-only SPA is weak for SEO and link previews; a server or static framework is better |
| Node and dependency age | `npm outdated`, `.nvmrc`, `engines` | Sets how big the upgrade is |
| Template license | `LICENSE`, the seller or author page | Some templates forbid redistribution or require credit; confirm you may publish a modified copy |
| Template name and author traces | Search the repo for the name, author, demo domain and email | Feeds the rename sweep below |
| Hard-coded content | Components, `/public`, `/assets` | Needs to move into Sanity or be deleted |
| Third-party scripts and IDs | `index.html`, layout files | Analytics, fonts, form services and embeds left by the template author |
| Existing form handling | Contact component | Many templates post to the author's endpoint or do nothing at all |

**Rename sweep.** Search case-insensitively for every variant: the name with spaces, hyphens, underscores, camelCase and as a package name. Check `package.json` (`name`, `author`, `repository`, `homepage`), `package-lock.json`, `README`, page titles, meta tags, manifest, favicon, Open Graph images, comments, alt text and CSS class prefixes. Do the rename in its own commit so it is easy to review.

## 3. Sections and content

The proposed page structure below is a starting point. Compare it against what the template already has, then keep, add or remove accordingly. Every section except the footer reads its content from Sanity.

| Section | Action | Content to show | Sanity type |
| --- | --- | --- | --- |
| Hero | Keep, rewrite | Name, one-line role, short pitch, two buttons (View work, Contact) | `hero` (singleton) |
| About | Keep, rewrite | Short story, photo, what you are focused on now | `about` (singleton) |
| Services | Add if missing | What Alpineroot offers: websites, apps, WordPress, AI-assisted builds | `service` |
| Projects | Keep, expand | Alpineroot work, agentic AI final-year project, game development, data and research projects; each with role, stack, outcome, link | `project` |
| Skills | Keep | Grouped by area, not a percentage bar | `skillGroup` |
| Experience and education | Keep or merge | Timeline of work, company, degree | `experience`, `education` |
| Writing or notes | Optional | Short posts or case studies; skip at launch if you will not maintain it | `post` |
| Testimonials | Remove unless real | Only add with permission from the person quoted | `testimonial` |
| Contact | Keep, rebuild | Form with Turnstile, email, social links | `siteSettings` |
| Footer | Keep | Links, copyright with your name | `siteSettings` |

**Remove** anything the template includes that you cannot back with real content: fake stats, pricing tables, placeholder testimonials, newsletter boxes without a mailing service, and "download CV" buttons with no CV behind them.

**Case studies beat project cards.** For two or three of your strongest projects (Alpineroot, the agentic AI system), give each its own page with the problem, what you built, how you tested it and the result. Reviewers and clients trust specifics more than screenshots.

**Rule for content:** write the real copy in Sanity yourself before final polish. Layout built around lorem ipsum tends to break when real text arrives.

## 4. Design and palette

The palette is a dark navy site with cream as the only light color. Define each color once as a design token (a CSS variable or a Tailwind theme value) and make Cursor use only the tokens, never raw hex codes in components.

| Token | Hex | Role |
| --- | --- | --- |
| `--color-bg` | `#010736` | Page background, footer |
| `--color-surface` | `#0D1C42` | Cards, header, alternating sections |
| `--color-accent` | `#22396F` | Borders, dividers, hover and focus fills, tags, icon backgrounds |
| `--color-text` | `#FCF1D0` | Headings, body text, primary buttons (with `--color-bg` as the button text) |

**Contrast, approximate.** Cream on `#010736` is about 17:1 and on `#0D1C42` about 15:1, so body text passes WCAG AA comfortably. Cream on `#22396F` is about 10:1, which also passes. The catch is `#22396F` against the two darker backgrounds: it is only about 1.5:1 to 1.8:1, so it is fine for decoration but must not carry text, and it is too faint on its own as a focus ring or a button edge.

**What the palette lacks.** There is no separate link or call-to-action color, and no error or success color for the form. Options: use cream with an underline for links, a cream-filled button for the main action, and a cream border plus an icon and text (not color alone) for form errors. If it feels flat, add one extra accent later, but decide that on purpose rather than letting Cursor invent one.

**Rebrand checklist**

- [ ] Search for every hard-coded hex, `rgb()`, `hsl()` and named color in CSS, JS and SVG files.
- [ ] Replace them with the four tokens; delete unused template colors.
- [ ] Redo gradients, shadows, overlays and image tints so no old hue shows through.
- [ ] Update `theme-color` meta, favicon, manifest colors and Open Graph image.
- [ ] Check third-party widgets (Turnstile theme set to dark, scrollbars, selection color).
- [ ] Decide on dark-only. A light mode would need the palette inverted, which this four-color set does not cover.
- [ ] Keep a visible focus outline on every interactive element.

## 5. Tech stack and upgrade plan

The right upgrade path depends on the audit in section 2. Decide the framework first, then upgrade in small steps, with a passing build after each one.

| If the template is | Recommendation | Reason |
| --- | --- | --- |
| Create React App | Migrate to Vite, or to Next.js if you want server code in the same project | CRA is no longer maintained |
| Vite + React SPA | Upgrade in place; add a small server function for the form | Simplest path, but weaker SEO and link previews unless you add pre-rendering |
| Next.js | Upgrade to current stable and the App Router if it is on the old Pages Router | Server routes, static generation and `next-sanity` all fit well |

For a portfolio that must be found and shared, prefer a setup that produces real HTML per page (Next.js, or Astro with React islands). If the template is a pure SPA, treat the move to Next.js as part of the upgrade rather than a later extra.

**Upgrade order**

1. Create an `upgrade` branch and commit the working template untouched as the baseline. Confirm `npm install && npm run build` works first.
2. Move to the current Node LTS and record it in `.nvmrc` and `engines`.
3. Run `npm outdated` and `npm audit`. Remove dependencies the template ships but never uses.
4. Upgrade the framework or bundler first (CRA to Vite, or Next.js to latest), then React and React DOM, then routing, styling and animation libraries. One group per commit.
5. Read each major version's migration notes before accepting Cursor's changes; major jumps often break things silently (removed APIs, changed defaults, stricter types).
6. Add or fix ESLint, Prettier and TypeScript. Moving to TypeScript is worth it for Sanity, because generated types catch content-shape bugs.
7. Fix warnings in the console and the build output, not only errors.
8. Re-run the build, click through every page, and run Lighthouse before merging.

**Risks.** A big-bang upgrade in one Cursor prompt is the most common way this goes wrong. Cursor may also suggest packages that do not exist or are look-alike names; verify every new dependency on npm before installing.

## 6. Sanity CMS

Sanity holds the content; the React site only reads and displays it. Keep the model small: only content you will actually edit goes in Sanity.

**Setup**

1. Create a Sanity project with a `production` dataset (add a separate `development` dataset only if you want a safe place to experiment).
2. Put the Studio inside the same repo (at `/studio` in Next.js, or a `studio/` folder) so schemas and the site stay in sync. Deploy it on Sanity's hosting or under your own domain.
3. Add your site's domains and `localhost` under the project's CORS origins. Do not add `*`.
4. Use a pinned API version date in the client and keep the project ID and dataset in environment variables.

**Content model**

- Singletons (one document each, with the create-and-delete buttons hidden): `siteSettings`, `hero`, `about`.
- Lists: `service`, `project`, `skillGroup`, `experience`, `education`, optionally `post` and `testimonial`.
- Shared fields: every image has required `alt` text; every list item has an `order` number or uses a drag-to-sort plugin; every page-level document has `seoTitle`, `seoDescription` and an optional share image.
- Rich text uses Portable Text, rendered with the official React renderer. Do not render HTML strings from the CMS.

**Fetching**

- Use GROQ queries that ask only for the fields each section needs.
- Public reads can use the CDN. Draft or preview reads need a read token that stays on the server and never reaches the browser.
- Images go through Sanity's image URL builder with automatic format and width settings.
- For a static or server-rendered site, add a Sanity webhook that triggers revalidation or a rebuild when you publish, so changes appear without a redeploy by hand.
- Generate TypeScript types from the schema (Sanity TypeGen) so queries and components stay in step.

**Content migration.** Move template text into Sanity one section at a time, delete the hard-coded copy as you go, and keep a short fallback state for a section whose query fails, so a CMS outage does not leave a blank page.

## 7. Contact form and Cloudflare Turnstile

Turnstile only protects the form if its token is checked on a server. The widget in the browser just produces a token; a bot can skip the widget and post straight to your endpoint. So the form needs a small server-side handler (a Next.js route handler, a Cloudflare Pages or Workers function, or a Vercel function). A purely static site cannot do this safely.

**Request flow**

1. The visitor fills in name, email and message. The form also has a hidden honeypot field that real users leave empty.
2. The Turnstile widget (site key, public) runs and attaches a one-time token to the submission.
3. The browser posts the form and token to your own endpoint.
4. The server validates the fields (length limits, email format, honeypot empty) with a schema library such as Zod.
5. The server sends the token and its secret key to Cloudflare's `siteverify` endpoint and continues only if Cloudflare says it is valid. Also check that the hostname returned matches your domain.
6. The server sends the message to your inbox through an email API (Resend, Postmark or similar), with the visitor's address in `Reply-To`, never in `From`.
7. The server returns a plain success or a generic error. The browser shows a clear message in either case.

**Rules**

- The Turnstile secret key and email API key live only in server environment variables. Only the site key is public.
- Tokens are single-use and expire after a few minutes. Never reuse one, and reset the widget after each attempt.
- Rate-limit the endpoint per IP (Cloudflare rules, or a small key-value store) and cap message size.
- Strip line breaks from anything that goes into an email header; escape the message body if you send HTML email.
- Allow only POST from your own origin and do not echo user input back in error messages.
- Add `challenges.cloudflare.com` to the Content Security Policy for scripts and frames.
- Set the widget theme to dark to match the palette, and make sure the error states stay readable.
- Test with Cloudflare's published test keys during development, then switch to real keys, and test the failure path (missing token, bad token, expired token).
- Keep a plain `mailto:` link or visible email as a fallback so a visitor can still reach you if the form is down.

**Decision for you:** whether to also store submissions. The simplest and safest option is email only. Saving them in Sanity would need a write token on the server and exposes personal data to manage, so I would not do it unless you need a message log.

## 8. Security

No website can honestly be promised to have zero vulnerabilities, and new ones are found in dependencies after launch. The achievable goal is: no known high or critical issues at launch, safe defaults throughout, and a routine that catches new problems quickly. Write that version in your own notes, and avoid claiming "fully secure" on the site itself.

| Area | Requirement |
| --- | --- |
| Secrets | All keys in environment variables; `.env*` in `.gitignore`; a committed `.env.example` with empty values; secret scanning (GitHub's, or gitleaks) before the first push. Add `.env` to `.cursorignore` and never paste keys into Cursor prompts |
| Dependencies | `npm audit` clean at launch; GitHub Dependabot alerts and update PRs on; lockfile committed; remove unused packages; verify every package Cursor suggests really exists and is the well-known one |
| Headers | Content-Security-Policy, Strict-Transport-Security, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `frame-ancestors` or `X-Frame-Options` to stop framing |
| Cross-site scripting | No `dangerouslySetInnerHTML` except through a reviewed sanitizer; Portable Text rendered with the official renderer; links from CMS data checked for `javascript:` URLs; `rel="noopener noreferrer"` on external links |
| Contact endpoint | Server-side Turnstile check, input validation, rate limit, POST only, no input echoed back (section 7) |
| Sanity access | Read-only tokens, server-side only; write tokens never in the frontend; CORS limited to your domains; Studio login with 2FA |
| Accounts | Two-factor authentication on GitHub, Sanity, Cloudflare or your host, the domain registrar, the email provider and the email account tied to them |
| Hosting | HTTPS only with automatic redirect; production environment variables set in the host, not in the repo |
| Review | Read every Cursor diff before accepting it; run a fresh `npm audit`, lint and build before each push |

**Weakness specific to AI-coded sites.** AI tools tend to add packages casually, leave debug endpoints, loosen CORS to "make it work", and hard-code keys when asked to "just get it running". Put these rules in the Cursor rules file (section 9) so they apply to every prompt.

**After launch.** Check Dependabot weekly, rebuild when it reports a high or critical issue, and re-run the header check (securityheaders.com or Mozilla Observatory) after any hosting change.

## 9. GitHub, Cursor workflow and deployment

**Repository**

1. Start your own history: copy the template files into a new folder, delete the template's `.git` directory, run `git init` and make the first commit yourself. This also removes the template author's commits, remotes and name from the history.
2. Create an empty GitHub repo and add it as `origin`. Keep it private until the template license, the content and the secret scan are checked; make it public later if you want it visible.
3. Set your identity before the first commit: `git config user.name` and `user.email`. GitHub offers a private `noreply` address so your real email is not in public commit history.
4. Commit small and often, with clear messages, on short feature branches (`rebrand`, `upgrade`, `sanity`, `contact-form`) merged into `main`.
5. Add a minimal GitHub Actions workflow that runs install, lint, type-check and build on every push, plus Dependabot configuration.

**Manual pushes.** You run `git push` yourself from your terminal, so the commits are authored under your name. One thing to check: some AI tools can add a co-author line to commit messages. Run `git log` after your first commits and turn that off in the tool's settings if you do not want it. Separately, whatever tool wrote the code, you should be able to explain how every part works, because reviewers, clients and interviewers ask.

**Cursor rules.** Create `.cursor/rules` (or `.cursorrules`) before the first prompt, with rules like:

- Use only the four color tokens; never write raw hex values in components.
- Ask before adding any dependency, and state why and what it is.
- Never use `dangerouslySetInnerHTML`, never put secrets in client code, never loosen CORS or CSP to fix an error.
- Keep changes to the files the task names, and explain the diff briefly.
- Content comes from Sanity; no hard-coded copy.

**Working pattern.** One small task per prompt ("rename the template in `package.json` and the README", not "rebrand the site"). Ask Cursor to plan first for anything touching more than two files. Review the diff, run the build, then commit.

**Deployment.** Connect the GitHub repo to Cloudflare Pages or Vercel so each push to `main` deploys and each branch gets a preview URL. Cloudflare Pages is a natural fit because Turnstile and DNS are already there, and it supports server functions for the form. Set production environment variables in the host, then add the custom domain.

## 10. SEO, performance and accessibility

**SEO**

- Unique title and description per page, taken from Sanity's SEO fields.
- Open Graph and Twitter share images, so links look right when pasted into chats and applications.
- `sitemap.xml`, `robots.txt`, canonical URLs, and a `Person` (and optionally `Organization` for Alpineroot) structured data block.
- One `h1` per page, a sensible heading order, and descriptive link text.
- Submit the site to Google Search Console after launch.

**Performance**

- Serve images through Sanity's CDN with automatic format and sized variants; set width and height to avoid layout shift.
- Self-host or subset fonts, and load no more than two families.
- Lazy-load below-the-fold images and heavy animation; remove unused libraries.
- Target: Largest Contentful Paint under 2.5 seconds on a mid-range phone, and a Lighthouse performance score of 90 or more.

**Accessibility**

- Keyboard access to every control, visible focus, and a skip-to-content link.
- Required alt text in the Sanity image schema; decorative images get empty alt.
- Respect `prefers-reduced-motion` for animations.
- Form fields with real labels, error messages tied to fields, and a Turnstile widget that remains usable by keyboard.
- Test with a screen reader once, and with the browser zoomed to 200%.

**Analytics (optional).** If you want visit numbers, use a privacy-friendly option such as Cloudflare Web Analytics or Plausible instead of the template's old tracking ID.

## 11. Build plan and open questions

Work through the phases in order. Each phase ends with a passing build and a commit.

**Phase 0: Audit and repo**

- [ ] Run the template audit (section 2) and note framework, license and rename list.
- [ ] Start a fresh Git history, set your identity, add `.gitignore`, `.env.example`, `.cursor/rules` and `.cursorignore`.
- [ ] Push the baseline by hand to a private GitHub repo.

**Phase 1: Rename and rebrand**

- [ ] Complete the rename sweep across code, metadata, assets and docs.
- [ ] Replace colors with the four tokens; fix contrast issues.
- [ ] Replace favicon, logo, share image and fonts.

**Phase 2: Upgrade**

- [ ] Move to current Node LTS; upgrade the framework or bundler, then React, then other libraries.
- [ ] Remove unused dependencies; add lint, formatting and type checks.
- [ ] `npm audit` shows no high or critical issues.

**Phase 3: Structure**

- [ ] Decide which sections to keep, add and remove (section 3).
- [ ] Delete template placeholder content and unused components.

**Phase 4: Sanity**

- [ ] Create the project, dataset and schemas; embed or deploy the Studio.
- [ ] Write real content; connect each section to GROQ queries; add types.
- [ ] Set CORS, tokens, and the publish webhook.

**Phase 5: Contact form**

- [ ] Build the form, honeypot and Turnstile widget.
- [ ] Build the server handler: validation, `siteverify`, rate limit, email send.
- [ ] Test success, bad token, missing token, expired token and rate-limit cases.

**Phase 6: Hardening and quality**

- [ ] Add security headers and CSP; check them with an online scanner.
- [ ] Turn on Dependabot and secret scanning; enable 2FA on every account.
- [ ] Fix Lighthouse and accessibility findings; check on a real phone.

**Phase 7: Launch**

- [ ] Connect GitHub to the host; set production environment variables; add the custom domain.
- [ ] Submit the sitemap; check share previews; send yourself a test message through the form.
- [ ] Make the repo public if you want to.

**Open questions**

- Which template is it, and is it Create React App, Vite or Next.js?
- Do you want a blog or notes section at launch, or add it later?
- Which domain will it live on, and is it separate from alpineroot.com.np?
- Should the contact form email only, or also keep a log of messages?
- Do you need a downloadable CV, and who keeps it up to date?
- Are the template's license terms confirmed for a public, modified copy?
