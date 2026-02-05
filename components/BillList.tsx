"use client"

import React, { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { USERS, useBill, BillItem } from '@/context/BillContext'
import { Minus, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BillList() {
    const { items, addItem, updateItem, deleteItem } = useBill()
    const [draftName, setDraftName] = useState('')
    const [draftPrice, setDraftPrice] = useState('')

    const changeOwnerShares = (itemId: string, ownerId: string, delta: number, currentOwners: string[]) => {
        if (delta === 0) return

        if (delta > 0) {
            updateItem(itemId, { owners: [...currentOwners, ownerId] })
            return
        }

        const index = currentOwners.lastIndexOf(ownerId)
        if (index === -1) return

        const nextOwners = [...currentOwners]
        nextOwners.splice(index, 1)
        updateItem(itemId, { owners: nextOwners })
    }

    const handleAddItem = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const name = draftName.trim()
        if (!name) return

        const priceValue = Number.parseFloat(draftPrice)
        const price = Number.isFinite(priceValue) ? priceValue : 0

        addItem({ name, price, owners: [] })
        setDraftName('')
        setDraftPrice('')
    }

    return (
        <div className="space-y-3">
            <form onSubmit={handleAddItem} className="flex flex-wrap gap-2 rounded-md border bg-white p-3">
                <Input
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Item name"
                    className="h-9 flex-1 min-w-[160px]"
                />
                <Input
                    type="number"
                    inputMode="decimal"
                    value={draftPrice}
                    onChange={(e) => setDraftPrice(e.target.value)}
                    placeholder="Price"
                    className="h-9 w-[110px]"
                />
                <Button type="submit" className="h-9">
                    Add item
                </Button>
            </form>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[150px]">Item</TableHead>
                            <TableHead className="w-[80px]">Price</TableHead>
                            <TableHead>Owners (shares)</TableHead>
                            <TableHead className="w-[40px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell>
                                    <Input
                                        value={item.name}
                                        onChange={(e) => updateItem(item.id, { name: e.target.value })}
                                        className="h-8"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Input
                                        type="number"
                                        value={item.price}
                                        onChange={(e) => updateItem(item.id, { price: parseFloat(e.target.value) || 0 })}
                                        className="h-8"
                                    />
                                </TableCell>
                                <TableCell>
                                    <div className="grid grid-cols-2 gap-2">
                                        {USERS.map((user) => {
                                            const count = item.owners.filter((ownerId) => ownerId === user.id).length
                                            return (
                                                <div
                                                    key={user.id}
                                                    className="flex items-center justify-between rounded-md border bg-white px-2 py-1"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <span className={cn("h-2.5 w-2.5 rounded-full", user.color)} />
                                                        <span className="text-xs font-medium text-zinc-700">{user.name}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-6 w-6"
                                                            onClick={() => changeOwnerShares(item.id, user.id, -1, item.owners)}
                                                            disabled={count === 0}
                                                            aria-label={`Decrease ${user.name} share`}
                                                        >
                                                            <Minus className="h-3.5 w-3.5" />
                                                        </Button>
                                                        <span className="w-4 text-center text-xs tabular-nums">{count}</span>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-6 w-6"
                                                            onClick={() => changeOwnerShares(item.id, user.id, 1, item.owners)}
                                                            aria-label={`Increase ${user.name} share`}
                                                        >
                                                            <Plus className="h-3.5 w-3.5" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => deleteItem(item.id)}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {items.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center text-zinc-400 py-8">
                                    No items yet. Upload a bill or add manually.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
