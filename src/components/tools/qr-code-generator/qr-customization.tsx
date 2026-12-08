import { RotateCcw, Upload, X } from "lucide-react";
import type { QRController } from "@/tools/utility-tools/qr-code-generate/use-qr-generator";
import type { ErrorCorrection } from "@/tools/utility-tools/qr-code-generate/types";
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
            <div className={styles.colorField}>
              <input
                id={`qr-${name}`}
                type="color"
                value={tool.settings[name]}
                onChange={(event) =>
                  tool.updateSettings({ [name]: event.target.value })
                }
              />
              <span>{tool.settings[name].toUpperCase()}</span>
            </div>
          </div>
        ))}
      </div>
      <p className={styles.help}>
        Use dark modules on a light background. Low-contrast combinations are
        blocked to protect readability.
      </p>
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
      <div className={styles.field}>
        <label htmlFor="qr-logo">
          Center logo <span className={styles.optional}>Optional</span>
        </label>
        <div className={styles.logoUpload}>
          <Upload size={20} aria-hidden="true" />
          <div>
            <strong>
              {tool.logoLoading
                ? "Preparing your logo…"
                : tool.logo
                  ? "Logo added"
                  : "Choose a logo"}
            </strong>
            <span>PNG, JPG or WebP · Up to 2 MB</span>
          </div>
          <input
            id="qr-logo"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={tool.logoLoading}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void tool.uploadLogo(file);
              event.target.value = "";
            }}
          />
        </div>
        {tool.logo && (
          <button
            className={styles.removeLogo}
            type="button"
            onClick={tool.removeLogo}
          >
            <X size={14} aria-hidden="true" />
            Remove logo
          </button>
        )}
      </div>
      <p className={styles.help}>
        Logo size is limited automatically. Adding one selects H error
        correction. Always test the finished code before printing.
      </p>
    </section>
  );
}
