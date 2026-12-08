import { FileText, Palette } from "lucide-react";
import styles from "./qr-generator.module.css";

export type QREditorTab = "content" | "customize";
const tabs = [
  { id: "content", label: "Content", Icon: FileText },
  { id: "customize", label: "Customize", Icon: Palette },
] as const;

export function QREditorTabs({
  selected,
  onSelect,
}: {
  selected: QREditorTab;
  onSelect: (tab: QREditorTab) => void;
}) {
  return (
    <div className={styles.editorTabs} role="tablist" aria-label="QR editor">
      {tabs.map(({ id, label, Icon }, index) => (
        <button
          key={id}
          id={`qr-tab-${id}`}
          type="button"
          role="tab"
          aria-selected={selected === id}
          aria-controls={`qr-panel-${id}`}
          tabIndex={selected === id ? 0 : -1}
          onClick={() => onSelect(id)}
          onKeyDown={(event) => {
            let next: QREditorTab | undefined;
            if (event.key === "ArrowRight" || event.key === "ArrowLeft")
              next = tabs[(index + 1) % tabs.length].id;
            if (event.key === "Home") next = "content";
            if (event.key === "End") next = "customize";
            if (next) {
              event.preventDefault();
              onSelect(next);
              document.getElementById(`qr-tab-${next}`)?.focus();
            }
          }}
        >
          <Icon size={17} aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
