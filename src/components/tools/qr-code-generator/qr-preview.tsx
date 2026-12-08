import { Check, Download, QrCode, ShieldCheck, Sparkles } from "lucide-react";
import type { QRController } from "@/tools/utility-tools/qr-code-generate/use-qr-generator";
import styles from "./qr-generator.module.css";

export function QRPreview({ tool }: { tool: QRController }) {
  return (
    <aside
      className={styles.previewPanel}
      aria-labelledby="qr-preview-heading"
      data-clarity-mask="true"
    >
      <div className={styles.previewHeader}>
        <h2 id="qr-preview-heading">Your QR code</h2>
        <span
          className={tool.finalized ? styles.readyBadge : styles.previewBadge}
        >
          {tool.finalized ? (
            <>
              <Check size={13} aria-hidden="true" />
              Ready
            </>
          ) : (
            "Live preview"
          )}
        </span>
      </div>
      <div className={styles.previewBody}>
        <div className={styles.previewVisual}>
          <div className={styles.previewCanvas}>
            {tool.preview /* SVG is generated locally from validated numeric modules, colors and a normalized logo. */ ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={tool.preview.previewUrl}
                alt="Your generated QR code"
                width={320}
                height={320}
              />
            ) : (
              <div className={styles.placeholder}>
                <QrCode size={68} strokeWidth={1.2} aria-hidden="true" />
                <strong>Your QR code will appear here.</strong>
              </div>
            )}
          </div>
        </div>
        <p className={styles.previewHelp}>
          {tool.finalized
            ? `${tool.finalized.settings.size} × ${tool.finalized.settings.size} pixels · Static QR code`
            : tool.hasPreviousGeneration
              ? "Your details changed. Generate again to download the updated code."
              : "Generate your QR code to enable downloads."}
        </p>
        <div className={styles.previewStatus}>
          {tool.error && (
            <p className={styles.error} role="alert" id="qr-error">
              {tool.error}
            </p>
          )}
        </div>
        {tool.notice && (
          <p className="sr-only" role="status">
            {tool.notice}
          </p>
        )}
      </div>
      <div className={styles.previewFooter}>
        <button
          className={styles.generateButton}
          type="submit"
          form="qr-editor"
          disabled={tool.logoLoading || tool.busy}
        >
          <Sparkles size={17} aria-hidden="true" />
          Generate QR Code
        </button>
        <div className={styles.downloads}>
          <button
            type="button"
            disabled={!tool.finalized || tool.busy || tool.logoLoading}
            onClick={() => void tool.download("png")}
          >
            <Download size={17} aria-hidden="true" />
            Download PNG
          </button>
          <button
            type="button"
            disabled={!tool.finalized || tool.busy || tool.logoLoading}
            onClick={() => void tool.download("svg")}
          >
            <Download size={17} aria-hidden="true" />
            Download SVG
          </button>
        </div>
        <div className={styles.previewNote}>
          <ShieldCheck size={18} aria-hidden="true" />
          <p>Your QR code content and uploaded logo stay in your browser.</p>
        </div>
        <p className={styles.scanNote}>
          Always scan your downloaded QR code before printing or sharing it.
        </p>
      </div>
    </aside>
  );
}
