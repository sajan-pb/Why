import { expect, test, vi } from "vitest";
import { parseHN, parseKEV, relevant } from "./feeds.js";
import { publicIPv4 } from "./fetch.js";
import { ingest } from "./ingest.js";
import { GET } from "../../app/api/cron/ingest/route.js";

const hit = {
  title: "OpenWrt 25.12.7 fixes critical vulnerability", points: 20,
  created_at: "2026-12-29T08:00:00Z", url: "https://example.org/report",
};
const hn = () => parseHN({ hits: [hit, { ...hit, url: hit.url + "#top" }] });
const kev = () => parseKEV({ vulnerabilities: [{
  cveID: "CVE-2026-149358", vulnerabilityName: "Test entry", dateAdded: "2026-12-29",
}] });

test("HN enforces the threshold, usable URLs and dates", () => {
  const hits = [hit, { ...hit, points: 19 }, { ...hit, created_at: "bad" },
    ...["javascript:void(0)", "https://localhost/", "https://127.0.0.1/", null].map(url => ({ ...hit, url }))];
  expect(parseHN({ hits })).toEqual([expect.objectContaining({ url: hit.url, sourceName: "example.org" })]);
});
test.each(["job security", "food security", "breach of contract", "wallet fashion",
  "social security accounts", "crypto price prediction", "vulnerability benchmark"])("rejects %s", title => {
  expect(relevant(title)).toBe(false);
});
test.each(["crypto theft", "bitcoin wallet drained", "malware", "data breach"])("accepts %s", title => {
  expect(relevant(title)).toBe(true);
});
test("KEV uses the catalog record and date added", () => {
  expect(kev()[0].url).toContain("field_cve=CVE-2026-149358");
  expect(kev()[0].publishedAt.toISOString()).toBe("2026-12-29T00:00:00.000Z");
  expect(parseKEV({ vulnerabilities: [null, {}] })).toEqual([]);
});
test("private and local DNS answers are blocked", () => {
  for (const ip of ["127.0.0.1","10.0.0.1","172.16.1.1","192.168.1.1","169.254.169.254","::1"]) {
    expect(publicIPv4(ip)).toBe(false);
  }
  expect(publicIPv4("1.1.1.1")).toBe(true);
});

function collection() {
  const urls = new Set();
  return {
    urls, createIndex: vi.fn(),
    bulkWrite(ops) {
      const before = urls.size;
      for (const { updateOne } of ops) {
        expect(updateOne.upsert).toBe(true);
        expect(updateOne.filter.url).toBe(updateOne.update.$setOnInsert.url);
        urls.add(updateOne.filter.url);
      }
      return { upsertedCount: urls.size - before };
    },
  };
}

test("running twice inserts each distinct URL once", async () => {
  const db = collection();
  const first = await ingest(db, [hn, kev]);
  expect(db.createIndex).toHaveBeenCalledWith({ url: 1 }, { unique: true });
  expect(first.hn.checked).toBe(1);
  const second = await ingest(db, [hn, kev]);
  expect(second.hn.inserted + second.kev.inserted).toBe(0);
  expect(db.urls.size).toBe(2);
});
test.each([0, 1])("feed %i failing does not stop the other", async index => {
  const feeds = [hn, kev];
  feeds[index] = () => { throw new Error("offline"); };
  const db = collection();
  const result = await ingest(db, feeds);
  expect(result.hn.ok).toBe(index !== 0);
  expect(result.kev.ok).toBe(index !== 1);
  expect(db.urls.size).toBe(1);
});
test("cron rejects missing, incorrect and unconfigured credentials", async () => {
  try {
    for (const [secret, value] of [["test", ""], ["test", "Bearer fail"], ["", "Bearer "], [undefined, "Bearer undefined"]]) {
      vi.stubEnv("CRON_SECRET", secret);
      const request = new Request("http://localhost/api/cron/ingest", { headers: { authorization: value } });
      expect((await GET(request)).status).toBe(401);
    }
  } finally {
    vi.unstubAllEnvs();
  }
});
