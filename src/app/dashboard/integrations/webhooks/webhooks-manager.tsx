"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { 
  createWebhookEndpointAction, 
  deleteWebhookEndpointAction, 
  rotateWebhookSecretAction, 
  sendTestWebhookAction, 
  toggleWebhookEndpointAction,
  updateWebhookEndpointAction
} from "@/actions/webhooks"
import { Checkbox } from "@/components/ui/checkbox"
import Link from "next/link"

type WebhookDelivery = {
  id: string
  status: string
  attemptCount: number
  responseStatus: number | null
  createdAt: Date
}

type WebhookEndpoint = {
  id: string
  name: string
  url: string
  secret: string
  active: boolean
  events: string
  createdAt: Date
  deliveries: WebhookDelivery[]
}

const AVAILABLE_EVENTS = [
  "article.created",
  "article.updated",
  "article.published",
  "article.unpublished",
  "article.archived",
  "article.deleted",
]

export function WebhooksManager({ existingEndpoints }: { existingEndpoints: WebhookEndpoint[] }) {
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const [name, setName] = useState("")
  const [url, setUrl] = useState("")
  const [selectedEvents, setSelectedEvents] = useState<string[]>([])
  
  const [loading, setLoading] = useState(false)

  function resetForm() {
    setName("")
    setUrl("")
    setSelectedEvents([])
    setIsCreating(false)
    setEditingId(null)
  }

  function handleEdit(endpoint: WebhookEndpoint) {
    setName(endpoint.name)
    setUrl(endpoint.url)
    setSelectedEvents(endpoint.events.split(","))
    setEditingId(endpoint.id)
    setIsCreating(true)
  }

  async function handleSave() {
    if (!name || !url || selectedEvents.length === 0) {
      toast.error("Please fill all fields and select at least one event")
      return
    }

    setLoading(true)
    const payload = { name, url, events: selectedEvents.join(",") }

    const res = editingId 
      ? await updateWebhookEndpointAction(editingId, payload)
      : await createWebhookEndpointAction(payload)
      
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success(`Webhook ${editingId ? "updated" : "created"}`)
      resetForm()
    }
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure?")) return
    setLoading(true)
    const res = await deleteWebhookEndpointAction(id)
    if (res.error) toast.error(res.error)
    else toast.success("Webhook deleted")
    setLoading(false)
  }

  async function handleToggle(id: string, active: boolean) {
    setLoading(true)
    const res = await toggleWebhookEndpointAction(id, active)
    if (res.error) toast.error(res.error)
    else toast.success(`Webhook ${active ? "enabled" : "disabled"}`)
    setLoading(false)
  }

  async function handleRotate(id: string) {
    if (!confirm("This will invalidate the current secret. Continue?")) return
    setLoading(true)
    const res = await rotateWebhookSecretAction(id)
    if (res.error) toast.error(res.error)
    else toast.success("Secret rotated")
    setLoading(false)
  }

  async function handleTest(id: string) {
    setLoading(true)
    const res = await sendTestWebhookAction(id)
    if (res.error) toast.error(res.error)
    else toast.success("Test event generated. It will be delivered shortly.")
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      {!isCreating ? (
        <Button onClick={() => setIsCreating(true)} disabled={loading}>
          Create Webhook
        </Button>
      ) : (
        <div className="border p-6 rounded-md space-y-4 bg-muted/20">
          <h3 className="text-lg font-medium">{editingId ? "Edit" : "Create"} Webhook</h3>
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. My Next.js Frontend" />
          </div>
          <div className="space-y-2">
            <Label>Target URL</Label>
            <Input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com/api/webhook" />
          </div>
          <div className="space-y-2">
            <Label>Events to subscribe to</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {AVAILABLE_EVENTS.map(event => (
                <div key={event} className="flex items-center space-x-2">
                  <Checkbox 
                    id={event}
                    checked={selectedEvents.includes(event)}
                    onCheckedChange={(checked) => {
                      if (checked) setSelectedEvents(prev => [...prev, event])
                      else setSelectedEvents(prev => prev.filter(e => e !== event))
                    }}
                  />
                  <Label htmlFor={event} className="text-sm font-normal cursor-pointer">{event}</Label>
                </div>
              ))}
            </div>
          </div>
          <div className="flex space-x-2 pt-2">
            <Button onClick={handleSave} disabled={loading}>{editingId ? "Save Changes" : "Create Endpoint"}</Button>
            <Button variant="outline" onClick={resetForm} disabled={loading}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {existingEndpoints.map(endpoint => (
          <div key={endpoint.id} className="border p-6 rounded-md flex justify-between items-start">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-lg">{endpoint.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${endpoint.active ? "bg-green-100 text-green-800" : "bg-neutral-100 text-neutral-800"}`}>
                  {endpoint.active ? "Active" : "Disabled"}
                </span>
              </div>
              <p className="text-sm text-neutral-500 font-mono">{endpoint.url}</p>
              
              <div className="py-2 space-y-1">
                <Label className="text-xs text-neutral-500 uppercase">Signing Secret</Label>
                <div className="flex items-center space-x-2">
                  <code className="bg-muted px-2 py-1 rounded text-xs truncate max-w-[200px] inline-block">
                    {endpoint.secret}
                  </code>
                  <Button variant="ghost" size="sm" onClick={() => {
                    navigator.clipboard.writeText(endpoint.secret)
                    toast.success("Secret copied to clipboard")
                  }}>Copy</Button>
                  <Button variant="ghost" size="sm" onClick={() => handleRotate(endpoint.id)}>Rotate</Button>
                </div>
              </div>
              
              <div className="pt-2">
                <Label className="text-xs text-neutral-500 uppercase">Subscribed Events</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {endpoint.events.split(",").map(e => (
                    <span key={e} className="text-xs bg-muted px-2 py-0.5 rounded">{e}</span>
                  ))}
                </div>
              </div>

              {endpoint.deliveries.length > 0 && (
                <div className="pt-4 border-t mt-4">
                  <Label className="text-xs text-neutral-500 uppercase">Recent Deliveries (Last 5)</Label>
                  <div className="space-y-1 mt-2">
                    {endpoint.deliveries.map(d => (
                      <div key={d.id} className="flex items-center justify-between text-xs">
                        <span className="font-mono text-neutral-500">{new Date(d.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                        <span className={`font-semibold ${d.status === "SUCCESS" ? "text-green-600" : d.status === "FAILED" || d.status === "EXHAUSTED" ? "text-red-600" : "text-yellow-600"}`}>
                          {d.status} {d.responseStatus ? `(${d.responseStatus})` : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex flex-col space-y-2">
              <Link href={`/dashboard/integrations/webhooks/${endpoint.id}`} className="w-full">
                <Button variant="default" size="sm" className="w-full">
                  View Details
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={() => handleTest(endpoint.id)} disabled={loading || !endpoint.active}>
                Send Test
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleEdit(endpoint)} disabled={loading}>
                Edit
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleToggle(endpoint.id, !endpoint.active)} disabled={loading}>
                {endpoint.active ? "Disable" : "Enable"}
              </Button>
              <Button variant="destructive" size="sm" onClick={() => handleDelete(endpoint.id)} disabled={loading}>
                Delete
              </Button>
            </div>
          </div>
        ))}
        {existingEndpoints.length === 0 && !isCreating && (
          <p className="text-neutral-500 italic">No webhooks configured.</p>
        )}
      </div>
    </div>
  )
}
