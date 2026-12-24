'use client'
import { useSearchParams } from "next/navigation"
import { ContentGrid } from "@/components/content/ContentGrid"
import { contentItems } from "@/lib/data"

export function ContentClient() {
    const searchParams = useSearchParams()
    const rawType = searchParams.get('type')
    const allowedTypes = ['video', 'blog', 'ai-route'] as const

    const initialType = allowedTypes.find((item) => item === rawType) ?? 'all'
    return (
        <ContentGrid items={contentItems} initialType={initialType} />
    )
}   