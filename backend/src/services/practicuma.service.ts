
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
    organizer: {phone: string; name: string; telegram: string | null; whatsapp: string | null; avatar: string}
}

function htmlToText(html?: string | null) {
    if (!html) return ''
    const text = html.replace(/<\/(div|p|li)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/gi, ' ').replace(/\n{3,}/g, '\n\n').trim()
    return text
}









export function mapPracticumaTourToDb(raw: PracticumaTour) {
    return {
    externalId: String(raw.external_id),
    slug: `practicuma-${raw.external_id}`,
    category: 'kyrgyzstan',
    title: raw.title || 'Тур без названия',
    description: htmlToText(raw.description),
    shortDescription: htmlToText(raw.short_description),
    price: raw.price ?? null,
    currency: raw.currency?? 'KGS',
    startDate: raw.start_date,
    endDate: raw.end_date,
    location: raw.country_region,
    tags: JSON.stringify(raw.tags ?? []),
    images: JSON.stringify(raw.images ?? []),
    organizerName: raw.organizer?.name || null,
    organizerPhone: raw.organizer?.phone || null,
    organizerTelegram: raw.organizer?.telegram ?? null
}

}
let isSyncing = false
export async function syncPracticumaTours() {
    if (isSyncing) return {skipped: true, created: 0, updated: 0, deleted: 0}
    isSyncing = true
    try {
        let created = 0
        let updated = 0
        const key = process.env.PRACTICUMA_API_KEY
        if (!key) throw new Error('Нужно ввести ключ в заголовок, посмотри в .env')
        const res = await fetch('https://www.practicuma.online/api/v1/tours', {
            headers: { 'X-Api-Key': key, 'Accept': 'application/json'}
        })
        if (!res.ok) throw new Error(`Внешний сервер вернул статус ${res.status}`)
        const text = await res.text()
        let parse: unknown
        try {
            parse = JSON.parse(text)
        } catch { throw new Error('Сервер Practicuma вернул HTML вместо JSON') }
        if (!Array.isArray(parse)) throw new Error('JSON корректный, но ожидался массив данных')
        if (parse.length === 0) throw new Error('Массив данных пустой, чтоб база не удалила все туры, это предохранитель')
        
        for (const item of parse) {
            const dataTour = mapPracticumaTourToDb(item)
            const tour = await db.orm.Tour.whereUnique( {externalId: String(item.external_id)} ).first()
            if (tour) {
                await db.orm.Tour.whereUnique( {id: tour.id} ).update(dataTour)
                updated += 1
            }
            else {
                await db.orm.Tour.create(dataTour)
                created += 1
            }   
            
        }
        const activeExternalIds = new Set( parse.map((item) => String(item.external_id)) )

        const outdatedExternalIds = (await db.orm.Tour.where( (item) => item.externalId.isNotNull() ).all()).filter( (item) => item.externalId && !activeExternalIds.has(item.externalId) ).map( (item) => item.externalId)

        if (outdatedExternalIds.length === 0) return {skipped: false, created, updated, deleted: 0}

        const deleted = await db.orm.Tour.where((item) => item.externalId.in(outdatedExternalIds)).deleteAndCount()



        return {skipped: false, created, updated, deleted}
    } finally { isSyncing = false }
}