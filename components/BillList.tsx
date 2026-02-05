"use client"

import React, { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { USERS, useBill } from '@/context/BillContext'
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
        <div className="space-y-4">
            <form onSubmit={handleAddItem} className="grid gap-3 rounded-xl border bg-white/80 p-4 shadow-sm">
                <div className="grid gap-3 sm:grid-cols-[1.6fr_0.6fr_auto] sm:items-end">
                    <div className="space-y-1">
                        <Label className="text-xs font-medium text-zinc-500">Item</Label>
                        <Input
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            placeholder="Item name"
                            className="h-10 bg-white/90"
                        />
                    </div>
                    <div className="space-y-1">
                        <Label className="text-xs font-medium text-zinc-500">Price</Label>
                        <Input
                            type="number"
                            inputMode="decimal"
                            value={draftPrice}
                            onChange={(e) => setDraftPrice(e.target.value)}
                            placeholder="0.00"
                            className="h-10 bg-white/90"
                        />
                    </div>
                    <Button type="submit" className="h-10 w-full sm:w-auto">
                        Add item
                    </Button>
                </div>
                <p className="text-xs text-zinc-500">
                    Tip: use the plus and minus buttons to assign shares for each person.
                </p>
            </form>

            <div className="rounded-xl border bg-white/80 shadow-sm">
                <Table className="min-w-[680px]">
                    <TableHeader className="bg-white/60">
                        <TableRow className="hover:bg-white/60">
                            <TableHead className="w-[200px]">Item</TableHead>
                            <TableHead className="w-[100px]">Price</TableHead>
                            <TableHead>Owners (shares)</TableHead>
                            <TableHead className="w-[48px] text-right"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.map((item) => (
                            <TableRow key={item.id} className="hover:bg-white/70">
                                <TableCell className="align-top">
                                    <Input
                                        value={item.name}
                                        onChange={(e) => updateItem(item.id, { name: e.target.value })}
                                        className="h-9 bg-white/90"
                                    />
                                </TableCell>
                                <TableCell className="align-top">
                                    <Input
                                        type="number"
                                        value={item.price}
                                        onChange={(e) => updateItem(item.id, { price: parseFloat(e.target.value) || 0 })}
                                        className="h-9 bg-white/90"
                                    />
                                </TableCell>
                                <TableCell className="align-top">
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        {USERS.map((user) => {
                                            const count = item.owners.filter((ownerId) => ownerId === user.id).length
                                            return (
                                                <div
                                                    key={user.id}
                                                    className="flex items-center justify-between rounded-lg border bg-white/90 px-2.5 py-1.5"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <span className={cn("h-2.5 w-2.5 rounded-full", user.color)} />
                                                        <span className="text-xs font-medium text-zinc-700">{user.name}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-xs"
                                                            onClick={() => changeOwnerShares(item.id, user.id, -1, item.owners)}
                                                            disabled={count === 0}
                                                            aria-label={`Decrease ${user.name} share`}
                                                        >
                                                            <Minus className="h-3.5 w-3.5" />
                                                        </Button>
                                                        <span className="w-5 text-center text-xs font-semibold tabular-nums text-zinc-700">
                                                            {count}
                                                        </span>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-xs"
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
                                <TableCell className="align-top text-right">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-zinc-400 hover:text-red-500"
                                        onClick={() => deleteItem(item.id)}
                                        aria-label={`Delete ${item.name}`}
                                    >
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
