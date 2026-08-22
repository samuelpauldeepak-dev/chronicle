"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { retryWebhookDeliveryAction } from "@/actions/webhooks"
import { RefreshCw, CheckCircle, XCircle, Clock } from "lucide-react"

type WebhookDelivery = {
  id: string
  eventId: string
  status: string
  attemptCount: number
  responseStatus: number | null
  responseBody: string | null
  lastError: string | null
  createdAt: Date
}

export function WebhookDeliveryList({ deliveries }: { deliveries: WebhookDelivery[] }) {
  const [isRetrying, setIsRetrying] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)

  const handleRetry = async (id: string) => {
    setIsRetrying(id)
    const res = await retryWebhookDeliveryAction(id)
    if (res.error) {
      alert(res.error)
    }
    setIsRetrying(null)
  }

  if (deliveries.length === 0) {
    return (
      <div className="py-12 border border-dashed border-border rounded-sm text-center">
        <p className="text-muted-foreground">No deliveries yet for this endpoint.</p>
      </div>
    )
  }

  const getStatusIcon = (status: string) => {
    if (status === "SUCCESS") return <CheckCircle className="w-4 h-4 text-green-500" />
    if (status === "PENDING" || status === "RETRYING") return <Clock className="w-4 h-4 text-blue-500" />
    return <XCircle className="w-4 h-4 text-destructive" />
  }

  return (
    <div className="border border-border rounded-sm divide-y divide-border overflow-hidden bg-background">
      {deliveries.map((delivery) => (
        <div key={delivery.id} className="flex flex-col">
          <div 
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
            onClick={() => setExpanded(expanded === delivery.id ? null : delivery.id)}
          >
            <div className="flex items-center gap-4">
              {getStatusIcon(delivery.status)}
              <div>
                <div className="font-medium text-sm">Delivery ID: {delivery.id.substring(0, 12)}...</div>
                <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                  <span>{new Date(delivery.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                  <span>•</span>
                  <span>Attempts: {delivery.attemptCount}</span>
                  {delivery.responseStatus && (
                    <>
                      <span>•</span>
                      <span className="font-mono bg-muted px-1 rounded-sm">HTTP {delivery.responseStatus}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs font-bold px-2 py-1 rounded-sm
                ${delivery.status === "SUCCESS" ? "bg-green-500/10 text-green-600" : ""}
                ${delivery.status === "FAILED" || delivery.status === "EXHAUSTED" ? "bg-destructive/10 text-destructive" : ""}
                ${delivery.status === "PENDING" || delivery.status === "RETRYING" ? "bg-blue-500/10 text-blue-600" : ""}
              `}>
                {delivery.status}
              </span>
            </div>
          </div>
          
          {expanded === delivery.id && (
            <div className="p-4 bg-muted/20 border-t border-border text-sm space-y-4">
              <div>
                <div className="font-medium text-xs text-muted-foreground mb-1">Event ID</div>
                <div className="font-mono">{delivery.eventId}</div>
              </div>
              
              {delivery.lastError && (
                <div>
                  <div className="font-medium text-xs text-muted-foreground mb-1">Last Error</div>
                  <div className="text-destructive font-mono bg-destructive/10 p-2 rounded-sm whitespace-pre-wrap">
                    {delivery.lastError}
                  </div>
                </div>
              )}
              
              {delivery.responseBody && (
                <div>
                  <div className="font-medium text-xs text-muted-foreground mb-1">Response Body</div>
                  <div className="font-mono bg-muted p-2 rounded-sm whitespace-pre-wrap max-h-40 overflow-y-auto">
                    {delivery.responseBody}
                  </div>
                </div>
              )}

              {delivery.status !== "SUCCESS" && (
                <div className="pt-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="rounded-sm flex items-center gap-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRetry(delivery.id);
                    }}
                    disabled={isRetrying === delivery.id || delivery.status === "SUCCESS"}
                  >
                    <RefreshCw className={`w-3 h-3 ${isRetrying === delivery.id ? "animate-spin" : ""}`} />
                    {isRetrying === delivery.id ? "Retrying..." : "Manual Retry"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
