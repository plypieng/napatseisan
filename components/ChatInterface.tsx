"use client"

import React, { useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, Bot, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Message } from 'ai'
import { ChatRequestOptions } from 'ai'

interface ChatInterfaceProps {
    messages: Message[]
    input: string
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    handleSubmit: (event?: { preventDefault?: () => void }, chatRequestOptions?: ChatRequestOptions) => void
    isLoading: boolean
}

export function ChatInterface({ messages, input, handleInputChange, handleSubmit, isLoading }: ChatInterfaceProps) {
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    return (
        <div className="flex flex-col h-[500px] border rounded-lg bg-zinc-50 overflow-hidden">
            <div className="bg-white p-3 border-b flex items-center gap-2 shadow-sm">
                <Bot className="h-5 w-5 text-indigo-500" />
                <span className="font-semibold text-zinc-800">Seisan Agent</span>
            </div>

            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
                <div className="space-y-4">
                    {messages.length === 0 && (
                        <div className="text-center text-zinc-400 mt-10">
                            <p>Hi! Upload a bill to get started.</p>
                            <p className="text-sm">Or ask me anything about the split.</p>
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
                                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                    m.role === 'user' ? "bg-zinc-800 text-white" : "bg-indigo-100 text-indigo-600"
                                )}
                            >
                                {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                            </div>
                            <div
                                className={cn(
                                    "p-3 rounded-2xl text-sm",
                                    m.role === 'user'
                                        ? "bg-zinc-800 text-white rounded-tr-sm"
                                        : "bg-white border shadow-sm rounded-tl-sm text-zinc-700"
                                )}
                            >
                                {/* Display image attachments if any */}
                                {m.experimental_attachments?.map((attachment: any, idx: number) => (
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

                                {/* Debug: check tool calls */}
                                {m.toolInvocations?.map((t: any) => (
                                    <div key={t.toolCallId} className="text-xs text-zinc-400 mt-1 border-t pt-1">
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

            <div className="p-3 bg-white border-t">
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <Input
                        value={input}
                        onChange={handleInputChange}
                        placeholder="Type a message..."
                        className="flex-1"
                    />
                    <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </div>
        </div>
    )
}
