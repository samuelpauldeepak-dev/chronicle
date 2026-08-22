import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Webhooks | Chronicle Developer Documentation",
  description: "Learn how to receive real-time HTTP events from Chronicle",
}

export default function DevelopersWebhooksPage() {
  return (
    <>
      <h1>Webhooks</h1>
      <p className="lead">
        Webhooks allow your external services to be notified automatically when content changes in Chronicle.
      </p>

      <h2>Subscribing to Events</h2>
      <p>
        You can configure webhook endpoints in the <a href="/dashboard/integrations/webhooks">Integrations Dashboard</a>. 
        When you create an endpoint, you will receive a unique <strong>Signing Secret</strong>.
      </p>

      <h2>Payload Structure</h2>
      <p>When an event occurs, Chronicle will send a <code>POST</code> request to your URL with a JSON payload.</p>
      <pre><code>{`{
  "eventId": "evt_clx1...",
  "eventType": "article.published",
  "createdAt": "2024-06-05T10:00:00Z",
  "payload": {
    "articleId": "clx...",
    "slug": "my-article-slug",
    "title": "My Article"
  }
}`}</code></pre>

      <h2>Available Events</h2>
      <ul>
        <li><code>article.created</code> - Fired when a new draft is created.</li>
        <li><code>article.updated</code> - Fired when an article is modified.</li>
        <li><code>article.published</code> - Fired when an article's status changes to PUBLISHED.</li>
        <li><code>article.unpublished</code> - Fired when an article's status reverts to DRAFT.</li>
        <li><code>article.deleted</code> - Fired when an article is permanently deleted.</li>
        <li><code>webhook.test</code> - Sent when you click "Send Test" in the dashboard.</li>
      </ul>

      <h2>Verifying Signatures</h2>
      <p>
        To ensure requests are actually coming from Chronicle and have not been tampered with, we include an HMAC signature in the <code>X-Chronicle-Signature</code> header.
      </p>
      <p>
        You should verify this signature using your endpoint's Signing Secret.
      </p>

      <h3>Verification Example (Node.js)</h3>
      <pre><code>{`import crypto from 'crypto';

function verifySignature(req, signingSecret) {
  const signatureHeader = req.headers['x-chronicle-signature'];
  
  // You must use the raw string payload exactly as received
  const rawBody = req.rawBody; 
  
  const expectedSignature = crypto
    .createHmac('sha256', signingSecret)
    .update(rawBody)
    .digest('hex');
    
  return crypto.timingSafeEqual(
    Buffer.from(signatureHeader),
    Buffer.from(expectedSignature)
  );
}`}</code></pre>

      <h2>Retries and Timeouts</h2>
      <p>
        Chronicle expects your endpoint to respond with a <code>2xx</code> status code within 5 seconds. If your processing takes longer, you should acknowledge the request immediately and process the payload asynchronously.
      </p>
      <p>
        If your endpoint fails to respond successfully, Chronicle will automatically retry the delivery with exponential backoff up to 5 times. You can also trigger manual retries from the dashboard.
      </p>
    </>
  )
}
