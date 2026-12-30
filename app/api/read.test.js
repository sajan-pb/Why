import { beforeEach, expect, test, vi } from "vitest";
import { getDb } from "../../lib/db.js";
import { prepare } from "../../seed/prepare.js";
import { cases } from "../../seed/data.js";
import { GET as stories } from "./stories/route.js";
import { GET as detail } from "./stories/[slug]/route.js";
import { GET as concepts } from "./concepts/route.js";
import { GET as health } from "./health/route.js";

vi.mock("../../lib/db.js", () => ({ getDb: vi.fn() }));
const { story, concepts: lessons } = prepare(cases[0]);
const privateData = { sourceText: "PRIVATE_BODY_SENTINEL" };
const one = (slug = story.slug) => detail(null, { params: Promise.resolve({ slug }) });
const query = value => concepts(new Request("http://localhost/api/concepts?slugs=" + value));
const findOne = vi.fn();
const find = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
  // Return private fields even when MongoDB would have projected them out.
  findOne.mockResolvedValue({ ...story, ...privateData });
  find.mockImplementation(filter => ({
    toArray: async () => [{ ...(filter.status ? story : lessons[0]), ...privateData }],
  }));
  getDb.mockResolvedValue({
    collection: () => ({ find, findOne }),
    command: async () => privateData,
  });
});

test.each([
  ["stories", stories],
  ["story", () => one()],
  ["concepts", () => query(lessons[0].slug)],
  ["health", health],
])("%s never exposes sourceText or its value", async (_, call) => {
  for (const status of [200, 503]) {
    if (status === 503) getDb.mockRejectedValue(new Error(JSON.stringify(privateData)));
    const response = await call();
    expect(response.status).toBe(status);
    expect(await response.text()).not.toMatch(/sourceText|PRIVATE_BODY_SENTINEL/);
  }
});

test("public queries exclude hidden stories and sort newest first", async () => {
  const status = { $in: ["draft", "verified"] };
  await stories();
  expect(find.mock.calls[0][0]).toEqual({ status });
  expect(find.mock.calls[0][1].sort).toEqual({ publishedAt: -1, slug: 1 });
  expect(find.mock.calls[0][1].projection).not.toHaveProperty("sourceText");
  findOne.mockResolvedValue(null);
  expect((await one()).status).toBe(404);
  expect(findOne.mock.calls[0][0]).toEqual({ status, slug: story.slug });
});

test("invalid slugs fail before database access", async () => {
  expect((await one("!")).status).toBe(400);
  expect((await query("a,,b")).status).toBe(400);
  expect((await query("")).status).toBe(400);
  expect(getDb).not.toHaveBeenCalled();
});
