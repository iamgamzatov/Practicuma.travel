import { db } from '../prisma/db'
import type { Models } from '../prisma/contract'
type Tour = Models.Tour

interface RawTour {
    id: string;
    title: string;
    slug: string;
    category: 'burning' | 'weekend' | 'kyrgyzstan' | 'trekking' | 'cultural';
    description: string;
    shortDescription: string;
    price?: number;
    currency: 'KGS' | 'USD';
    duration: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    groupSize: { min: number; max: number };
    startDate: string;
    endDate?: string;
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
    organizerName?: string;
    organizerPhone?: string;
    organizerTelegram?: string;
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
function safeParsing(raw: string | null): string[] {
    if (!raw) return []
    try{
        return JSON.parse(raw)
    } catch {return []}
}



function mapDbToTour(dbTour: Tour) {
    return {
        externalId: dbTour.id,
        title: dbTour.title,
        slug: dbTour.slug,
        category: dbTour.category,
        description: dbTour.description,
        shortDescription: dbTour.shortDescription,
        currency: dbTour.currency?? 'KGS',
        duration: dbTour.duration,
        location: dbTour.location,
        startDate: dbTour.startDate,
        price: dbTour.price ?? null,
        endDate: dbTour.endDate ?? null,
        difficulty: dbTour.difficulty ?? null,
        organizerName: dbTour.organizerName ?? null,
        organizerPhone: dbTour.organizerPhone ?? null,
        organizerTelegram: dbTour.organizerTelegram ?? null,
        rating: dbTour.rating ?? 0,
        reviewCount: dbTour.reviewCount ?? 0,
        isHot: dbTour.isHot ?? false,
        groupMin: dbTour.groupSize?.min ?? 1,
        groupMax: dbTour.groupSize?.max ?? 10,
        lat: dbTour.coordinates?.lat ?? null,
        lng: dbTour.coordinates?.lng ?? null,
        images: JSON.parse(dbTour.images),
        tags: JSON.parse(dbTour.tags),
        includes: JSON.parse(dbTour.includes),
        excludes: JSON.parse(dbTour.excludes),
        highlights: JSON.parse(dbTour.highlights),
        itinerary: JSON.parse(dbTour.itinerary),
        guide: JSON.parse(dbTour.guide)
    }
}




export async function syncTours(rawTours: RawTour[]) {
    if (!rawTours || rawTours.length === 0) return {created: 0, updated: 0}
    let create = 0
    let update = 0
    for (const rawTour of rawTours) {
        try {
            const tourData = mapTourToDb(rawTour)
            const tour = await db.orm.Tour.whereUnique( {externalId: rawTour.id} ).first()
            if (tour) {
                 
                await db.orm.Tour.whereUnique( {id: tour.id} ).update(tourData)
                update += 1
            }
            else {
                
                await db.orm.Tour.create(tourData)
                create += 1
            }
        } catch (error) {
            console.error ('Ошибка в создании туров, проверке их в базе данных', rawTour.id, error)
        }

    }
    return {created: create, updated: update}
    
}