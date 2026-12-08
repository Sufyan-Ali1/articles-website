import type { ReactNode } from "react";
import styles from "./tool-hero-band.module.css";

export function ToolHeroBand({ children }: { children: ReactNode }) {
  return (
    <div className={styles.band}>
      <div className={styles.inner}>{children}</div>
    </div>
  );
}
