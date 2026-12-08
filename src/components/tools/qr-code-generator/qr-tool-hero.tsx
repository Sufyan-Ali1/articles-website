import Link from "next/link";
import { CheckCircle2, House, QrCode } from "lucide-react";
import styles from "./qr-generator.module.css";

export function QRToolHero() {
  return (
    <>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/">
          <House size={15} aria-hidden="true" />
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/tools">Tools</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">QR Code Generator</span>
      </nav>
      <header className={styles.hero}>
        <span className={styles.eyebrow}>
          <QrCode size={15} aria-hidden="true" />
          Free online tool
        </span>
        <h1>A small code. So many possibilities.</h1>
        <p>
          Create a QR code for your website, Wi-Fi, contact details, and more.
          <br className={styles.desktopBreak} /> Customize it, download it, and
          share it in seconds.
        </p>
        <div className={styles.benefits}>
          <span>
            <CheckCircle2 size={15} aria-hidden="true" />
            No sign-up
          </span>
          <span>
            <CheckCircle2 size={15} aria-hidden="true" />
            Free PNG &amp; SVG
          </span>
          <span>
            <CheckCircle2 size={15} aria-hidden="true" />
            Made in your browser
          </span>
        </div>
      </header>
    </>
  );
}
