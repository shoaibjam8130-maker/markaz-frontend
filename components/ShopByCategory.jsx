import Link from "next/link";
import {
  Baby,
  BedDouble,
  BookOpen,
  Footprints,
  Gem,
  Handbag,
  Home,
  Lamp,
  Shirt,
  ShoppingBag,
  Sparkles,
  SprayCan,
  Store,
  Glasses,
  UtensilsCrossed,
  Watch,
} from "lucide-react";

export const CATEGORIES = [
  { name: "Cosmetics", icon: Sparkles, tint: "bg-rose-50 text-rose-600" },
  { name: "Women's Unstitched", icon: Shirt, tint: "bg-fuchsia-50 text-fuchsia-600" },
  { name: "Women's Stitched", icon: Shirt, tint: "bg-purple-50 text-purple-600" },
  { name: "Men's Unstitched", icon: Shirt, tint: "bg-sky-50 text-sky-600" },
  { name: "Men's Stitched", icon: Shirt, tint: "bg-blue-50 text-blue-600" },
  { name: "Kids Clothing", icon: Baby, tint: "bg-amber-50 text-amber-600" },
  { name: "Women's Handbags", icon: Handbag, tint: "bg-pink-50 text-pink-600" },
  { name: "Jewellery", icon: Gem, tint: "bg-yellow-50 text-yellow-600" },
  { name: "Kitchenware", icon: UtensilsCrossed, tint: "bg-orange-50 text-orange-600" },
  { name: "Fashion Accessories", icon: Glasses, tint: "bg-teal-50 text-teal-600" },
  { name: "Home Essentials", icon: Home, tint: "bg-emerald-50 text-emerald-600" },
  { name: "Bedding", icon: BedDouble, tint: "bg-indigo-50 text-indigo-600" },
  { name: "Shoes", icon: Footprints, tint: "bg-lime-50 text-lime-700" },
  { name: "Home Decor", icon: Lamp, tint: "bg-cyan-50 text-cyan-600" },
  { name: "Perfumes", icon: SprayCan, tint: "bg-violet-50 text-violet-600" },
  { name: "Books & Stationery", icon: BookOpen, tint: "bg-stone-100 text-stone-600" },
  { name: "Bags", icon: ShoppingBag, tint: "bg-red-50 text-red-600" },
  { name: "Fitness", icon: Watch, tint: "bg-green-50 text-green-600" },
  { name: "Brands", icon: Store, tint: "bg-slate-100 text-slate-600" },
  { name: "Festive Collection", icon: Sparkles, tint: "bg-amber-50 text-amber-700" },
];

export const categoryHref = (name) =>
  `/shop/home-page/${encodeURIComponent(name)}`;

export default function ShopByCategory() {
  return (
    <section className="w-full bg-white py-8 sm:py-10" aria-labelledby="shop-by-category">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 id="shop-by-category" className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Shop by category
            </h2>
            <p className="mt-1 text-sm text-slate-500">Everything you need, from trusted local sellers.</p>
          </div>
          <Link href="/category" className="shrink-0 text-sm font-semibold text-emerald-700 hover:underline">
            View all
          </Link>
        </div>
        <ul className="grid grid-cols-4 gap-x-2 gap-y-6 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10">
          {CATEGORIES.map(({ name, icon: Icon, tint }) => (
            <li key={name}>
              <Link href={categoryHref(name)} className="group flex flex-col items-center text-center">
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md sm:h-16 sm:w-16 ${tint}`}
                >
                  <Icon size={26} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="mt-2 line-clamp-2 max-w-24 text-xs font-medium leading-4 text-slate-700 group-hover:text-emerald-700">
                  {name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
