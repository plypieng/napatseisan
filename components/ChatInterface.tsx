"use client"

import React, { useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, Bot, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Message } from 'ai'
import { ChatRequestOptions } from 'ai'

type ChatAttachment = {
    url: string
    name?: string
    contentType?: string
}

type ToolInvocation = {
    toolCallId: string
    toolName: string
}

type ChatMessage = Message & {
    experimental_attachments?: ChatAttachment[]
    toolInvocations?: ToolInvocation[]
}

interface ChatInterfaceProps {
    messages: ChatMessage[]
    input: string
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    handleSubmit: (event?: { preventDefault?: () => void }, chatRequestOptions?: ChatRequestOptions) => void
    isLoading: boolean
    className?: string
}

export function ChatInterface({ messages, input, handleInputChange, handleSubmit, isLoading, className }: ChatInterfaceProps) {
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    return (
        <div className={cn("flex h-[480px] flex-col overflow-hidden rounded-2xl border bg-white/80 shadow-sm backdrop-blur", className)}>
            <div className="border-b bg-white/90 p-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                        <Bot className="h-4 w-4" />
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-zinc-900">AI Assistant</div>
                        <div className="text-xs text-zinc-500">Ask me to edit items, owners, or totals.</div>
                    </div>
                </div>
            </div>

            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                <div className="space-y-4">
                    {messages.length === 0 && (
                        <div className="text-center text-zinc-400 mt-10">
                            <p className="text-sm font-medium text-zinc-600">Hi! Upload a bill to get started.</p>
                            <p className="text-xs text-zinc-500">Or ask me anything about the split.</p>
                        </div>
                    )}

                    {messages.map((m) => (
                        <div
                            key={m.id}
                            className={cn(
                                "flex gap-3 max-w-[85%]",
                                m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                            )}
                        >
                            <div
                                className={cn(
                                    "flex h-8 w-8 items-center justify-center rounded-full shrink-0",
                                    m.role === 'user' ? "bg-zinc-900 text-white" : "bg-sky-100 text-sky-700"
                                )}
                            >
                                {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            <div
                                className={cn(
                                    "rounded-2xl p-3 text-sm leading-relaxed",
                                    m.role === 'user'
                                        ? "bg-zinc-900 text-white rounded-tr-sm"
                                        : "bg-white/90 border shadow-sm rounded-tl-sm text-zinc-700"
                                )}
                            >
                                {m.experimental_attachments?.map((attachment, idx) => (
                                    <div key={idx} className="mb-2">
                                        <img
                                            src={attachment.url}
                                            alt="attachment"
                                            className="max-w-full rounded-md border"
                                            style={{ maxHeight: '200px' }}
                                        />
                                    </div>
                                ))}

                                {m.content}

                                {m.toolInvocations?.map((t) => (
                                    <div key={t.toolCallId} className="mt-2 border-t pt-1 text-xs text-zinc-400">
                                        Used tool: {t.toolName}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}

                    {isLoading && (
                        <div className="flex gap-2 items-center text-zinc-400 text-sm ml-2">
                            <Bot size={14} />
                            <span className="animate-pulse">Thinking...</span>
                        </div>
                    )}
                </div>
            </ScrollArea>

            <div className="border-t bg-white/90 p-3">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <Input
                        value={input}
                        onChange={handleInputChange}
                        placeholder="Ask to split or update items..."
                        className="flex-1 bg-white/90"
                    />
                    <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </div>
        </div>
    )
}
