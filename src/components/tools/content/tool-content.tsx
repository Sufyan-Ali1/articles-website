import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, Check, Info, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import styles from "./tool-content.module.css";

export interface ToolSectionProps {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  layout?: "stacked" | "sidebar";
}

export function ToolContentSection({
  id,
  eyebrow,
  title,
  description,
  children,
  layout = "stacked",
}: ToolSectionProps & { children: ReactNode }) {
  return (
    <section
      className={`${styles.section} ${layout === "sidebar" ? styles.sidebar : ""}`}
      aria-labelledby={`${id}-heading`}
    >
      <header className={styles.heading}>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <h2 id={`${id}-heading`}>{title}</h2>
        {description && <p className={styles.description}>{description}</p>}
      </header>
      {children}
    </section>
  );
}

export interface ToolContentCard {
  title: string;
  description: string;
  icon?: LucideIcon;
}

export function ToolCardSection({
  items,
  variant = "cards",
  columns = variant === "steps" ? 4 : 3,
  ...section
}: ToolSectionProps & {
  items: readonly ToolContentCard[];
  variant?: "cards" | "steps" | "tips";
  columns?: 3 | 4;
}) {
  if (!items.length) return null;
  const List = variant === "steps" ? "ol" : "ul";
  return (
    <ToolContentSection {...section}>
      <List
        className={`${styles.grid} ${styles[variant]} ${columns === 4 ? styles.fourColumns : ""}`}
      >
        {items.map(({ title, description, icon: Icon }, index) => (
          <li className={styles.card} key={title}>
            <div className={styles.cardTop}>
              {Icon && (
                <span className={styles.icon}>
                  <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
                </span>
              )}
              {variant === "steps" && (
                <span className={styles.number} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
              )}
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </List>
    </ToolContentSection>
  );
}

export interface ToolComparisonColumn {
  id: string;
  title: string;
  label?: string;
  highlighted?: boolean;
}
export interface ToolComparisonRow {
  feature: string;
  values: Readonly<
    Record<string, string | { text: string; positive: boolean }>
  >;
}

export function ToolComparison({
  columns,
  rows,
  intro,
  note,
  ...section
}: ToolSectionProps & {
  columns: readonly ToolComparisonColumn[];
  rows: readonly ToolComparisonRow[];
  intro?: ReactNode;
  note?: ReactNode;
}) {
  if (!columns.length || !rows.length) return null;
  return (
    <ToolContentSection {...section}>
      <div className={styles.comparisonBody}>
        {intro && <div className={styles.comparisonIntro}>{intro}</div>}
        <div
          className={styles.tableScroll}
          role="region"
          aria-label={`${section.title} comparison`}
          tabIndex={0}
        >
          <table className={styles.table}>
            <caption className="sr-only">{section.title}</caption>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                {columns.map((column) => (
                  <th
                    scope="col"
                    key={column.id}
                    className={
                      column.highlighted ? styles.highlighted : undefined
                    }
                  >
                    {column.title}
                    {column.label && <span>{column.label}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.feature}>
                  <th scope="row">{row.feature}</th>
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={
                        column.highlighted ? styles.highlighted : undefined
                      }
                    >
                      {typeof row.values[column.id] === "string"
                        ? (row.values[column.id] as string)
                        : (() => {
                            const value = row.values[column.id] as {
                              text: string;
                              positive: boolean;
                            };
                            const Icon = value.positive ? Check : X;
                            return (
                              <span className={styles.comparisonValue}>
                                <Icon
                                  size={16}
                                  strokeWidth={2.2}
                                  className={
                                    value.positive
                                      ? styles.positive
                                      : styles.negative
                                  }
                                  aria-hidden="true"
                                />
                                <span>{value.text}</span>
                              </span>
                            );
                          })()}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {note && (
          <div className={styles.note}>
            <Info size={18} aria-hidden="true" />
            <div className={styles.noteContent}>{note}</div>
          </div>
        )}
      </div>
    </ToolContentSection>
  );
}

export interface ToolRelatedItem extends ToolContentCard {
  href: string;
  image?: { src: string; alt: string };
}

/** Empty collections intentionally render nothing until real destinations exist. */
export function ToolRelatedLinks({
  items,
  ...section
}: ToolSectionProps & { items: readonly ToolRelatedItem[] }) {
  if (!items.length) return null;
  return (
    <ToolContentSection {...section}>
      <ul className={`${styles.grid} ${styles.related}`}>
        {items.map(({ title, description, href, icon: Icon, image }) => (
          <li key={href}>
            <Link prefetch={false} href={href} className={styles.relatedLink}>
              {image ? (
                <Image
                  className={styles.thumbnail}
                  src={image.src}
                  alt={image.alt}
                  width={96}
                  height={96}
                />
              ) : (
                Icon && (
                  <span className={styles.icon}>
                    <Icon size={22} aria-hidden="true" />
                  </span>
                )
              )}
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </ToolContentSection>
  );
}

export function ToolRelatedTools(
  props: Omit<ToolSectionProps, "title"> & {
    title?: string;
    items: readonly ToolRelatedItem[];
  },
) {
  return <ToolRelatedLinks title="Related tools" {...props} />;
}

export function ToolRelatedGuides(
  props: Omit<ToolSectionProps, "title"> & {
    title?: string;
    items: readonly ToolRelatedItem[];
  },
) {
  return <ToolRelatedLinks title="Related guides" {...props} />;
}
