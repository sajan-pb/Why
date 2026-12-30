"use client";

import { useEffect, useState } from "react";

const key = "why-connected.learned.v1";

function read() {
  try {
    const values = JSON.parse(localStorage.getItem(key) ?? "[]");
    return new Set(Array.isArray(values) ? values.filter(v => typeof v === "string") : []);
  } catch {
    return new Set();
  }
}

export function useLearning() {
  const [learned, setLearned] = useState(null);
  const [unsaved, setUnsaved] = useState(false);
  useEffect(() => {
    const refresh = () => setLearned(read());
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function learn(slug) {
    const next = new Set([...(learned ?? []), ...read(), slug]);
    setLearned(next);
    try {
      localStorage.setItem(key, JSON.stringify([...next]));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  }
  return { learned, learn, unsaved };
}
