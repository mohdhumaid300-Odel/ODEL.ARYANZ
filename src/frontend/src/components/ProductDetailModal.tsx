import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Phone, X } from "lucide-react";
import type { Product } from "../backend";
import { CategoryBadge } from "./CategoryBadge";
import { ProductImage } from "./ProductImage";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  onClose,
}: ProductDetailModalProps) {
  if (!product) return null;

  const stockStatus =
    product.stock === 0n
      ? { label: "Out of Stock", cls: "text-destructive" }
      : product.stock < 10n
        ? { label: `Only ${product.stock} left`, cls: "text-amber-400" }
        : { label: `${product.stock} In Stock`, cls: "text-emerald-400" };

  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        data-ocid="product.dialog"
        className="max-w-2xl overflow-hidden border-border bg-card p-0"
      >
        <button
          type="button"
          data-ocid="product.close_button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-sm bg-background/80 p-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="aspect-video w-full overflow-hidden bg-muted">
          <ProductImage
            imageId={product.imageId}
            alt={product.name}
            className="h-full w-full"
            size="lg"
          />
        </div>

        <div className="p-6">
          <DialogHeader className="mb-4">
            <div className="mb-2 flex items-start gap-3">
              <CategoryBadge category={product.category} />
            </div>
            <DialogTitle className="font-display text-2xl font-700 text-foreground">
              {product.name}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Product ID: #{product.id.toString()}
            </DialogDescription>
          </DialogHeader>

          <p className="mb-6 text-sm leading-relaxed text-foreground/80">
            {product.description}
          </p>

          <div className="mb-6 flex items-center justify-between rounded-md border border-border bg-muted/50 px-4 py-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Price
              </p>
              <p className="font-display text-3xl font-700 text-primary">
                ${product.price.toFixed(2)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Availability
              </p>
              <p className={`font-display text-lg font-600 ${stockStatus.cls}`}>
                {stockStatus.label}
              </p>
            </div>
          </div>

          <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
            <Phone className="mr-2 h-4 w-4" />
            Contact for Order
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
