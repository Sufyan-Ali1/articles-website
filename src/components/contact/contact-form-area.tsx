import { ContactQueryForm } from "./contact-query-form";
import { formsApiUrl, site } from "@/lib/config";
import styles from "./contact.module.css";

export function ContactFormArea({ email }: { email: string }) {
  return (
    <ContactQueryForm apiUrl={formsApiUrl} siteUrl={site.url} email={email} />
  );
}

export function ContactFormSkeleton() {
  return (
    <div
      className={`${styles.formPanel} ${styles.loading}`}
      role="status"
      aria-label="Loading contact form"
    >
      <div />
      <span />
      <span />
      <span />
      <span />
      <span />
      <p className="sr-only">Loading contact form…</p>
    </div>
  );
}
