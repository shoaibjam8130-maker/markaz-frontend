import Link from "next/link";
import {
  Baby,
  BookOpen,
  Home as HomeIcon,
  Shirt,
  Sparkles,
  Store,
  Wrench,
} from "lucide-react";
import Banner from "@/components/Banner";
import ShopByCategory, { categoryHref } from "@/components/ShopByCategory";
import ShopByOccasion from "@/components/ShopByOccasion";
import FinditSnapit from "@/components/FinditSnapit";
import EditorsPick from "@/components/EditorsPick";
import ShopfromChina from "@/components/ShopfromChina";
import BuiltForPakistan from "@/components/BuiltForPakistan";
import ProductCollection from "./collections/ProductCollection";
import MarkazCommonQuestions from "./collections/MarkazCommonQuestions";

const quickLinks = [
  { name: "All products", icon: Store, href: "/shop/search" },
  { name: "Kids Clothing", icon: Baby, href: categoryHref("Kids Clothing") },
  { name: "Women's Stitched", icon: Shirt, href: categoryHref("Women's Stitched") },
  { name: "Cosmetics", icon: Sparkles, href: categoryHref("Cosmetics") },
  { name: "Men's Stitched", icon: Shirt, href: categoryHref("Men's Stitched") },
  { name: "Home Essentials", icon: HomeIcon, href: categoryHref("Home Essentials") },
  { name: "Electronics", icon: Wrench, href: categoryHref("Electronics") },
  { name: "Books & Stationery", icon: BookOpen, href: categoryHref("Books & Stationery") },
];

/**
 * Curated home page. Previously 14+ collection rails each fired its own
 * /products request and rendered its own error/empty block; now a short
 * set of rails shares one cached request and empty rails hide.
 */
export default function Home() {
  return (
    <main className="min-h-screen">
      <section className="border-b border-slate-200 bg-white" aria-label="Popular categories">
        <ul className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 scrollbar-hide sm:justify-center sm:px-6">
          {quickLinks.map(({ name, icon: Icon, href }) => (
            <li key={name} className="shrink-0">
              <Link
                href={href}
                className="flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
              >
                <Icon size={15} aria-hidden="true" />
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Banner />
      <ShopByCategory />
      <ShopByOccasion />
      <FinditSnapit />

      <ProductCollection
        groupName="Trending Products"
        title="Trending products"
        hideWhenEmpty
      />
      <ProductCollection
        groupName="Trending Unstitched suits"
        title="Trending unstitched suits"
        hideWhenEmpty
      />
      <EditorsPick />
      <ProductCollection
        groupName="Recent Products"
        title="Recent products"
        hideWhenEmpty
      />
      <ProductCollection
        groupName="Best Deals For You"
        title="Best deals for you"
        hideWhenEmpty
      />
      <ShopfromChina />
      <ProductCollection
        groupName="Editor's Picks"
        title="Editor's picks"
        hideWhenEmpty
      />
      <ProductCollection
        groupName="New Products Today"
        title="New products today"
        hideWhenEmpty
      />

      <BuiltForPakistan />
      <MarkazCommonQuestions />
    </main>
  );
}
