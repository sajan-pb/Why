"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";
import styles from "./layout.module.css";

export default function Header() {
  const path = usePathname();
  return (
    <header className={styles.header}>
      <nav aria-label="Main">
        <Link className={styles.logo} href="/">
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <path d="M7 7v5q0 6 6 6h10q6 0 6-6V7M18 18v12" stroke="currentColor" fill="none" strokeWidth="3"/>
            <circle cx="7" cy="6" r="5" fill="currentColor"/>
            <circle cx="29" cy="6" r="5" fill="var(--attack)"/>
            <circle cx="18" cy="30" r="4" fill="var(--panel)" stroke="currentColor" strokeWidth="3"/>
          </svg>
          Why Connected
        </Link>
        <Link href="/" aria-current={path === "/" ? "page" : undefined}><Icon name="stories"/>Stories</Link>
        <Link href="/passport" aria-current={path === "/passport" ? "page" : undefined}><Icon name="passport"/>Passport</Link>
      </nav>
    </header>
  );
}
