import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductCollection from "@/app/collections/ProductCollection";

export default async function CategoryPage({ params }) {
  const { category } = await params;
  let categoryName = category;
  try {
    categoryName = decodeURIComponent(category);
  } catch {
    categoryName = category;
  }

  return (
    <main className="min-h-[60vh]">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <Link
          href="/category"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-emerald-700"
        >
          <ArrowLeft size={15} aria-hidden="true" /> All categories
        </Link>
      </div>
      <ProductCollection
        categoryName={categoryName}
        filterBy="category"
        title={categoryName}
        layout="grid"
      />
    </main>
  );
}
