import { expect, test } from "vitest";
import { cases } from "../seed/data.js";
import { prepare } from "../seed/prepare.js";
import { stoppedSteps } from "./chain.js";

const ronin = prepare(cases.find(c => c.slug === "ronin-2022")).story;
const skip = "skip-offer-download";
const revoke = "remove-delegation";
const downstream = ["spyware-entry", "validator-takeover", "dao-signature", "ronin-loss"];

test("Ronin requires both branches, with either defense sufficient to stop the loss", () => {
  expect(ronin.nodes.find(n => n.id === "ronin-loss").needs).toBe("all");
  expect(stoppedSteps(ronin, [skip])).toEqual(new Set(downstream));
  expect(stoppedSteps(ronin, [revoke])).toEqual(new Set(["dao-signature", "ronin-loss"]));
  expect(stoppedSteps(ronin, [skip, revoke])).toEqual(new Set(downstream));
  expect(stoppedSteps(ronin, [])).toEqual(new Set());
});

test("any survives one missing input but stops when both paths close", () => {
  const story = { ...ronin, nodes: ronin.nodes.map(n => ({ ...n, needs: "any" })) };
  expect(stoppedSteps(story, [revoke])).toEqual(new Set(["dao-signature"]));
  expect(stoppedSteps(story, [skip])).toEqual(new Set(downstream));
});

test.each(cases)("each $slug defense stops the final outcome independent of edge order", item => {
  const { story } = prepare(item);
  const outcome = item.attack.at(-1)[0];
  for (const [id] of item.defenses) {
    const stopped = stoppedSteps({ ...story, edges: [...story.edges].reverse() }, [id]);
    expect(stopped.has(outcome)).toBe(true);
    expect(stopped.has(id)).toBe(false);
  }
  expect(stoppedSteps(story, [])).toEqual(new Set());
});
