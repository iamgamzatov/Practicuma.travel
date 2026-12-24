'use client'
import { useSearchParams } from "next/navigation"
import { ToursExplorer } from "@/components/tours/ToursExplorer"
import { parseTourSearchParams } from "@/lib/utils"
import type  { Tour } from '@/lib/types'

export default function ToursClient( { tours }: { tours: Tour[] } )  {
    const searchParams = useSearchParams() 
    const rawParams = Object.fromEntries(searchParams.entries())
    const initialFilters = parseTourSearchParams(rawParams)
    return <ToursExplorer tours={tours} initialFilters={initialFilters} />

}
