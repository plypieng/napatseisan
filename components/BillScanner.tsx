"use client"

import React, { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Loader2, Camera, Upload } from 'lucide-react'

interface BillScannerProps {
    onScan: (file: File) => Promise<void>
    isScanning: boolean
}

export function BillScanner({ onScan, isScanning }: BillScannerProps) {
    const [preview, setPreview] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            const url = URL.createObjectURL(file)
            setPreview(url)
        }
    }

    const handleScanClick = async () => {
        if (fileInputRef.current?.files?.[0]) {
            await onScan(fileInputRef.current.files[0])
        }
    }

    return (
        <Card className="w-full overflow-hidden border-white/70 bg-white/80 shadow-sm backdrop-blur">
            <CardContent className="p-4 sm:p-6 space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-zinc-900">Receipt scan</p>
                        <p className="text-xs text-zinc-500">Snap a photo or upload a receipt. We will extract items and prices.</p>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        Ready for OCR
                    </div>
                </div>

                <div className="group relative flex h-52 flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-200/80 bg-gradient-to-br from-white via-white to-zinc-50 text-zinc-500 shadow-inner">
                    {preview ? (
                        <img src={preview} alt="Bill preview" className="h-full w-full object-contain p-3" />
                    ) : (
                        <div className="text-center text-zinc-500">
                            <Camera className="mx-auto h-8 w-8 mb-2 opacity-50" />
                            <p className="text-sm font-medium text-zinc-700">Tap to take a photo or upload</p>
                            <p className="text-xs text-zinc-500 mt-1">Best results with a flat, well-lit image.</p>
                        </div>
                    )}
                    <Input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        aria-label="Upload receipt image"
                        className="absolute inset-0 h-full cursor-pointer opacity-0"
                        onChange={handleFileChange}
                        ref={fileInputRef}
                    />
                    <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-transparent transition group-hover:ring-zinc-200/80" />
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-zinc-500">Images are sent only when you click Analyze.</p>
                    <Button
                        className="h-11 w-full sm:w-auto"
                        disabled={!preview || isScanning}
                        onClick={handleScanClick}
                    >
                        {isScanning ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Scanning...
                            </>
                        ) : (
                            <>
                                <Upload className="mr-2 h-4 w-4" />
                                Analyze Bill
                            </>
                        )}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
