import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Package, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Category, type Product } from "../backend";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { ProductCard } from "../components/ProductCard";
import { ProductDetailModal } from "../components/ProductDetailModal";
import { useActor } from "../hooks/useActor";
import {
  useFilterByCategory,
  useListProducts,
  useSearchProducts,
  useSeedProducts,
} from "../hooks/useQueries";

const CATEGORIES: { label: string; value: Category | null }[] = [
  { label: "All", value: null },
  { label: "Tools", value: Category.tools },
  { label: "Fasteners", value: Category.fasteners },
  { label: "Electrical", value: Category.electrical },
  { label: "Plumbing", value: Category.plumbing },
  { label: "Safety", value: Category.safety },
  { label: "General", value: Category.general },
];

const SKELETON_KEYS = ["sk1", "sk2", "sk3", "sk4", "sk5", "sk6", "sk7", "sk8"];

export function CatalogPage() {
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { actor, isFetching: actorFetching } = useActor();
  const seedMutation = useSeedProducts();
  const { mutate: seedMutate } = seedMutation;

  const seed = useCallback(() => {
    const key = "hardwarehub_seeded";
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, "1");
      seedMutate();
    }
  }, [seedMutate]);

  useEffect(() => {
    if (!actor || actorFetching) return;
    seed();
  }, [actor, actorFetching, seed]);

  const isSearching = searchQuery.trim().length > 0;

  const allProducts = useListProducts();
  const filteredProducts = useFilterByCategory(activeCategory);
  const searchResults = useSearchProducts(searchQuery);

  const query = isSearching
    ? searchResults
    : activeCategory
      ? filteredProducts
      : allProducts;
  const { data: products = [], isLoading, isError } = query;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <section className="relative overflow-hidden">
        <div
          className="h-56 w-full bg-cover bg-center sm:h-72"
          style={{
            backgroundImage:
              "url('/assets/generated/hardware-hero.dim_1600x500.jpg')",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/60 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-12">
            <h1 className="font-display text-3xl font-800 leading-tight text-foreground sm:text-5xl">
              Professional
              <br />
              <span className="text-primary">Hardware</span> Catalog
            </h1>
            <p className="mt-2 max-w-md text-sm text-muted-foreground sm:text-base">
              Industrial-grade tools, fasteners, and supplies for every job.
            </p>
          </div>
        </div>
      </section>

      <main className="flex-1 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                data-ocid="catalog.search_input"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-border bg-muted pl-9 placeholder:text-muted-foreground"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {isLoading ? "Loading..." : `${products.length} products`}
            </p>
          </div>

          {!isSearching && (
            <div className="mb-8 flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.value;
                return (
                  <button
                    type="button"
                    key={cat.label}
                    data-ocid="catalog.tab"
                    onClick={() => setActiveCategory(cat.value)}
                    className={`rounded-sm border px-3 py-1.5 text-sm font-500 transition-colors ${
                      isActive
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}

          {isLoading && (
            <div
              data-ocid="catalog.loading_state"
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
            >
              {SKELETON_KEYS.map((k) => (
                <div
                  key={k}
                  className="overflow-hidden rounded-lg border border-border bg-card"
                >
                  <Skeleton className="aspect-[4/3] w-full bg-muted" />
                  <div className="space-y-2 p-4">
                    <Skeleton className="h-4 w-3/4 bg-muted" />
                    <Skeleton className="h-3 w-full bg-muted" />
                    <Skeleton className="h-5 w-1/3 bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {isError && (
            <div
              data-ocid="catalog.error_state"
              className="flex flex-col items-center gap-3 py-16"
            >
              <AlertCircle className="h-12 w-12 text-destructive" />
              <p className="font-display text-lg text-foreground">
                Failed to load products
              </p>
              <p className="text-sm text-muted-foreground">
                Please try refreshing the page.
              </p>
            </div>
          )}

          {!isLoading && !isError && products.length === 0 && (
            <div
              data-ocid="catalog.empty_state"
              className="flex flex-col items-center gap-4 py-20"
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-border">
                <Package className="h-10 w-10 text-muted-foreground/50" />
              </div>
              <p className="font-display text-xl font-600 text-foreground">
                {isSearching ? "No products found" : "No products yet"}
              </p>
              <p className="max-w-sm text-center text-sm text-muted-foreground">
                {isSearching
                  ? `No results for "${searchQuery}". Try a different search term.`
                  : "Check back soon — our catalog is being stocked."}
              </p>
            </div>
          )}

          {!isLoading && !isError && products.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((product, i) => (
                <ProductCard
                  key={product.id.toString()}
                  product={product}
                  index={i}
                  onClick={setSelectedProduct}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
