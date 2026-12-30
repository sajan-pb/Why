"use client";

export default function ErrorPage({ reset }) {
  return (
    <div className="state" role="alert">
      This page couldn’t load.
      <button onClick={reset}>Try again</button>
    </div>
  );
}
