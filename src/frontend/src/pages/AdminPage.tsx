import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Package,
  Pencil,
  Plus,
  Trash2,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend";
import { CategoryBadge } from "../components/CategoryBadge";
import { DeleteConfirmDialog } from "../components/DeleteConfirmDialog";
import { ProductForm } from "../components/ProductForm";
import { ProductImage } from "../components/ProductImage";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useDeleteProduct, useListProducts } from "../hooks/useQueries";

const SKELETON_ROW_KEYS = ["r1", "r2", "r3", "r4", "r5"];

export function AdminPage() {
  const { clear } = useInternetIdentity();
  const { data: products = [], isLoading, isError } = useListProducts();
  const deleteMutation = useDeleteProduct();

  const [formOpen, setFormOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const handleEdit = (product: Product) => {
    setEditProduct(product);
    setFormOpen(true);
  };

  const handleAddNew = () => {
    setEditProduct(null);
    setFormOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`"${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete product");
    }
  };

  const totalValue = products.reduce(
    (sum, p) => sum + p.price * Number(p.stock),
    0,
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="relative w-56 flex-shrink-0 border-r border-border bg-sidebar">
        <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-sm bg-primary">
            <Wrench className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-display text-base font-700 text-sidebar-foreground">
            Hardware<span className="text-primary">Hub</span>
          </span>
        </div>
        <nav className="space-y-1 p-3">
          <div className="flex items-center gap-2 rounded-md bg-sidebar-accent px-3 py-2 text-sm font-500 text-sidebar-accent-foreground">
            <LayoutDashboard className="h-4 w-4" />
            Products
          </div>
        </nav>
        <div className="absolute bottom-4 w-56 px-3">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Catalog
          </Link>
          <button
            type="button"
            onClick={() => clear()}
            className="mt-1 flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-between border-b border-border px-6">
          <h1 className="font-display text-lg font-700 text-foreground">
            Products
          </h1>
          <Button
            data-ocid="admin.add_button"
            onClick={handleAddNew}
            size="sm"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </header>

        <div className="grid grid-cols-3 gap-4 border-b border-border px-6 py-4">
          <div className="rounded-md border border-border bg-card p-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Total Products
            </p>
            <p className="font-display text-2xl font-700 text-foreground">
              {products.length}
            </p>
          </div>
          <div className="rounded-md border border-border bg-card p-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Total Stock
            </p>
            <p className="font-display text-2xl font-700 text-foreground">
              {products.reduce((sum, p) => sum + Number(p.stock), 0)}
            </p>
          </div>
          <div className="rounded-md border border-border bg-card p-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Inventory Value
            </p>
            <p className="font-display text-2xl font-700 text-primary">
              $
              {totalValue.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-6 py-4">
          {isLoading && (
            <div data-ocid="admin.loading_state" className="space-y-2">
              {SKELETON_ROW_KEYS.map((k) => (
                <Skeleton key={k} className="h-14 w-full bg-muted" />
              ))}
            </div>
          )}

          {isError && (
            <div
              data-ocid="admin.error_state"
              className="flex flex-col items-center gap-3 py-16"
            >
              <p className="font-display text-lg text-foreground">
                Failed to load products
              </p>
            </div>
          )}

          {!isLoading && !isError && products.length === 0 && (
            <div
              data-ocid="admin.empty_state"
              className="flex flex-col items-center gap-4 py-16"
            >
              <Package className="h-12 w-12 text-muted-foreground/40" />
              <p className="font-display text-lg font-600 text-foreground">
                No products yet
              </p>
              <Button
                onClick={handleAddNew}
                size="sm"
                className="bg-primary text-primary-foreground"
              >
                <Plus className="mr-2 h-4 w-4" /> Add First Product
              </Button>
            </div>
          )}

          {!isLoading && !isError && products.length > 0 && (
            <Table data-ocid="admin.table">
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="w-14 text-muted-foreground">
                    Image
                  </TableHead>
                  <TableHead className="text-muted-foreground">Name</TableHead>
                  <TableHead className="text-muted-foreground">
                    Category
                  </TableHead>
                  <TableHead className="text-right text-muted-foreground">
                    Price
                  </TableHead>
                  <TableHead className="text-right text-muted-foreground">
                    Stock
                  </TableHead>
                  <TableHead className="text-right text-muted-foreground">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product, idx) => (
                  <TableRow
                    key={product.id.toString()}
                    data-ocid="admin.row"
                    className="border-border hover:bg-muted/30"
                  >
                    <TableCell>
                      <div className="h-10 w-10 overflow-hidden rounded border border-border">
                        <ProductImage
                          imageId={product.imageId}
                          alt={product.name}
                          className="h-full w-full"
                          size="sm"
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="max-w-[180px] truncate font-500 text-foreground">
                        {product.name}
                      </p>
                      <p className="max-w-[180px] truncate text-xs text-muted-foreground">
                        {product.description}
                      </p>
                    </TableCell>
                    <TableCell>
                      <CategoryBadge category={product.category} />
                    </TableCell>
                    <TableCell className="text-right font-display font-600 text-primary">
                      ${product.price.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant="outline"
                        className={`border-border ${
                          product.stock === 0n
                            ? "border-destructive/30 text-destructive"
                            : product.stock < 10n
                              ? "border-amber-400/30 text-amber-400"
                              : "border-emerald-400/30 text-emerald-400"
                        }`}
                      >
                        {product.stock.toString()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          data-ocid={`admin.edit_button.${idx + 1}`}
                          onClick={() => handleEdit(product)}
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          data-ocid={`admin.delete_button.${idx + 1}`}
                          onClick={() => setDeleteTarget(product)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      <ProductForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditProduct(null);
        }}
        editProduct={editProduct}
      />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        productName={deleteTarget?.name ?? ""}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}
