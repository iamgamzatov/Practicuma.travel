import { notFound } from 'next/navigation';
import { getTourBySlug } from '@/lib/api'
import { TourDetail } from '@/components/tours/TourDetail';




export default async function TourDetailPage({ params }: { params: { slug: string } }) {
  const tour = await getTourBySlug(params.slug);

  if (!tour) {
    notFound();
  }

  return <TourDetail tour={tour} />;
}
