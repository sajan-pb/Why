import Link from "next/link";
import { Overpass } from "next/font/google";
import "./globals.css";
import styles from "./layout.module.css";

const overpass = Overpass({ subsets: ["latin"] });

export const metadata = { title: "Why Connected" };

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body className={overpass.className}>
        <header className={styles.header}>
          <nav className={styles.nav}>
            <Link href="/" className={styles.brand}>Why Connected</Link>
            <Link href="/passport">Passport</Link>
          </nav>
        </header>
        <main className={styles.main}>{children}</main>
      </body>
    </html>
  );
}
