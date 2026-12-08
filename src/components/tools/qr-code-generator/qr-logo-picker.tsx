import { Ban, Upload, X } from "lucide-react";
import { BUILTIN_LOGOS } from "@/tools/utility-tools/qr-code-generate/builtin-logos";
import type { QRController } from "@/tools/utility-tools/qr-code-generate/use-qr-generator";
import styles from "./qr-generator.module.css";

export function QRLogoPicker({ tool }: { tool: QRController }) {
  return (
    <fieldset className={styles.designFieldset}>
      <legend>
        Center logo <span className={styles.optional}>Optional</span>
      </legend>
      <p className={styles.designHint}>
        Choose a built-in logo or upload your own.
      </p>
      <div className={styles.logoGrid}>
        <button
          type="button"
          aria-label="No center logo"
          aria-pressed={!tool.logo}
          onClick={() => tool.selectBuiltinLogo(null)}
        >
          <Ban size={24} aria-hidden="true" />
          <span>None</span>
        </button>
        {BUILTIN_LOGOS.map((logo) => (
          <button
            type="button"
            key={logo.id}
            aria-label={`Use ${logo.label} logo`}
            aria-pressed={tool.logo?.builtin === logo.id}
            onClick={() => tool.selectBuiltinLogo(logo.id)}
          >
            <svg width="25" height="25" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d={logo.path}
                fill={logo.stroke ? "none" : logo.color}
                stroke={logo.stroke ? logo.color : undefined}
                strokeWidth={logo.stroke ? 1.8 : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{logo.label}</span>
          </button>
        ))}
      </div>
      <div className={styles.field}>
        <label htmlFor="qr-logo">Upload your own logo</label>
        <div
          className={styles.logoUpload}
          data-selected={Boolean(tool.logo && !tool.logo.builtin)}
        >
          <Upload size={20} aria-hidden="true" />
          <div>
            <strong>
              {tool.logoLoading
                ? "Preparing your logo…"
                : tool.logo && !tool.logo.builtin
                  ? "Uploaded logo selected"
                  : "Choose an image"}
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
        Logo size is limited automatically and uses H error correction. A logo
        does not change what your QR code opens.
      </p>
    </fieldset>
  );
}
