import { Skeleton } from '@freshlyhub/ui-web';

/** Server-safe placeholder shown while a listing that reads the URL is prepared. Shaped like the listing. */
export function ListingFallback() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 md:py-8 lg:px-10" aria-busy="true" aria-label="Loading products">
      <Skeleton className="h-4 w-48" />
      <Skeleton className="mt-3 h-9 w-64" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="hidden flex-col gap-3 lg:flex">
          <Skeleton className="h-40 rounded-md" />
          <Skeleton className="h-56 rounded-md" />
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="aspect-square w-full rounded-md" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-2/5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
