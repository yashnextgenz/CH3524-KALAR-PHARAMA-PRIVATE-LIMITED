import React from "react";

/** The grounds of the theme in globals.css, which it does not publish as variables. */
const GROUNDS = { ivory: "#F5F3ED", mist: "#E3E7EC", deep: "#10264A", night: "#0B1730" };
type Ground = keyof typeof GROUNDS;

const DARK: Ground[] = ["deep", "night"];

/**
 * The passage between daylight and dark on the inner pages: a stretch of page
 * with nothing on it, so no words ever sit on a mid-tone. The home page has its
 * own, longer ones, see `Night`. The dark half is marked for the header.
 */
export function Blend({ from, to }: { from: Ground; to: Ground }) {
  return (
    <div
      className="ground-blend flex flex-col"
      style={{ "--from": GROUNDS[from], "--to": GROUNDS[to] } as React.CSSProperties}
      aria-hidden="true"
    >
      <div className="flex-1" data-night={DARK.includes(from) || undefined} />
      <div className="flex-1" data-night={DARK.includes(to) || undefined} />
    </div>
  );
}
