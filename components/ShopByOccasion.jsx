import Link from "next/link";
import { ArrowRight, Gem, Shirt, ShoppingBag, Sparkles } from "lucide-react";
import { categoryHref } from "@/components/ShopByCategory";

const occasions = [
  {
    title: "Festive looks",
    text: "Unstitched suits and festive collections for every celebration.",
    href: categoryHref("Festive Collection"),
    icon: Sparkles,
    classes: "from-rose-500 to-pink-600",
  },
  {
    title: "Everyday fashion",
    text: "Stitched essentials for women and men, ready to wear.",
    href: categoryHref("Women's Stitched"),
    icon: Shirt,
    classes: "from-violet-500 to-purple-700",
  },
  {
    title: "Beauty & care",
    text: "Cosmetics, skincare and perfumes from verified sellers.",
    href: categoryHref("Cosmetics"),
    icon: Gem,
    classes: "from-amber-500 to-orange-600",
  },
  {
    title: "Home refresh",
    text: "Bedding, decor and kitchenware to lift every room.",
    href: categoryHref("Home Essentials"),
    icon: ShoppingBag,
    classes: "from-emerald-500 to-teal-700",
  },
];

/** Icon/gradient tiles — replaces missing /ShopByOccasion/*.jpg images. */
export default function ShopByOccasion() {
  return (
    <section className="w-full py-8 sm:py-10" aria-labelledby="shop-by-occasion">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 id="shop-by-occasion" className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Shop by occasion
            </h2>
            <p className="mt-1 text-sm text-slate-500">Curated starting points for whatever you are planning.</p>
          </div>
          <Link href="/shop/search" className="shrink-0 text-sm font-semibold text-emerald-700 hover:underline">
            See all products
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {occasions.map(({ title, text, href, icon: Icon, classes }) => (
            <li key={title}>
              <Link
                href={href}
                className={`group relative block h-full overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${classes}`}
              >
                <Icon size={30} strokeWidth={1.6} aria-hidden="true" className="opacity-90" />
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-white/85">{text}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold">
                  Shop now
                  <ArrowRight size={15} aria-hidden="true" className="transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
