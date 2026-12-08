"use client";

import { useRef, useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { ToolHeroBand } from "../tool-hero-band";
import { QRToolHero } from "./qr-tool-hero";
import { QR_TYPES } from "@/tools/utility-tools/qr-code-generate/config";
import { useQRGenerator } from "@/tools/utility-tools/qr-code-generate/use-qr-generator";
import { QRTypePicker } from "./qr-type-picker";
import { QRContentFields } from "./qr-content-fields";
import { QRCustomization } from "./qr-customization";
import { QRPreview } from "./qr-preview";
import { QREditorTabs, type QREditorTab } from "./qr-editor-tabs";
import styles from "./qr-generator.module.css";

export function QRGenerator({
  children,
  analyticsEnabled = false,
}: {
  children?: ReactNode;
  analyticsEnabled?: boolean;
}) {
  const tool = useQRGenerator(analyticsEnabled);
  const [tab, setTab] = useState<QREditorTab>("content");
  const contentScroll = useRef<HTMLDivElement>(null);
  const selected = QR_TYPES.find((type) => type.id === tool.type)!;
  return (
    <div className={styles.page}>
      <ToolHeroBand>
        <QRToolHero />
      </ToolHeroBand>
      <div className={styles.shell}>
        <div className={styles.workspace}>
          <form
            id="qr-editor"
            className={styles.editor}
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              const errorTab = tool.generate();
              if (errorTab) {
                setTab(errorTab);
                document.getElementById(`qr-tab-${errorTab}`)?.focus();
              }
            }}
            data-clarity-mask="true"
          >
            <div className={styles.editorHeader}>
              <div>
                <h2>Create your QR code</h2>
                <p>
                  Choose what you want to share, enter your details, and
                  customize your QR code.
                </p>
              </div>
              <button
                className={styles.clearButton}
                type="button"
                onClick={() => {
                  tool.clear();
                  setTab("content");
                  if (contentScroll.current)
                    contentScroll.current.scrollTop = 0;
                }}
              >
                <RotateCcw size={14} aria-hidden="true" />
                Clear all
              </button>
            </div>
            <QREditorTabs selected={tab} onSelect={setTab} />
            <div
              id="qr-panel-content"
              role="tabpanel"
              aria-labelledby="qr-tab-content"
              hidden={tab !== "content"}
              className={styles.tabPanel}
            >
              <div className={styles.typeSelection}>
                <h3 className={styles.panelLabel}>Choose a QR code type</h3>
                <QRTypePicker
                  selected={tool.type}
                  onSelect={(type) => {
                    tool.selectType(type);
                    if (contentScroll.current)
                      contentScroll.current.scrollTop = 0;
                  }}
                />
              </div>
              <div className={styles.editorFields} ref={contentScroll}>
                <div className={styles.contentHeading}>
                  <h3>
                    {selected.label === "Website"
                      ? "Website details"
                      : `${selected.label} details`}
                  </h3>
                  <p>{selected.description}</p>
                </div>
                <QRContentFields tool={tool} />
              </div>
            </div>
            <div
              id="qr-panel-customize"
              role="tabpanel"
              aria-labelledby="qr-tab-customize"
              hidden={tab !== "customize"}
              className={styles.tabPanel}
            >
              <div
                className={`${styles.editorFields} ${styles.customizeFields}`}
              >
                <QRCustomization tool={tool} />
              </div>
            </div>
          </form>
          <QRPreview tool={tool} />
        </div>
        {children}
      </div>
    </div>
  );
}
