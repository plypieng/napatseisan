"use client"

import React, { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
        <Card className="w-full">
            <CardContent className="p-6 space-y-4">
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-200 rounded-lg h-48 bg-zinc-50 relative overflow-hidden">
                    {preview ? (
                        <img src={preview} alt="Bill preview" className="h-full w-full object-contain" />
                    ) : (
                        <div className="text-center text-zinc-500">
                            <Camera className="mx-auto h-8 w-8 mb-2 opacity-50" />
                            <p className="text-sm">Tap to take a photo or upload</p>
                        </div>
                    )}
                    <Input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="absolute inset-0 opacity-0 cursor-pointer h-full"
                        onChange={handleFileChange}
                        ref={fileInputRef}
                    />
                </div>

                <Button
                    className="w-full"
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
            </CardContent>
        </Card>
    )
}
