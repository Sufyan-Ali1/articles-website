import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getClassifications } from "@/lib/api/client";
import { HeaderSearch } from "./header-search";
import { Brand } from "@/components/shared/brand";
import { MobileMenu } from "./mobile-menu";
import { DesktopNavigation, NavLink } from "./desktop-navigation";
import styles from "./header.module.css";

export function Logo() {
  return (
    <Link
      prefetch={false}
      href="/"
      className="logo"
      aria-label="Ask and Explore home"
    >
      <Brand />
    </Link>
  );
}

async function CategoryLinks() {
  const categories = await getClassifications("categories").then((items) =>
    items.filter((category) => category.is_active),
  );
  return categories.map((category) => (
    <NavLink key={category.id} href={`/category/${category.slug}`}>
      <span>{category.name}</span>
      <ArrowUpRight size={14} aria-hidden="true" />
    </NavLink>
  ));
}

export function Header() {
  return (
    <header className={`site-header ${styles.header}`}>
      <div className={`header-inner ${styles.inner}`}>
        <Logo />
        <Suspense
          fallback={
            <nav className="desktop-nav" aria-label="Main navigation">
              <Link prefetch={false} href="/">
                Home
              </Link>
              <Link prefetch={false} href="/articles">
                Articles
              </Link>
              <Link prefetch={false} href="/categories">
                Categories
              </Link>
              <Link prefetch={false} href="/tools">
                Tools
              </Link>
              <Link prefetch={false} href="/about">
                About
              </Link>
            </nav>
          }
        >
          <DesktopNavigation>
            <Suspense>
              <CategoryLinks />
            </Suspense>
          </DesktopNavigation>
        </Suspense>
        <MobileMenu>
          <Suspense>
            <CategoryLinks />
          </Suspense>
        </MobileMenu>
        <div className="header-actions">
          <HeaderSearch />
          <Link
            prefetch={false}
            href="/request-article"
            className={styles.requestTopic}
            aria-label="Request a Topic"
          >
            <span className={styles.requestLabel}>Request a Topic</span>
            <span className={styles.requestCompactLabel} aria-hidden="true">
              Request
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
