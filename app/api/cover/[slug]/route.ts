import { sql } from '@vercel/postgres'

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [meta, story] = await Promise.all([
    sql`SELECT cover FROM story_metadata WHERE slug = ${slug} LIMIT 1`,
    sql`SELECT cover FROM stories WHERE slug = ${slug} LIMIT 1`,
  ])
  const cover: string = meta.rows[0]?.cover || story.rows[0]?.cover || ''
  const match = cover.match(/^data:(image\/[\w.+-]+);base64,(.+)$/)
  if (!match) return new Response('Not found', { status: 404 })

  return new Response(Buffer.from(match[2], 'base64'), {
    headers: {
      'Content-Type': match[1],
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  })
}
