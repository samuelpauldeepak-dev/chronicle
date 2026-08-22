"use client"

import { useState } from "react"
import { createApiKeyAction, revokeApiKeyAction } from "@/actions/api-key"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"

type ApiKey = {
  id: string
  name: string
  keyPrefix: string
  createdAt: Date
  revokedAt: Date | null
  lastUsedAt: Date | null
  scopes: string | null
}

const AVAILABLE_SCOPES = [
  "articles:read",
  "articles:write",
  "mcp:access"
]

export function ApiKeysManager({ existingKeys }: { existingKeys: ApiKey[] }) {
  const [name, setName] = useState("")
  const [isPending, setIsPending] = useState(false)
  const [newToken, setNewToken] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selectedScopes, setSelectedScopes] = useState<string[]>(["articles:read"])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsPending(true)
    setError(null)
    setNewToken(null)

    const res = await createApiKeyAction(name, selectedScopes)
    if (res.error) {
      setError(res.error)
    } else if (res.token) {
      setNewToken(res.token)
      setName("")
      setSelectedScopes(["articles:read"])
    }
    setIsPending(false)
  }

  const handleRevoke = async (id: string) => {
    if (!confirm("Are you sure you want to revoke this API key? It will immediately stop working.")) return
    
    setIsPending(true)
    const res = await revokeApiKeyAction(id)
    if (res.error) alert(res.error)
    setIsPending(false)
  }

  return (
    <div className="space-y-16">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">API Keys</h1>
        <p className="text-muted-foreground">Manage your secret keys for programmatic access to the Chronicle REST API.</p>
      </div>

      <div className="max-w-xl">
        <div className="border border-border p-6 rounded-sm bg-background">
          <h2 className="text-lg font-medium mb-1">Create new secret key</h2>
          <p className="text-sm text-muted-foreground mb-6">Enter a recognizable name for this key (e.g. Production Environment).</p>
          
          <form onSubmit={handleCreate} className="space-y-4">
            {error && <div className="text-destructive text-sm font-medium bg-destructive/10 p-3 rounded-sm">{error}</div>}
            
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm">Key Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My API Integration"
                disabled={isPending}
                required
                className="h-10 rounded-sm"
              />
            </div>
            
            <div className="space-y-2 pt-2">
              <Label className="text-sm">Scopes</Label>
              <div className="flex gap-4">
                {AVAILABLE_SCOPES.map(scope => (
                  <label key={scope} className="flex items-center space-x-2">
                    <input 
                      type="checkbox"
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                      checked={selectedScopes.includes(scope)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedScopes([...selectedScopes, scope])
                        else setSelectedScopes(selectedScopes.filter(s => s !== scope))
                      }}
                    />
                    <span className="text-sm">{scope}</span>
                  </label>
                ))}
              </div>
            </div>

            <Button type="submit" disabled={isPending} className="rounded-sm mt-4">
              {isPending ? "Generating..." : "Generate secret key"}
            </Button>
          </form>

          {newToken && (
            <div className="mt-8 p-6 bg-secondary border border-border rounded-sm">
              <h4 className="font-medium text-foreground">Save your new secret key</h4>
              <p className="text-sm text-muted-foreground mt-2 mb-4">
                Please copy this key and save it somewhere safe. For security reasons, you will not be able to see it again!
              </p>
              <div className="bg-background border border-border px-4 py-3 rounded-sm font-mono text-sm text-foreground break-all select-all selection:bg-primary selection:text-primary-foreground">
                {newToken}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-3xl">
        <h3 className="text-xl font-serif font-medium mb-6">Existing Keys</h3>
        {existingKeys.length === 0 ? (
          <div className="py-12 border border-dashed border-border rounded-sm text-center">
            <p className="text-muted-foreground">You don&apos;t have any API keys yet.</p>
          </div>
        ) : (
          <div className="border border-border rounded-sm divide-y divide-border overflow-hidden bg-background">
            {existingKeys.map((key) => (
              <div key={key.id} className={`flex flex-col sm:flex-row sm:items-center justify-between p-5 gap-4 ${key.revokedAt ? "opacity-60 bg-muted/30" : ""}`}>
                <div>
                  <h4 className="font-medium text-foreground">{key.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-muted-foreground font-mono bg-muted px-2 py-0.5 rounded-sm">{key.keyPrefix}••••••••••••••••</span>
                    {key.revokedAt && (
                      <span className="text-xs font-medium text-destructive bg-destructive/10 px-2 py-0.5 rounded-sm">Revoked</span>
                    )}
                  </div>
                  {key.scopes && (
                    <div className="flex gap-1 mt-2">
                      {key.scopes.split(",").map(scope => (
                        <span key={scope} className="text-[10px] bg-secondary border border-border px-1.5 py-0.5 rounded-sm">{scope}</span>
                      ))}
                    </div>
                  )}
                  <div className="text-xs text-muted-foreground mt-3 flex items-center gap-3">
                    <span>Created {new Date(key.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    {key.lastUsedAt && <span>• Last used {new Date(key.lastUsedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <Link href={`/dashboard/integrations/activity?apiKeyId=${key.id}`}>
                    <Button variant="outline" size="sm" className="rounded-sm w-full sm:w-auto">
                      View Activity
                    </Button>
                  </Link>
                  {!key.revokedAt && (
                    <Button variant="outline" size="sm" onClick={() => handleRevoke(key.id)} disabled={isPending} className="rounded-sm text-destructive hover:bg-destructive/10 hover:text-destructive hover:border-transparent w-full sm:w-auto">
                      Revoke
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
