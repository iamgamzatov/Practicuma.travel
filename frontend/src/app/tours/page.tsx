import { ToursExplorer } from '@/components/tours/ToursExplorer';
import { getAllTours } from '@/lib/api';
import { parseTourSearchParams } from '@/lib/utils';

export default async function ToursPage({
  searchParams
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const initialFilters = parseTourSearchParams(searchParams);
  const tours = await getAllTours()
  return <ToursExplorer tours={tours} initialFilters={initialFilters} />;
}
