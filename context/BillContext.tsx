"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'

export type BillItem = {
  id: string
  name: string
  price: number
  owners: string[] // e.g. ['n', 'n', 'p']
}

type BillContextType = {
  items: BillItem[]
  addItem: (item: Omit<BillItem, 'id'>) => void
  updateItem: (id: string, updates: Partial<BillItem>) => void
  deleteItem: (id: string) => void
  setItems: (items: BillItem[]) => void
  calculateTotals: () => Record<string, number>
}

const BillContext = createContext<BillContextType | undefined>(undefined)

export const USERS = [
  { id: 'napat', name: 'Napat', color: 'bg-blue-500' },
  { id: 'tae', name: 'Tae', color: 'bg-green-500' },
  { id: 'oil', name: 'Oil', color: 'bg-yellow-500' },
  { id: 'ply', name: 'Ply', color: 'bg-pink-500' },
]

export function BillProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BillItem[]>([])

  const addItem = (item: Omit<BillItem, 'id'>) => {
    const newItem = { ...item, id: Math.random().toString(36).substring(7) }
    setItems((prev) => [...prev, newItem])
  }

  const updateItem = (id: string, updates: Partial<BillItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    )
  }

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const calculateTotals = () => {
    const totals: Record<string, number> = Object.fromEntries(
      USERS.map((user) => [user.id, 0])
    )
    
    items.forEach((item) => {
      if (item.owners.length === 0) return // No owners, no split
      const splitPrice = item.price / item.owners.length
      item.owners.forEach((ownerId) => {
        if (totals[ownerId] !== undefined) {
          totals[ownerId] += splitPrice
        }
      })
    })
    
    return totals
  }

  return (
    <BillContext.Provider
      value={{ items, addItem, updateItem, deleteItem, setItems, calculateTotals }}
    >
      {children}
    </BillContext.Provider>
  )
}

export function useBill() {
  const context = useContext(BillContext)
  if (context === undefined) {
    throw new Error('useBill must be used within a BillProvider')
  }
  return context
}
