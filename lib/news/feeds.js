import { isIP } from "node:net";
import { z } from "zod";
import { newsSchema } from "../schemas.js";
import { fetchFeed } from "./fetch.js";

const minimum = 20;
const terms = ["security", "breach", "malware", "ransomware", "vulnerability", "crypto", "bitcoin", "wallet"];
const topic = /\b(cybersecurity|infosec|ransomware|malware|spyware|backdoor|phishing|zero.day|cve-\d+|vulnerabilit(?:y|ies)|data (?:leak|breach)|breached|hacked|hijacked|supply.chain attack|remote code execution|authentication bypass|passwords?|passkeys?)\b/i;
const context = /\b(crypto|cryptocurrency|bitcoin|ethereum|blockchain|stablecoins?|defi|security|wallet|breach)\b/i;
const technical = /\b(incident|exploit|attacks?|patch|leaks?|vulnerability|theft|hack|hackers|scams?|stolen|steal|stole|keys|database|data|users?|accounts?|encryption|credentials|flaws?|vulnerable|drained|robbery)\b/i;
const offTopic = /\b(benchmark|privacy policy|facial recognition|social security|national security|homeland security|job security|food security|airport security|security guards?|security clearance|show hn|ask hn|launch hn|hiring|price prediction|price target|all.time high|market cap|price forecast)\b/i;

export function relevant(title) {
  return !offTopic.test(title) && (topic.test(title) || (context.test(title) && technical.test(title)));
}

function article(value) {
  const url = URL.parse(value);
  if (!url || !["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
  const host = url.hostname.replace(/\.$/, "");
  if (!host.includes(".") || isIP(host) || host.startsWith("[") || /\.(localhost|internal|local)$/.test(host)) return null;
  url.hash = "";
  return url;
}

const hit = z.object({
  title: z.string().trim().min(1).max(500), url: z.string(),
  points: z.number().min(minimum), created_at: z.iso.datetime({ offset: true }),
});
const kev = z.object({
  cveID: z.string().regex(/^CVE-\d{4}-\d{4,}$/),
  vulnerabilityName: z.string().trim().min(1).max(500), dateAdded: z.iso.date(),
});

export function parseHN(payload) {
  return z.array(z.unknown()).parse(payload?.hits).flatMap(raw => {
    const row = hit.safeParse(raw);
    if (!row.success || !relevant(row.data.title)) return [];
    const link = article(row.data.url);
    if (!link) return [];
    return [newsSchema.parse({
      url: link.href, title: row.data.title, sourceName: link.hostname.replace(/^www\./, ""),
      publishedAt: new Date(row.data.created_at), kind: "hn",
    })];
  });
}

export function parseKEV(payload) {
  return z.array(z.unknown()).parse(payload?.vulnerabilities).flatMap(raw => {
    const row = kev.safeParse(raw);
    if (!row.success) return [];
    const { cveID, dateAdded, vulnerabilityName } = row.data;
    return [newsSchema.parse({
      url: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog?field_cve=" + cveID,
      title: vulnerabilityName, sourceName: "CISA KEV", kind: "kev", publishedAt: new Date(dateAdded),
    })];
  });
}

export async function hackerNews() {
  const results = await Promise.allSettled(terms.map(async query => {
    const url = new URL("https://hn.algolia.com/api/v1/search_by_date");
    url.search = new URLSearchParams({ query, tags: "story", restrictSearchableAttributes: "title",
      numericFilters: "points>=" + minimum, hitsPerPage: "40" });
    return parseHN(await fetchFeed(url));
  }));
  const hits = results.flatMap(r => r.status === "fulfilled" ? r.value : []);
  if (!hits.length) throw new Error("No usable Hacker News results");
  return hits;
}

export async function cisa() {
  const url = new URL("https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json");
  return parseKEV(await fetchFeed(url));
}
