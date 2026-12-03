import { buildLlmsFullTxt, textHeaders } from '@/lib/llms'

export const revalidate = 3600

export async function GET() {
  return new Response(await buildLlmsFullTxt(), { headers: textHeaders })
}
