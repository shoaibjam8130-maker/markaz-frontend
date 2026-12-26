import { notFound } from "next/navigation";
import MarkazCommonQuestions from "../collections/MarkazCommonQuestions";
import MarkazFeaturedSale from "../collections/MarkazFeaturedSale";
import ProductCollection from "../collections/ProductCollection";

const collections = {
  bestdealsforyou: ["Best Deals For You", "Best Deals For You"],
  bestsellingbooks: ["BestsellingBooks", "BestsellingBooks"],
  continuebrowsing: ["Continue browsing", "Continue browsing"],
  editorspicks: ["Editor's Picks", "Editor's Picks"],
  fastmoversforyou: ["Fast Movers For You", "Fast Movers For You"],
  latestonboardedbrands: ["Latest Onboarded Brands", "Latest Onboarded Brands"],
  newdealsforyou: ["New Deals For You", "New Deals For You"],
  newproductstoday: ["New Products Today", "New Products Today"],
  popularinyourcity: ["Popular In Your City", "Popular In Your City"],
  recentproducts: ["Recent Products", "Recent Products"],
  trendingproducts: ["Trending Products", "Trending Products"],
  trendingunstitchedsuits: ["Trending Unstitched suits", "Trending Unstitched suits"],
  weeklywinners: ["Weekly Winners", "Weekly Winners"],
  wethinkyoumightlike: ["We Think You Might Like", "We Think You Might Like"],
  yourfavoriteproducts: ["Your Favorite Products", "Your Favorite Products"],
};

export default async function CollectionRoute({ params }) {
  const { collection } = await params;
  const key = collection.toLowerCase().replace(/[^a-z0-9]/g, "");

  if (key === "markazcommonquestions") return <MarkazCommonQuestions />;
  if (key === "markazfeaturedsale") return <MarkazFeaturedSale />;

  const config = collections[key];
  if (!config) notFound();

  return (
    <main className="min-h-[60vh]">
      <ProductCollection groupName={config[0]} title={config[1]} layout="grid" />
    </main>
  );
}
