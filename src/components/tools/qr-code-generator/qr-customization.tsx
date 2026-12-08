import { ColorPicker } from "@/components/ui/color-picker";
import { ChevronDown, RotateCcw } from "lucide-react";
import type { QRController } from "@/tools/utility-tools/qr-code-generate/use-qr-generator";
import type { ErrorCorrection } from "@/tools/utility-tools/qr-code-generate/types";
import { QRFramePicker } from "./qr-frame-picker";
import { QRLogoPicker } from "./qr-logo-picker";
import styles from "./qr-generator.module.css";

export function QRCustomization({ tool }: { tool: QRController }) {
  return (
    <section
      className={styles.customization}
      aria-labelledby="qr-customize-heading"
    >
      <div className={styles.sectionTitle}>
        <h2 id="qr-customize-heading">Make it yours</h2>
        <button type="button" onClick={tool.resetAppearance}>
          <RotateCcw size={14} aria-hidden="true" />
          Reset appearance
        </button>
      </div>
      <div className={styles.fieldRow}>
        {(
          [
            ["foreground", "Foreground color"],
            ["background", "Background color"],
          ] as const
        ).map(([name, label]) => (
          <div className={styles.field} key={name}>
            <label htmlFor={`qr-${name}`}>{label}</label>
            <ColorPicker
              id={`qr-${name}`}
              label={label}
              value={tool.settings[name]}
              onChange={(value) => tool.updateSettings({ [name]: value })}
            />
          </div>
        ))}
      </div>
      <p className={styles.help}>
        Use dark modules on a light background. Low-contrast combinations are
        blocked to protect readability.
      </p>
      <QRFramePicker tool={tool} />
      <QRLogoPicker tool={tool} />
      <details className={styles.advanced} id="qr-advanced">
        <summary>
          <span>
            Advanced settings
            <small>Export size, error correction &amp; border</small>
          </span>
          <ChevronDown size={17} aria-hidden="true" />
        </summary>
        <div className={styles.advancedContent}>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label htmlFor="qr-size">Export size</label>
              <select
                id="qr-size"
                value={tool.settings.size}
                onChange={(event) =>
                  tool.updateSettings({ size: Number(event.target.value) })
                }
              >
                {[256, 512, 1024, 2048, 4096].map((size) => (
                  <option value={size} key={size}>
                    {size} × {size} px
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="qr-correction">Error correction</label>
              <select
                id="qr-correction"
                value={tool.settings.error_correction}
                disabled={Boolean(tool.logo)}
                onChange={(event) =>
                  tool.updateSettings({
                    error_correction: event.target.value as ErrorCorrection,
                  })
                }
              >
                <option value="L">L — Low</option>
                <option value="M">M — Standard</option>
                <option value="Q">Q — Higher</option>
                <option value="H">H — Highest</option>
              </select>
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="qr-margin">
              Quiet border{" "}
              <span className={styles.optional}>
                {tool.settings.margin} modules
              </span>
            </label>
            <input
              id="qr-margin"
              type="range"
              min={4}
              max={16}
              step={1}
              value={tool.settings.margin}
              onChange={(event) =>
                tool.updateSettings({ margin: Number(event.target.value) })
              }
            />
          </div>
        </div>
      </details>
    </section>
  );
}
