import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { getProductBySlug, getProducts, getReviewsForProduct } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviews, related] = await Promise.all([
    getReviewsForProduct(product.id),
    getProducts({ category: product.category_slug }),
  ]);

  const similar = related.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <nav className="text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>{" "}
        /{" "}
        <Link
          href={
            product.category_slug
              ? `/products?category=${product.category_slug}`
              : "/products"
          }
          className="hover:text-blue-600"
        >
          {product.category_name || "Products"}
        </Link>{" "}
        / <span className="text-slate-800">{product.title}</span>
      </nav>

      <ProductDetailClient product={product} reviews={reviews} />

      {similar.length > 0 ? (
        <section>
          <h2 className="mb-4 text-xl font-extrabold text-slate-900">
            Similar Products You Might Like
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
