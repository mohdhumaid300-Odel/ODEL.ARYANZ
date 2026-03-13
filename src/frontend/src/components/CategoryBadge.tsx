import { Category } from "../backend";

const LABELS: Record<Category, string> = {
  [Category.tools]: "Tools",
  [Category.safety]: "Safety",
  [Category.fasteners]: "Fasteners",
  [Category.plumbing]: "Plumbing",
  [Category.general]: "General",
  [Category.electrical]: "Electrical",
};

const CLASS_MAP: Record<Category, string> = {
  [Category.tools]: "category-badge-tools",
  [Category.safety]: "category-badge-safety",
  [Category.fasteners]: "category-badge-fasteners",
  [Category.plumbing]: "category-badge-plumbing",
  [Category.general]: "category-badge-general",
  [Category.electrical]: "category-badge-electrical",
};

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-xs font-500 uppercase tracking-wide ${CLASS_MAP[category]}`}
    >
      {LABELS[category]}
    </span>
  );
}
