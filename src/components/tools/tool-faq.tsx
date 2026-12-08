import type { ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import styles from "./tool-faq.module.css";

export interface ToolFaqItem {
  question: string;
  answer: ReactNode;
}

export function ToolFaq({
  id,
  title = "Frequently asked questions",
  eyebrow = "A little help",
  description,
  items,
  defaultOpenIndex,
}: {
  id: string;
  title?: string;
  eyebrow?: string;
  description?: string;
  items: readonly ToolFaqItem[];
  defaultOpenIndex?: number;
}) {
  return (
    <section className={styles.section} aria-labelledby={`${id}-heading`}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h2 id={`${id}-heading`}>{title}</h2>
        {description && <p className={styles.description}>{description}</p>}
      </header>
      <div className={styles.items}>
        {items.map(({ question, answer }, index) => (
          <details
            className={styles.item}
            key={question}
            open={index === defaultOpenIndex}
          >
            <summary>
              <span>{question}</span>
              <span className={styles.toggle} aria-hidden="true">
                <Plus className={styles.plus} size={16} />
                <Minus className={styles.minus} size={16} />
              </span>
            </summary>
            <div className={styles.answer}>{answer}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
