import { openai } from '@ai-sdk/openai';
import { streamText, tool } from 'ai';
import { z } from 'zod';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
    const { messages } = await req.json();

    const result = streamText({
        // @ts-ignore
        model: openai('gpt-4o'),
        messages,
        system: `You are a helpful assistant for splitting Japanese supermarket bills. 
    Your goal is to help users digitize their receipt and assign owners to each item.
    
    Users available:
    - Napat
    - Tae
    - Oil
    - Ply

    Ownership shares:
    - Use the owners array with full names.
    - Duplicate a name to represent multiple shares.
      Example: ["Napat", "Napat", "Ply"] means Napat pays 2 shares, Ply pays 1.
    
    When the user uploads an image, analyze it visually to extract items and prices.
    Then immediately call 'setItems' with the extracted data.
    
    If the user asks to change something, call 'updateItem' or 'deleteItem'.
    
    Be friendly and helpful. If the OCR is unsure, ask for clarification.
    Always use the tools to update the state.
    `,
        tools: {
            setItems: tool({
                description: 'Set the list of items from a fresh receipt scan',
                parameters: z.object({
                    items: z.array(z.object({
                        name: z.string(),
                        price: z.number(),
                        owners: z.array(z.string()).default([]),
                    })),
                }),
                // @ts-ignore
                execute: async ({ items }: { items: any[] }) => {
                    return {
                        items,
                        info: "Client should update state now"
                    };
                },
            }),
            updateItem: tool({
                description: 'Update a specific item by name or fuzzy match',
                parameters: z.object({
                    originalName: z.string().describe('The name of the item to find'),
                    updates: z.object({
                        name: z.string().optional(),
                        price: z.number().optional(),
                        owners: z.array(z.string()).optional(),
                    }),
                }),
                // @ts-ignore
                execute: async ({ originalName, updates }: { originalName: string, updates: any }) => {
                    return { originalName, updates, action: 'update' };
                },
            }),
            deleteItem: tool({
                description: 'Delete an item by name',
                parameters: z.object({
                    name: z.string(),
                }),
                // @ts-ignore
                execute: async ({ name }: { name: string }) => {
                    return { name, action: 'delete' };
                },
            }),
        },
    });

    // @ts-expect-error - Handling version mismatch for stream response
    return result.toDataStreamResponse ? result.toDataStreamResponse() : (result as any).toTextStreamResponse();
}
