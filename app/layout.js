import { Doto, Geist, Space_Mono } from "next/font/google";
import "./globals.css";
import Header from "./Header";

const doto = Doto({ subsets: ["latin"], axes: ["ROND"], variable: "--doto" });
const geist = Geist({ subsets: ["latin"], variable: "--geist" });
const mono = Space_Mono({ subsets: ["latin"], weight: "400", variable: "--mono" });

export const metadata = { title: "Why Connected" };

export default function Layout({ children }) {
  return (
    <html lang="en" className={`${doto.variable} ${geist.variable} ${mono.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}
