import { notFound } from 'next/navigation';
import { getTourBySlug, getAllTours } from '@/lib/api'
import { TourDetail } from '@/components/tours/TourDetail';

export async function generateStaticParams() {
  const tours = await getAllTours()
  return tours.map((item) => ({slug: item.slug}))
  
}


export default async function TourDetailPage({ params }: { params: { slug: string } }) {
  const tour = await getTourBySlug(params.slug);

  if (!tour) {
    notFound();
  }

  return <TourDetail tour={tour} />;
}
