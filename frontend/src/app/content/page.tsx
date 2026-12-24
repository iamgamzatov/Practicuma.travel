import { Suspense } from "react";
import { ContentClient } from "./ContentClient";

export default function ContentPage() {
  return (
    <Suspense fallback={<span>Wait...</span>} >
      <ContentClient />
    </Suspense>
  )

}
