import type { Tour } from './types'

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'
export async function getAllTours() {
    const res = await fetch(`${API_BASE}/api/tours`, {cache: 'no-store'})
    if (!res.ok) throw new Error(`Ошибка сети: ${res.status}`)
    const tours: Tour[] = await res.json()
    return tours
}
export async function getTourBySlug(slug: string): Promise<Tour | null> {
    const res = await fetch(`${API_BASE}/api/tours/${encodeURIComponent(slug)}`, {cache: 'no-store'})
    if (res.status === 404) return null
    if (!res.ok) throw new Error(`Ошибка сети: ${res.status}`)
    const tour: Tour = await res.json()
    return tour

}

