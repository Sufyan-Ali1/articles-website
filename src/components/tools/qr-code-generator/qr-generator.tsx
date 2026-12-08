"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { ToolHeroBand } from "../tool-hero-band";
import { QRToolHero } from "./qr-tool-hero";
import { QR_TYPES } from "@/tools/utility-tools/qr-code-generate/config";
import { useQRGenerator } from "@/tools/utility-tools/qr-code-generate/use-qr-generator";
import { QRTypePicker } from "./qr-type-picker";
import { QRContentFields } from "./qr-content-fields";
import { QRCustomization } from "./qr-customization";
import { QRPreview } from "./qr-preview";
import styles from "./qr-generator.module.css";

export function QRGenerator() {
  const tool = useQRGenerator();
  const selected = QR_TYPES.find((type) => type.id === tool.type)!;
  return (
    <div className={styles.page}>
      <ToolHeroBand>
        <QRToolHero />
      </ToolHeroBand>
      <div className={styles.shell}>
        <div className={styles.workspace}>
          <form
            className={styles.editor}
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              tool.generate();
            }}
            data-clarity-mask="true"
          >
            <section
              className={styles.contentSection}
              aria-labelledby="qr-content-heading"
            >
              <div className={styles.stepHeading}>
                <span>1</span>
                <h2 id="qr-content-heading">What would you like to share?</h2>
              </div>
              <QRTypePicker selected={tool.type} onSelect={tool.selectType} />
              <p className={styles.typeDescription}>{selected.description}</p>
              <QRContentFields tool={tool} />
            </section>
            <div className={styles.appearanceSection}>
              <div className={styles.stepHeading}>
                <span>2</span>
                <h2>Customize your code</h2>
              </div>
              <QRCustomization tool={tool} />
            </div>
            <div className={styles.generateArea}>
              {tool.error && (
                <p className={styles.error} role="alert" id="qr-error">
                  {tool.error}
                </p>
              )}
              {tool.notice && (
                <p className={styles.success} role="status">
                  {tool.notice}
                </p>
              )}
              <div className={styles.generateActions}>
                <button
                  className={styles.generateButton}
                  type="submit"
                  disabled={tool.logoLoading || tool.busy}
                >
                  <Sparkles size={18} aria-hidden="true" />
                  Generate QR Code
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
                <button
                  className={styles.clearButton}
                  type="button"
                  onClick={tool.clear}
                >
                  Clear all
                </button>
              </div>
            </div>
          </form>
          <QRPreview tool={tool} />
        </div>
        <section className={styles.explainer} aria-labelledby="qr-how-heading">
          <h2 id="qr-how-heading">From an idea to a scan in three steps</h2>
          <div>
            {[
              {
                title: "Choose your content",
                text: "Pick one of eight QR types and enter the details you want to share.",
              },
              {
                title: "Add your own touch",
                text: "Choose colors, adjust the size, or add a small logo. Preview as you go.",
              },
              {
                title: "Download and share",
                text: "Generate your code, save a PNG or SVG, and test it with your phone.",
              },
            ].map((step, index) => (
              <article key={step.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className={styles.faq} aria-labelledby="qr-faq-heading">
          <h2 id="qr-faq-heading">A few helpful answers</h2>
          <details>
            <summary>Will my QR code expire?</summary>
            <p>
              These are static QR codes. They have no service-based expiry and
              do not depend on our servers after downloading. A website or
              service linked in the code still needs to stay available.
            </p>
          </details>
          <details>
            <summary>Can I edit the destination or track scans later?</summary>
            <p>
              The encoded content cannot be changed after downloading. Create a
              new code when your details change. This tool does not offer
              dynamic destinations or scan tracking.
            </p>
          </details>
          <details>
            <summary>Which download format should I use?</summary>
            <p>
              PNG works well for screens and everyday sharing. SVG keeps the QR
              modules sharp when scaled for print. If you add a logo, its
              embedded image remains a raster image.
            </p>
          </details>
          <details>
            <summary>Are my details uploaded or saved?</summary>
            <p>
              The contents and logo stay in your browser and are cleared when
              you leave this page or use Clear all. Tool usage events include
              the QR type, appearance settings, and actions, without the text,
              network credentials, contact details, or logo. See our{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </p>
          </details>
          <details>
            <summary>Why won’t my code scan?</summary>
            <p>
              Try black on white, increase the export size, remove the logo, or
              shorten your content. Keep the blank border intact. Wi-Fi,
              contact, email, and messaging support varies between scanning
              apps, and calls or messages still require your confirmation.
            </p>
          </details>
        </section>
        <Link className={styles.backLink} href="/tools">
          <ArrowLeft size={17} aria-hidden="true" />
          Explore all tools
        </Link>
      </div>
    </div>
  );
}
