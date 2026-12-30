function normalize(value) {
  return value.replace(/\s+/gu, " ").trim();
}

export function checkEvidence(sourceText, evidence) {
  const quote = normalize(evidence.quote);
  if (evidence.kind === "source" && quote && normalize(sourceText).includes(quote)) {
    return { kind: "source", quote };
  }
  return { kind: "ai", quote: "" };
}
