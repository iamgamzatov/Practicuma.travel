import { db } from '../prisma/db'
import type { Models } from '../prisma/contract'
type Tour = Models.public_Tour

interface RawTour {
    id: string;
    title: string;
    slug: string;
    category: 'burning' | 'weekend' | 'kyrgyzstan' | 'trekking' | 'cultural';
    description: string;
    shortDescription: string;
    price?: number | undefined;
    currency: 'KGS' | 'USD';
    duration: string;
    difficulty?: 'easy' | 'medium' | 'hard' | undefined;
    groupSize: { min: number; max: number };
    startDate: string;
    endDate?: string | undefined;
    location: string;
    coordinates: { lat: number; lng: number };
    images: string[];
    highlights: string[];
    includes: string[];
    excludes: string[];
    itinerary: RawItineraryDay[];
    guide: RawGuide;
    rating: number;
    reviewCount: number;
    isHot: boolean;
    tags: string[];
    organizerName?: string | undefined;
    organizerPhone?: string | undefined;
    organizerTelegram?: string | undefined;
}

interface RawItineraryDay {
    day: number;
    title: string;
    description: string;
    activities: string[];
}

interface RawGuide {
    id: string;
    name: string;
    photo: string;
    rating: number;
    certified: boolean;
    languages: string[];
    bio: string;
    toursCount: number;
}

function mapTourToDb(raw: RawTour) {
    return {
        externalId: raw.id,
        title: raw.title,
        slug: raw.slug,
        category: raw.category,
        description: raw.description,
        shortDescription: raw.shortDescription,
        currency: raw.currency?? 'KGS',
        duration: raw.duration,
        location: raw.location,
        startDate: raw.startDate,
        price: raw.price ?? null,
        endDate: raw.endDate ?? null,
        difficulty: raw.difficulty ?? null,
        organizerName: raw.organizerName ?? null,
        organizerPhone: raw.organizerPhone ?? null,
        organizerTelegram: raw.organizerTelegram ?? null,
        rating: raw.rating ?? 0,
        reviewCount: raw.reviewCount ?? 0,
        isHot: raw.isHot ?? false,
        groupMin: raw.groupSize?.min ?? 1,
        groupMax: raw.groupSize?.max ?? 10,
        lat: raw.coordinates?.lat ?? null,
        lng: raw.coordinates?.lng ?? null,
        images: JSON.stringify(raw.images ?? []),
        tags: JSON.stringify(raw.tags ?? []),
        includes: JSON.stringify(raw.includes ?? []),
        excludes: JSON.stringify(raw.excludes ?? []),
        highlights: JSON.stringify(raw.highlights ?? []),
        itinerary: JSON.stringify(raw.itinerary ?? []),
        guide: JSON.stringify(raw.guide ?? {})
    }
}
function safeParsing<T>(raw: string | null, fallback: T): T {
    if (!raw) return fallback
    try{
        return JSON.parse(raw)
    } catch {return fallback}
}



export function mapDbToTour(dbTour: Tour): RawTour {
    const parseGuide = safeParsing<Partial<RawGuide>>(dbTour.guide, {})
    return {
        id: dbTour.externalId ?? dbTour.id,
        title: dbTour.title,
        slug: dbTour.slug,
        category: dbTour.category as RawTour['category'],
        description: dbTour.description,
        shortDescription: dbTour.shortDescription,
        currency: (dbTour.currency || 'KGS') as RawTour ['currency'],
        duration: dbTour.duration?? '',
        location: dbTour.location,
        startDate: dbTour.startDate?? '',
        price: dbTour.price ?? undefined,
        endDate: dbTour.endDate ?? dbTour.startDate?? '',
        difficulty: (dbTour.difficulty || 'medium') as RawTour ['difficulty'],
        organizerName: dbTour.organizerName ?? undefined,
        organizerPhone: dbTour.organizerPhone ?? undefined,
        organizerTelegram: dbTour.organizerTelegram ?? undefined,
        rating: dbTour.rating ?? 0,
        reviewCount: dbTour.reviewCount ?? 0,
        isHot: dbTour.isHot ?? false,
        groupSize: {min: dbTour.groupMin?? 1, max: dbTour.groupMax?? 10},
        coordinates: {lat: dbTour.lat?? 0, lng: dbTour.lng?? 0},
        images: safeParsing(dbTour.images, []),
        tags: safeParsing(dbTour.tags, []),
        includes: safeParsing(dbTour.includes, []),
        excludes: safeParsing(dbTour.excludes, []),
        highlights: safeParsing(dbTour.highlights, []),
        itinerary: safeParsing(dbTour.itinerary, []),
        guide: {id: '',
                photo: '',
                rating: 0,
                certified: false,
                languages: [],
                bio: '',
                toursCount: 0,
                ...parseGuide, 
                name: parseGuide.name || dbTour.organizerName || '' }
    }
}




export async function syncTours(rawTours: RawTour[]) {
    if (!rawTours || rawTours.length === 0) return {created: 0, updated: 0}
    let create = 0
    let update = 0
    for (const rawTour of rawTours) {
        try {
            const tourData = mapTourToDb(rawTour)
            const tour = await db.orm.public.Tour.whereUnique( {externalId: rawTour.id} ).first()
            if (tour) {
                 
                await db.orm.public.Tour.whereUnique( {id: tour.id} ).update(tourData)
                update += 1
            }
            else {
                
                await db.orm.public.Tour.create(tourData)
                create += 1
            }
        } catch (error) {
            console.error ('Ошибка в создании туров, проверке их в базе данных', rawTour.id, error)
        }

    }
    return {created: create, updated: update}
    
}

export async function getAllTours(): Promise<RawTour[]> {
    return (await db.orm.public.Tour.all()).map(mapDbToTour)
}

export async function getTourBySlug(slug: string): Promise<RawTour | null> {
    const tour = await db.orm.public.Tour.whereUnique( {slug} ).first()
    if (!tour) return null
    return mapDbToTour(tour)

    
}