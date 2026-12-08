import { Search, ShieldCheck, Sparkles } from "lucide-react";
import type { ToolDefinition } from "@/lib/tools/types";
import { ToolsFeaturedTool } from "./tools-featured-tool";
import styles from "./tools-hero.module.css";

export function ToolsHero({
  query,
  onQueryChange,
  featuredTool,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  featuredTool?: ToolDefinition;
}) {
  const hasFeaturedTool = featuredTool?.status === "available";
  return (
    <header className={styles.hero} data-featured={hasFeaturedTool}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>The Ask &amp; Explore toolkit</p>
        <h1>
          Simple tools for
          <br />
          <span>everyday tasks.</span>
        </h1>
        <p className={styles.description}>
          A growing collection of practical tools for images, links, and the
          little tasks in between. Find what you need and get on with your day.
        </p>
        <div
          className={styles.search}
          role="search"
          aria-label="Search the tools directory"
        >
          <Search size={21} aria-hidden="true" />
          <label className="sr-only" htmlFor="tool-search">
            Find a tool
          </label>
          <input
            id="tool-search"
            type="search"
            placeholder="Find a tool, e.g. QR code..."
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            aria-controls="tool-results"
          />
        </div>
        <div className={styles.benefits}>
          <span>
            <ShieldCheck size={16} aria-hidden="true" />
            No sign-up required
          </span>
          <span>
            <Sparkles size={15} aria-hidden="true" />
            Free to use
          </span>
        </div>
      </div>
      {hasFeaturedTool && <ToolsFeaturedTool tool={featuredTool} />}
    </header>
  );
}
