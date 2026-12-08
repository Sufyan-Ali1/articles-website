import { ArrowRight } from "lucide-react";
import type { ToolCategory, ToolDefinition } from "@/lib/tools/types";
import { ToolCard } from "./tool-card";
import { ToolIcon } from "./tool-icon";
import styles from "./tools.module.css";

export function ToolCategorySection({
  category,
  tools,
  onViewAll,
}: {
  category: ToolCategory;
  tools: readonly ToolDefinition[];
  onViewAll: (id: string) => void;
}) {
  return (
    <section
      className={styles.group}
      aria-labelledby={`${category.id}-heading`}
    >
      <div className={styles.groupHeading}>
        <span className={styles.groupIcon}>
          <ToolIcon name={category.icon} size={33} />
        </span>
        <div>
          <h2 id={`${category.id}-heading`}>{category.title}</h2>
          <p>{category.description}</p>
        </div>
        <button
          className={styles.viewAll}
          type="button"
          onClick={() => onViewAll(category.id)}
        >
          {category.viewLabel}
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      </div>
      <div
        className={`${styles.grid} ${category.layout === "wide" ? styles.wideGrid : ""}`}
      >
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </section>
  );
}
