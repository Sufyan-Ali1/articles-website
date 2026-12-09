import Link from "next/link";
import { ArrowRight, House, Info, MessageCircle, Search } from "lucide-react";
import styles from "./tools.module.css";

export function ToolsBreadcrumb() {
  return (
    <nav className={styles.breadcrumb} aria-label="Breadcrumb">
      <Link prefetch={false} href="/">
        <House size={16} aria-hidden="true" />
        Home
      </Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page">Tools</span>
    </nav>
  );
}

export function ToolsEmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className={styles.empty}>
      <Search size={28} aria-hidden="true" />
      <h2>No tools found</h2>
      <p>Try another search or choose a different category.</p>
      <button type="button" onClick={onReset}>
        Show all tools
      </button>
    </div>
  );
}

export function ToolSuggestion() {
  return (
    <aside className={styles.suggest}>
      <MessageCircle size={33} strokeWidth={1.8} aria-hidden="true" />
      <div>
        <h2>Have a tool in mind?</h2>
        <p>Let us know what you&apos;d like to see on Ask &amp; Explore.</p>
      </div>
      <Link prefetch={false} href="/contact">
        Suggest a tool
        <ArrowRight size={18} aria-hidden="true" />
      </Link>
    </aside>
  );
}

export function ToolsPrivacyNotice() {
  return (
    <p className={styles.notice}>
      <Info size={17} aria-hidden="true" />
      <span>
        Tool availability, features, and how your data is processed may vary by
        tool. Please see our{" "}
        <Link prefetch={false} href="/privacy">
          Privacy Policy
        </Link>{" "}
        for more details.
      </span>
    </p>
  );
}
