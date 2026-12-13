import type { Tour } from './types'

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'
export async function getAllTours() {
    const res = await fetch(`${API_BASE}/api/tours`, {cache: 'no-store'})
    if (!res.ok) throw new Error(`Ошибка сети: ${res.status}`)
    const tours: Tour[] = await res.json()
    return tours
}

