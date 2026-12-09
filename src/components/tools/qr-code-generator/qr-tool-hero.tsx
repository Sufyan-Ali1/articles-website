import Link from "next/link";
import { CheckCircle2, House, QrCode } from "lucide-react";
import styles from "./qr-generator.module.css";

export function QRToolHero() {
  return (
    <>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link prefetch={false} href="/">
          <House size={15} aria-hidden="true" />
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link prefetch={false} href="/tools">
          Tools
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">QR Code Generator</span>
      </nav>
      <header className={styles.hero}>
        <div className={styles.heroIdentity}>
          <span className={styles.heroIcon}>
            <QrCode size={29} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div>
            <h1>Free QR Code Generator</h1>
            <p className={styles.heroDescription}>
              Create custom QR codes online for website links, text, Wi-Fi,
              contacts, WhatsApp, and more. Personalize your QR code with
              colors, size, and a logo, then download it for free in PNG or SVG
              format.
            </p>
          </div>
        </div>
        <div className={styles.benefits}>
          <span>
            <CheckCircle2 size={14} aria-hidden="true" />
            No sign-up required
          </span>
          <span>
            <CheckCircle2 size={14} aria-hidden="true" />
            Free PNG and SVG downloads
          </span>
          <span>
            <CheckCircle2 size={14} aria-hidden="true" />
            No built-in expiration date
          </span>
        </div>
      </header>
    </>
  );
}
