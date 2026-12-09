import { CookieSettingsButton } from "@/components/analytics/cookie-settings-button";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Mail, Search } from "lucide-react";
import { getClassifications } from "@/lib/api/client";
import { site } from "@/lib/config";
import { NewsletterForm } from "@/components/shared/newsletter-form";
import { Brand } from "@/components/shared/brand";
import styles from "./footer.module.css";

async function FooterTopics() {
  const [categoryItems, typeItems] = await Promise.all([
    getClassifications("categories"),
    getClassifications("article-types"),
  ]);
  const categories = categoryItems
    .filter((category) => category.is_active && !category.parent_id)
    .slice(0, 3);
  const types = typeItems
    .filter(
      (type) =>
        type.is_active &&
        /review|guide|tutorial/i.test(`${type.name} ${type.slug}`),
    )
    .slice(0, 2);
  return (
    <>
      {categories.map((category) => (
        <Link
          prefetch={false}
          key={category.id}
          href={`/category/${category.slug}`}
        >
          {category.name}
        </Link>
      ))}
      {types.map((type) => (
        <Link
          prefetch={false}
          key={type.id}
          href={`/articles?article_type=${type.slug}`}
        >
          {type.name}
        </Link>
      ))}
      {!categories.length && !types.length && (
        <Link prefetch={false} href="/categories">
          Explore all topics
        </Link>
      )}
    </>
  );
}
async function CopyrightYear() {
  return new Date().getUTCFullYear();
}
export function Footer() {
  return (
    <footer className={`site-footer ${styles.footer}`}>
      <div className={styles.shell}>
        <div className={styles.columns}>
          <div className={styles.brandColumn}>
            <Link
              prefetch={false}
              href="/"
              className={styles.brand}
              aria-label="Ask and Explore home"
            >
              <Brand />
            </Link>
            <p>Discover More. Learn Every Day.</p>
            <p>
              Ask &amp; Explore publishes technology guides, car buying advice,
              product comparisons, digital safety tips, travel planning
              information, and practical lifestyle articles to help readers
              understand everyday decisions.
            </p>
            <div
              className={styles.utilityLinks}
              aria-label="More from Ask and Explore"
            >
              <Link
                prefetch={false}
                href="/about"
                aria-label="About the publication"
                title="About the publication"
              >
                <BookOpen size={16} />
              </Link>
              <Link
                prefetch={false}
                href="/contact"
                aria-label="Contact Ask and Explore"
                title="Contact Ask and Explore"
              >
                <Mail size={16} />
              </Link>
              <Link
                prefetch={false}
                href="/search"
                aria-label="Search the publication"
                title="Search the publication"
              >
                <Search size={16} />
              </Link>
              <Link
                prefetch={false}
                href="/request-article"
                aria-label="Request an article"
                title="Request an article"
              >
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
          <nav className={styles.linkColumn} aria-label="Footer quick links">
            <h2>Quick Links</h2>
            <Link prefetch={false} href="/">
              Home
            </Link>
            <Link prefetch={false} href="/articles">
              All Articles
            </Link>
            <Link prefetch={false} href="/categories">
              Categories
            </Link>
            <Link prefetch={false} href="/tools">
              Tools
            </Link>
            <Link prefetch={false} href="/contact">
              Contact
            </Link>
          </nav>
          <nav className={styles.linkColumn} aria-label="Footer popular topics">
            <h2>Explore Topics</h2>
            <Suspense
              fallback={
                <Link prefetch={false} href="/categories">
                  Explore all topics
                </Link>
              }
            >
              <FooterTopics />
            </Suspense>
          </nav>
          <div className={styles.newsletterColumn}>
            <h2>Stay in Touch</h2>
            <p>
              Sign up to receive new articles and practical guides by email.
            </p>
            <NewsletterForm compact label="Footer newsletter signup" />
          </div>
        </div>
        <div className={styles.bottom}>
          <span>
            ©{" "}
            <Suspense>
              <CopyrightYear />
            </Suspense>{" "}
            {site.name}. All rights reserved.
          </span>
          <nav aria-label="Footer legal links">
            <Link prefetch={false} href="/about">
              About
            </Link>
            <Link prefetch={false} href="/authors/editorial-team">
              Editorial Team
            </Link>
            <Link prefetch={false} href="/privacy">
              Privacy
            </Link>
            <CookieSettingsButton />
            <Link prefetch={false} href="/terms">
              Terms
            </Link>
            <Link prefetch={false} href="/disclaimer">
              Disclosures
            </Link>
            <Link prefetch={false} href="/contact">
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
