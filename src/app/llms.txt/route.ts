import { buildLlmsTxt, textHeaders } from '@/lib/llms'

export const revalidate = 3600

export async function GET() {
  return new Response(await buildLlmsTxt(), { headers: textHeaders })
}
