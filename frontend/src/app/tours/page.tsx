
  import { getAllTours } from '@/lib/api';
  import { Suspense } from 'react';
  import  ToursClient  from './ToursClient'

  export default async function ToursPage(){
    const tours = await getAllTours()
    return (
      <Suspense fallback = {<span>Wait...</span>}> 
        <ToursClient tours={tours}/> 
      </Suspense>
    )

  }
