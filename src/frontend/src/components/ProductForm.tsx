import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Category, type Product } from "../backend";
import { useBlobStorage } from "../hooks/useBlobStorage";
import { useCreateProduct, useUpdateProduct } from "../hooks/useQueries";

interface ProductFormProps {
  open: boolean;
  onClose: () => void;
  editProduct?: Product | null;
}

const CATEGORY_LABELS: Record<Category, string> = {
  [Category.tools]: "Tools",
  [Category.safety]: "Safety",
  [Category.fasteners]: "Fasteners",
  [Category.plumbing]: "Plumbing",
  [Category.general]: "General",
  [Category.electrical]: "Electrical",
};

export function ProductForm({ open, onClose, editProduct }: ProductFormProps) {
  const isEdit = !!editProduct;
  const { uploadBlob } = useBlobStorage();
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const [name, setName] = useState(editProduct?.name ?? "");
  const [description, setDescription] = useState(
    editProduct?.description ?? "",
  );
  const [price, setPrice] = useState(editProduct?.price?.toString() ?? "");
  const [category, setCategory] = useState<Category>(
    editProduct?.category ?? Category.general,
  );
  const [stock, setStock] = useState(editProduct?.stock?.toString() ?? "0");
  const [imageId, setImageId] = useState<string | null>(
    editProduct?.imageId ?? null,
  );
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    try {
      setUploadProgress(0);
      const hash = await uploadBlob(file, (pct) => setUploadProgress(pct));
      setImageId(hash);
      setUploadProgress(null);
      toast.success("Image uploaded successfully");
    } catch {
      setUploadProgress(null);
      toast.error("Failed to upload image");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price) return;
    const data = {
      name: name.trim(),
      description: description.trim(),
      price: Number.parseFloat(price),
      category,
      imageId,
      stock: BigInt(Number.parseInt(stock) || 0),
    };
    try {
      if (isEdit && editProduct) {
        await updateMutation.mutateAsync({ id: editProduct.id, ...data });
        toast.success("Product updated");
      } else {
        await createMutation.mutateAsync(data);
        toast.success("Product created");
      }
      onClose();
    } catch {
      toast.error(`Failed to ${isEdit ? "update" : "create"} product`);
    }
  };

  const handleOpenChange = (o: boolean) => {
    if (!o) onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        data-ocid="product_form.dialog"
        className="max-w-lg border-border bg-card"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-700">
            {isEdit ? "Edit Product" : "Add New Product"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="pf-name" className="text-sm text-foreground/80">
              Product Name *
            </Label>
            <Input
              id="pf-name"
              data-ocid="product_form.input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Heavy-Duty Socket Set"
              required
              className="border-border bg-muted"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pf-desc" className="text-sm text-foreground/80">
              Description
            </Label>
            <Textarea
              id="pf-desc"
              data-ocid="product_form.textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the product..."
              rows={3}
              className="border-border bg-muted resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="pf-price" className="text-sm text-foreground/80">
                Price ($) *
              </Label>
              <Input
                id="pf-price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                required
                className="border-border bg-muted"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pf-stock" className="text-sm text-foreground/80">
                Stock
              </Label>
              <Input
                id="pf-stock"
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="0"
                className="border-border bg-muted"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm text-foreground/80">Category</Label>
            <Select
              value={category}
              onValueChange={(v) => setCategory(v as Category)}
            >
              <SelectTrigger
                data-ocid="product_form.select"
                className="border-border bg-muted"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border bg-popover">
                {Object.values(Category).map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm text-foreground/80">Product Image</Label>
            <button
              type="button"
              data-ocid="product_form.dropzone"
              className="relative flex w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-border bg-muted p-4 transition-colors hover:border-primary/50"
              onClick={() => fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-32 rounded object-cover"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImagePreview(null);
                      setImageId(null);
                    }}
                    className="absolute -right-2 -top-2 rounded-full bg-destructive p-0.5 text-destructive-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="mb-2 h-6 w-6 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload image
                  </p>
                </>
              )}
              {uploadProgress !== null && (
                <div className="mt-2 w-full">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="mt-1 text-center text-xs text-muted-foreground">
                    {uploadProgress}%
                  </p>
                </div>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              data-ocid="product_form.upload_button"
              onChange={handleFileChange}
            />
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-border"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="product_form.submit_button"
              disabled={isPending || uploadProgress !== null}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {isPending
                ? "Saving..."
                : isEdit
                  ? "Save Changes"
                  : "Add Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
