import http from 'http'
import crypto from 'crypto'

// Default to a known secret for testing, or pass via env
const SECRET = process.env.WEBHOOK_SECRET || 'test-secret'
const PORT = process.env.PORT || 4000

const server = http.createServer((req, res) => {
  if (req.method === 'POST') {
    let body = ''

    req.on('data', chunk => {
      body += chunk.toString()
    })

    req.on('end', () => {
      const signatureHeader = req.headers['chronicle-signature']
      const timestampHeader = req.headers['chronicle-timestamp']

      if (!signatureHeader || !timestampHeader) {
        console.error('❌ Missing signature or timestamp headers')
        res.writeHead(401).end('Unauthorized')
        return
      }

      // Verify signature
      // chronicle-signature is usually v1=hash
      const signature = Array.isArray(signatureHeader) ? signatureHeader[0] : signatureHeader
      const timestamp = Array.isArray(timestampHeader) ? timestampHeader[0] : timestampHeader
      
      const providedHash = signature.replace('v1=', '')
      const dataToSign = `${timestamp}.${body}`
      const expectedHash = crypto.createHmac('sha256', SECRET).update(dataToSign).digest('hex')

      if (providedHash !== expectedHash) {
        console.error('❌ Signature mismatch!', { expected: expectedHash, provided: providedHash })
        res.writeHead(401).end('Invalid Signature')
        return
      }

      console.log('✅ Signature verified successfully!')
      
      try {
        const payload = JSON.parse(body)
        console.log(`📦 Received Event [${req.headers['chronicle-event']}]:`)
        console.log(JSON.stringify(payload, null, 2))
        res.writeHead(200).end('OK')
      } catch (e) {
        console.error('❌ Failed to parse JSON body')
        res.writeHead(400).end('Bad Request')
      }
    })
  } else {
    res.writeHead(405).end('Method Not Allowed')
  }
})

server.listen(PORT, () => {
  console.log(`Webhook consumer listening at http://localhost:${PORT}`)
  console.log(`Expecting signature using secret: ${SECRET}`)
})
