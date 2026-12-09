import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ToolDefinition } from "@/lib/tools/types";
import { ToolIcon } from "./tool-icon";
import styles from "./tools.module.css";

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  return (
    <article className={styles.card}>
      <span className={`${styles.toolIcon} ${styles[tool.tone]}`}>
        <ToolIcon name={tool.icon} />
      </span>
      <div>
        <h3>{tool.name}</h3>
        <p>{tool.description}</p>
        {tool.status === "available" ? (
          <Link
            prefetch={false}
            className={styles.useTool}
            href={tool.href}
            aria-label={`Use ${tool.name}`}
          >
            Use {tool.name}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        ) : (
          <button
            className={styles.useTool}
            type="button"
            disabled
            aria-label={`${tool.name} — not available yet`}
            title="Not available yet"
          >
            Use Tool
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}
