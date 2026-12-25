// Stands in for Supabase when our own server calls it. Browser calls are answered in market.ts instead.
import { createServer } from 'node:http'

const CHALLENGE = { code: 'abcdefgh', stall: 'noon', lang: 'kn', ask: 90, paid: 45 }

createServer(async (request, response) => {
  let body = ''
  for await (const chunk of request) body += chunk
  const isRead = request.url === '/rest/v1/rpc/read_challenge'
  const found = isRead && JSON.parse(body).p_code === CHALLENGE.code
  response.setHeader('content-type', 'application/json')
  response.end(JSON.stringify(found ? CHALLENGE : null))
}).listen(3201)
