"use client"

import React, { useState, useEffect } from 'react'
import { BillProvider, useBill, USERS } from '@/context/BillContext'
import { BillScanner } from '@/components/BillScanner'
import { BillList } from '@/components/BillList'
import { ChatInterface } from '@/components/ChatInterface'
import { useChat } from '@ai-sdk/react'

const OWNER_ID_LOOKUP = new Map<string, string>()
USERS.forEach((user) => {
  OWNER_ID_LOOKUP.set(user.id.toLowerCase(), user.id)
  OWNER_ID_LOOKUP.set(user.name.toLowerCase(), user.id)
})

type ToolInvocationResult = {
  toolCallId: string
  toolName: string
  state: 'call' | 'result'
  result?: unknown
}

type SetItemsToolResult = {
  items: Array<{ name: string; price: number; owners?: string[] }>
}

type UpdateItemToolResult = {
  originalName: string
  updates: Partial<{ name: string; price: number; owners: string[] }>
}

type DeleteItemToolResult = {
  name: string
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isSetItemsToolResult = (value: unknown): value is SetItemsToolResult =>
  isRecord(value) && Array.isArray(value.items)

const isUpdateItemToolResult = (value: unknown): value is UpdateItemToolResult =>
  isRecord(value) && typeof value.originalName === 'string' && isRecord(value.updates)

const isDeleteItemToolResult = (value: unknown): value is DeleteItemToolResult =>
  isRecord(value) && typeof value.name === 'string'

const normalizeOwners = (owners: unknown): string[] => {
  if (!Array.isArray(owners)) return []
  return owners
    .map((owner) => (typeof owner === 'string' ? owner.trim().toLowerCase() : ''))
    .map((owner) => OWNER_ID_LOOKUP.get(owner))
    .filter((ownerId): ownerId is string => Boolean(ownerId))
}

// Inner component to access context
function BillDashboard() {
  const { calculateTotals, setItems, items, updateItem, deleteItem } = useBill()
  const [isScanning, setIsScanning] = useState(false)
  const totals = calculateTotals()
  const totalItems = items.length
  const unassignedCount = items.filter((item) => item.owners.length === 0).length
  const totalSpend = items.reduce((sum, item) => sum + item.price, 0)

  // Initialize Chat
  const chat = useChat({
    api: '/api/chat',
    maxSteps: 5, // Allow multiple tool steps
  }) as ReturnType<typeof useChat> & { toolInvocations?: ToolInvocationResult[] }

  const { messages, input, handleInputChange, handleSubmit, append, isLoading, toolInvocations } = chat

  // Handle Tool Invocations
  useEffect(() => {
    // console.log("Tools:", toolInvocations)
    if (!toolInvocations) return

    const latestTool = toolInvocations[toolInvocations.length - 1]

    // We only act on the result. The SDK updates 'state' to 'result' once the tool is done.
    if (!latestTool || latestTool.state !== 'result') return

    const { toolName, result } = latestTool

    // Prevent re-running if we already handled this call?
    // React strict mode might cause double execution. The toolCallId is unique.
    // Ideally we track processed tool calls, but specifically for 'setItems' it overwrites, so it's fine.
    // 'updateItem' might be idempotent if the update is absolute.

    if (toolName === 'setItems' && isSetItemsToolResult(result)) {
      const { items: newItems } = result
      // Check if we already have these items to avoid infinite loop or flicker?
      // Simple check: If items count is different or we just did a scan.
      // Better: Just set them. The user can undo if it's wrong.
      const itemsWithIds = newItems.map((item) => ({
        ...item,
        id: Math.random().toString(36).substring(7),
        owners: normalizeOwners(item.owners)
      }))
      setItems(itemsWithIds)
    }
    else if (toolName === 'updateItem' && isUpdateItemToolResult(result)) {
      const { originalName, updates } = result
      // Fuzzy match
      const target = items.find(i =>
        i.name.toLowerCase().includes(originalName.toLowerCase()) ||
        originalName.toLowerCase().includes(i.name.toLowerCase())
      )

      if (target) {
        // If owner is string, split it? No, tool defines array of strings.
        const normalizedUpdates = Array.isArray(updates.owners)
          ? { ...updates, owners: normalizeOwners(updates.owners) }
          : updates
        updateItem(target.id, normalizedUpdates)
      }
    }
    else if (toolName === 'deleteItem' && isDeleteItemToolResult(result)) {
      const { name } = result
      const target = items.find(i =>
        i.name.toLowerCase().includes(name.toLowerCase())
      )
      if (target) {
        deleteItem(target.id)
      }
    }
  }, [toolInvocations, items, setItems, updateItem, deleteItem])

  const handleScan = async (file: File) => {
    setIsScanning(true)

    // Convert to Client-side Data URL
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64 = reader.result as string;

      await append({
        role: 'user',
        content: 'Please analyze this receipt image and extract all items and prices. Then call setItems.',
        experimental_attachments: [
          { name: file.name, contentType: file.type, url: base64 }
        ]
      })
      setIsScanning(false)
    };
  }

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 lg:px-8">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-3 py-1 text-xs font-medium text-zinc-600 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              AI receipt splitter
            </div>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">NapatSeisan</h1>
              <p className="mt-2 max-w-xl text-sm text-zinc-600">
                Split Japanese supermarket bills quickly with automatic item extraction and smart sharing.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
            <span className="rounded-full border border-white/70 bg-white/80 px-3 py-1.5 shadow-sm">
              Items <span className="ml-1 font-semibold text-zinc-900">{totalItems}</span>
            </span>
            <span className="rounded-full border border-white/70 bg-white/80 px-3 py-1.5 shadow-sm">
              Unassigned{" "}
              <span className={unassignedCount === 0 ? "ml-1 font-semibold text-emerald-600" : "ml-1 font-semibold text-amber-600"}>
                {unassignedCount}
              </span>
            </span>
            <span className="rounded-full border border-white/70 bg-white/80 px-3 py-1.5 shadow-sm">
              Total <span className="ml-1 font-semibold text-zinc-900">¥{Math.round(totalSpend)}</span>
            </span>
          </div>
        </header>

        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6">
          {USERS.map(user => (
            <div key={user.id} className="rounded-2xl border border-white/70 bg-white/80 p-4 shadow-sm backdrop-blur">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${user.color}`} />
                  <span className="text-sm font-medium text-zinc-600">{user.name}</span>
                </div>
                <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">share</span>
              </div>
              <div className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900">
                ¥{Math.round(totals[user.id] || 0)}
              </div>
              <p className="text-xs text-zinc-500">Estimated total after split</p>
            </div>
          ))}
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="space-y-8">
            <div className="space-y-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900">Scan &amp; import</h2>
                  <p className="text-sm text-zinc-500">Take a quick photo or upload a receipt.</p>
                </div>
                <span className="text-xs text-zinc-500">JPEG or PNG</span>
              </div>
              <BillScanner onScan={handleScan} isScanning={isScanning} />
            </div>

            <div className="space-y-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:delay-150">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900">Items &amp; split</h2>
                  <p className="text-sm text-zinc-500">Fine-tune names, prices, and who shares each item.</p>
                </div>
                <span className="text-xs text-zinc-500">{totalItems} items</span>
              </div>
              <BillList />
            </div>
          </section>

          <aside className="space-y-3 lg:sticky lg:top-8 lg:self-start motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:delay-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-zinc-900">AI Assistant</h2>
                <p className="text-sm text-zinc-500">Ask for edits, merges, or quick totals.</p>
              </div>
              <span className="rounded-full bg-sky-100 px-2.5 py-1 text-[11px] font-medium text-sky-700">Live</span>
            </div>
            <ChatInterface
              messages={messages}
              input={input}
              handleInputChange={handleInputChange}
              handleSubmit={handleSubmit}
              isLoading={isLoading}
              className="h-[480px] sm:h-[560px] lg:h-[calc(100vh-260px)]"
            />
          </aside>
        </div>
      </div>
    </div>
  )
}

export default function Page() {
  return (
    <BillProvider>
      <BillDashboard />
    </BillProvider>
  )
}
