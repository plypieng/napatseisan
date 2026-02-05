"use client"

import React, { useState, useEffect } from 'react'
import { BillProvider, useBill, USERS } from '@/context/BillContext'
import { BillScanner } from '@/components/BillScanner'
import { BillList } from '@/components/BillList'
import { ChatInterface } from '@/components/ChatInterface'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useChat } from '@ai-sdk/react'

const OWNER_ID_LOOKUP = new Map<string, string>()
USERS.forEach((user) => {
  OWNER_ID_LOOKUP.set(user.id.toLowerCase(), user.id)
  OWNER_ID_LOOKUP.set(user.name.toLowerCase(), user.id)
})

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

  // Initialize Chat
  const { messages, input, handleInputChange, handleSubmit, append, isLoading, toolInvocations } = useChat({
    api: '/api/chat',
    maxSteps: 5, // Allow multiple tool steps
  } as any) as any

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

    if (toolName === 'setItems') {
      const { items: newItems } = result
      // Check if we already have these items to avoid infinite loop or flicker?
      // Simple check: If items count is different or we just did a scan.
      // Better: Just set them. The user can undo if it's wrong.
      const itemsWithIds = newItems.map((item: any) => ({
        ...item,
        id: Math.random().toString(36).substring(7),
        owners: normalizeOwners(item.owners)
      }))
      setItems(itemsWithIds)
    }
    else if (toolName === 'updateItem') {
      const { originalName, updates } = result
      // Fuzzy match
      const target = items.find(i =>
        i.name.toLowerCase().includes(originalName.toLowerCase()) ||
        originalName.toLowerCase().includes(i.name.toLowerCase())
      )

      if (target) {
        // If owner is string, split it? No, tool defines array of strings.
        const normalizedUpdates = Array.isArray(updates?.owners)
          ? { ...updates, owners: normalizeOwners(updates.owners) }
          : updates
        updateItem(target.id, normalizedUpdates)
      }
    }
    else if (toolName === 'deleteItem') {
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
    <div className="container max-w-md mx-auto p-4 space-y-6 pb-20">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-800">NapatSeisan</h1>
        <div className="text-xs text-zinc-500">v1.0</div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-2">
        {USERS.map(user => (
          <Card key={user.id} className="overflow-hidden">
            <div className={`h-1 w-full ${user.color}`} />
            <div className="p-3">
              <div className="text-xs text-zinc-500 font-medium">{user.name}</div>
              <div className="text-lg font-bold">¥{Math.round(totals[user.id] || 0)}</div>
            </div>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="items" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="items">Items & Split</TabsTrigger>
          <TabsTrigger value="chat">AI Assistant</TabsTrigger>
        </TabsList>

        <TabsContent value="items" className="space-y-4 mt-4">
          <BillScanner onScan={handleScan} isScanning={isScanning} />
          <BillList />
        </TabsContent>

        <TabsContent value="chat" className="mt-4">
          <ChatInterface
            messages={messages}
            input={input}
            handleInputChange={handleInputChange}
            handleSubmit={handleSubmit}
            isLoading={isLoading}
          />
        </TabsContent>
      </Tabs>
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
