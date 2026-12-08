import type { ToolCategory } from "@/lib/tools/types";
import { ToolIcon } from "./tool-icon";
import styles from "./tools.module.css";

export function ToolsFilters({
  categories,
  selectedId,
  onSelect,
}: {
  categories: readonly ToolCategory[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <div
      className={styles.filters}
      role="group"
      aria-label="Filter tools by category"
    >
      <button
        type="button"
        aria-pressed={selectedId === null}
        onClick={() => onSelect(null)}
      >
        All Tools
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          aria-pressed={selectedId === category.id}
          onClick={() => onSelect(category.id)}
        >
          <ToolIcon name={category.icon} size={20} />
          {category.title}
        </button>
      ))}
    </div>
  );
}
