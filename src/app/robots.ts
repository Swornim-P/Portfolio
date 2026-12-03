import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/site'

// Crawlers that read the web for AI answers and assistants. Allowed on purpose: this is a public portfolio
// and the goal is for people (and their AI tools) to find and understand it.
const aiCrawlers = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'cohere-ai',
  'Meta-ExternalAgent',
  'Bytespider',
  'Amazonbot',
  'DuckAssistBot',
  'MistralAI-User',
]

export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = await getSiteUrl()
  const open = { allow: '/', disallow: ['/studio', '/api/'] }
  return {
    rules: [
      { userAgent: '*', ...open },
      { userAgent: aiCrawlers, ...open },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}
