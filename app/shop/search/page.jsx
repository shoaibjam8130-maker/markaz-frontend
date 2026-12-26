import { Suspense } from "react";
import SearchClient from "./SearchClient";

export const metadata = { title: "Search products" };

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="skeleton h-9 w-64 rounded-lg" />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className="skeleton aspect-[3/4] rounded-2xl" />
            ))}
          </div>
        </main>
      }
    >
      <SearchClient />
    </Suspense>
  );
}
