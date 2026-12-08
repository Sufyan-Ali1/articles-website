"use client";

import { useState, type ReactNode } from "react";
import type { ToolsCatalog } from "@/lib/tools/types";
import { ToolCategorySection } from "./tool-category-section";
import { ToolsFilters } from "./tools-filters";
import { ToolHeroBand } from "./tool-hero-band";
import { ToolsHero } from "./tools-hero";
import {
  ToolsBreadcrumb,
  ToolsEmptyState,
  ToolSuggestion,
  ToolsPrivacyNotice,
} from "./tools-page-details";
import styles from "./tools.module.css";

export function ToolsDirectory({
  catalog,
  children,
}: {
  catalog: ToolsCatalog;
  children?: ReactNode;
}) {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const categories = catalog.categories.filter((category) =>
    catalog.tools.some((tool) => tool.categoryId === category.id),
  );
  const visibleGroups = categories
    .filter((category) => categoryId === null || category.id === categoryId)
    .map((category) => ({
      category,
      tools: catalog.tools.filter(
        (tool) =>
          tool.categoryId === category.id &&
          [tool.name, tool.description, ...(tool.keywords ?? [])]
            .join(" ")
            .toLowerCase()
            .includes(search),
      ),
    }))
    .filter((group) => group.tools.length);

  const reset = () => {
    setQuery("");
    setCategoryId(null);
  };
  const viewCategory = (id: string) => {
    setCategoryId(id);
    setQuery("");
  };

  return (
    <div className={styles.page}>
      <ToolHeroBand>
        <ToolsBreadcrumb />
        <ToolsHero
          query={query}
          onQueryChange={setQuery}
          featuredTool={catalog.tools.find(
            (tool) => tool.status === "available",
          )}
        />
      </ToolHeroBand>
      <div className={`${styles.shell} ${styles.directoryShell}`}>
        <ToolsFilters
          categories={categories}
          selectedId={categoryId}
          onSelect={setCategoryId}
        />
        <div
          className={styles.results}
          id="tool-results"
          aria-live="polite"
          aria-atomic="true"
        >
          {visibleGroups.map(({ category, tools }) => (
            <ToolCategorySection
              key={category.id}
              category={category}
              tools={tools}
              onViewAll={viewCategory}
            />
          ))}
          {!visibleGroups.length && <ToolsEmptyState onReset={reset} />}
        </div>
        {children && <div className={styles.pageContent}>{children}</div>}
        <ToolSuggestion />
        <ToolsPrivacyNotice />
      </div>
    </div>
  );
}
