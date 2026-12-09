import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ToolDefinition } from "@/lib/tools/types";
import { ToolIcon } from "./tool-icon";
import styles from "./tools-hero.module.css";

export function ToolsFeaturedTool({ tool }: { tool: ToolDefinition }) {
  if (tool.status !== "available") return null;
  return (
    <aside className={styles.featured} aria-labelledby="featured-tool-heading">
      <div className={styles.featuredTop}>
        <span className={styles.available}>
          <span aria-hidden="true" />
          Available now
        </span>
        <ArrowUpRight size={19} aria-hidden="true" />
      </div>
      <span className={styles.featuredIcon}>
        <ToolIcon name={tool.icon} size={38} />
      </span>
      <h2 id="featured-tool-heading">{tool.name}</h2>
      <p>{tool.description}</p>
      <Link prefetch={false} href={tool.href} aria-label={`Open ${tool.name}`}>
        Open {tool.name}
        <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </aside>
  );
}
