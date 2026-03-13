import { motion } from "motion/react";
import type { Product } from "../backend";
import { CategoryBadge } from "./CategoryBadge";
import { ProductImage } from "./ProductImage";

interface ProductCardProps {
  product: Product;
  index: number;
  onClick: (product: Product) => void;
}

export function ProductCard({ product, index, onClick }: ProductCardProps) {
  const stockStatus =
    product.stock === 0n
      ? { label: "Out of Stock", cls: "text-destructive" }
      : product.stock < 10n
        ? { label: `Only ${product.stock} left`, cls: "text-amber-400" }
        : { label: "In Stock", cls: "text-emerald-400" };

  const ocid = `catalog.item.${index + 1}` as const;

  return (
    <motion.article
      data-ocid={ocid}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      onClick={() => onClick(product)}
      className="card-hover cursor-pointer rounded-lg border border-border bg-card overflow-hidden group"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <ProductImage
          imageId={product.imageId}
          alt={product.name}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="font-display text-sm font-600 leading-tight text-foreground line-clamp-2">
            {product.name}
          </h3>
          <CategoryBadge category={product.category} />
        </div>
        <p className="mb-3 text-xs text-muted-foreground line-clamp-2">
          {product.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="font-display text-lg font-700 text-primary">
            ${product.price.toFixed(2)}
          </span>
          <span className={`text-xs font-500 ${stockStatus.cls}`}>
            {stockStatus.label}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
