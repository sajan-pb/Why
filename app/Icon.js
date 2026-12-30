const paths = {
  arrow: "M3 12h17m-7-7 7 7-7 7",
  back: "M21 12H4m7-7-7 7 7 7",
  external: "M5 19 19 5M6 5h13v13",
  close: "M5 5l14 14M19 5 5 19",
  passport: "M5 2h13a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5zM5 2H4v20h1M8 10a4 4 0 1 0 8 0 4 4 0 1 0-8 0M8 10h8m-4-4q-3 4 0 8 3-4 0-8M9 18h6",
  stories: "M3 4h18v16H3zM8 4v16M12 9h5m-5 5h5",
  news: "M6 19V4h15v14q0 2-2 2H5q-2 0-2-2V8h3m4 0h7m-7 4h7m-7 4h4",
  shield: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6",
  check: "M4 12l5 5L20 6",
  path: "M2 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M8 6h9a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h9m0 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  replay: "M4 9a9 9 0 1 1 0 6M4 3v6h6m0 0v6l5-3z",
  pointer: "M4 3l6 18 3-7 7-3zM13 14l7 7",
};
export default function Icon({ name }) {
  return (
    <svg aria-hidden="true" width="var(--icon)" height="var(--icon)" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
