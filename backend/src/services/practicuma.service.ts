

import { db } from '../prisma/db'



interface PracticumaTour {
    external_id: number,
    title: string,
    description: string,
    short_description: string,
    price: number | null,
    currency: string | null,
    start_date: string | null,
    end_date: string | null,
    country_region: string,
    format: string,
    tags: string[],
    images: string[],
    organizer: { phone: string; name: string; telegram: string | null; whatsapp: string | null; avatar: string }
    duration: string
}

function htmlToText(html?: string | null) {
    if (!html) return ''
    const text = html.replace(/<\/(div|p|li)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').replace(/\n{3,}/g, '\n\n').trim()
    return text
}

type TourCategory = 'burning' | 'weekend' | 'kyrgyzstan' | 'trekking' | 'cultural'
function resolveTourCategory(tags: string[] | null | undefined, title: string): TourCategory {
    let safeTags: string[] = []
    if (Array.isArray(tags)) safeTags = tags
    const data = [...safeTags, title].map((item) => item.toLowerCase())
    if (data.some((item) => item.includes('горящ') || item.includes('акци'))) return 'burning'
    if (data.some((item) => item.includes('выходн'))) return 'weekend'
    if (data.some((item) => item.includes('трек') || item.includes('поход') || item.includes('активн') || item.includes('спорт'))) return 'trekking'
    if (data.some((item) => item.includes('культур') || item.includes('экскурс'))) return 'cultural'
    return 'kyrgyzstan'
}

function calculateDuration(title: string, startDate: string | null, endDate: string | null): string {
    let days = 1
    const res = title.match(/(\d+)\s*(дн|ден)/i)
    if (res && Number(res[1]) > 0) days = Number(res[1])

    else {

        if (startDate && endDate) {
            const startMs = Date.parse(startDate)
            const endMs = Date.parse(endDate)
            if (!Number.isNaN(startMs) && !Number.isNaN(endMs)) {
                const data = Math.floor(((endMs - startMs) / 86_400_000) + 1)
                days = Math.max(1, data)
            }
        }
    }
    const mod100 = days % 100
    const mod10 = days % 10
    if (mod100 >= 11 && mod100 <= 14) return String(days) + ' дней'
    if (mod10 === 1) return String(days) + ' день'
    if (mod10 >= 2 && mod10 <= 4) return String(days) + ' дня'

    return String(days) + ' дней'

}


export function mapPracticumaTourToDb(raw: PracticumaTour) {
    return {
        externalId: String(raw.external_id),
        slug: `practicuma-${raw.external_id}`,
        category: resolveTourCategory(raw.tags, raw.title),
        title: raw.title || 'Тур без названия',
        description: htmlToText(raw.description),
        shortDescription: htmlToText(raw.short_description),
        price: raw.price ?? null,
        currency: raw.currency ?? 'KGS',
        startDate: raw.start_date,
        endDate: raw.end_date,
        location: raw.country_region,
        tags: JSON.stringify(raw.tags ?? []),
        images: JSON.stringify(raw.images ?? []),
        organizerName: raw.organizer?.name || null,
        organizerPhone: raw.organizer?.phone || null,
        organizerTelegram: raw.organizer?.telegram ?? null,
        duration: calculateDuration(raw.title, raw.start_date, raw.end_date)
    }

}
let isSyncing = false
export async function syncPracticumaTours() {
    if (isSyncing) return { skipped: true, created: 0, updated: 0, deleted: 0 }
    isSyncing = true
    try {
        let created = 0
        let updated = 0
        const key = (process.env.PRACTICUMA_API_KEY)?.trim()
        if (!key) throw new Error('Нужно ввести ключ в заголовок, посмотри в .env')
        const res = await fetch('https://www.practicuma.online/api/v1/tours', {
            headers: { 'X-Api-Key': key, 'Accept': 'application/json' }
        })
        if (!res.ok) {
            const label = res.headers.get('content-type')
            console.error(label, (await res.text()).slice(0, 300))
            
            
            
            throw new Error(`Внешний сервер вернул статус ${res.status}`)
        }
        const text = await res.text()
        let parse: unknown
        try {
            parse = JSON.parse(text)
        } catch { throw new Error('Сервер Practicuma вернул HTML вместо JSON') }
        if (!Array.isArray(parse)) throw new Error('JSON корректный, но ожидался массив данных')
        if (parse.length === 0) throw new Error('Массив данных пустой, чтоб база не удалила все туры, это предохранитель')

        for (const item of parse) {
            const dataTour = mapPracticumaTourToDb(item)
            const tour = await db.orm.public.Tour.whereUnique({ externalId: String(item.external_id) }).first()
            if (tour) {
                await db.orm.public.Tour.whereUnique({ id: tour.id }).update(dataTour)
                updated += 1
            }
            else {
                await db.orm.public.Tour.create(dataTour)
                created += 1
            }

        }
        const activeExternalIds = new Set(parse.map((item) => String(item.external_id)))

        const outdatedExternalIds = (await db.orm.public.Tour.where((item) => item.externalId.isNotNull()).all()).filter((item) => item.externalId && !activeExternalIds.has(item.externalId)).map((item) => item.externalId)

        if (outdatedExternalIds.length === 0) return { skipped: false, created, updated, deleted: 0 }

        const deleted = await db.orm.public.Tour.where((item) => item.externalId.in(outdatedExternalIds)).deleteAndCount()



        return { skipped: false, created, updated, deleted }
    } finally { isSyncing = false }
}