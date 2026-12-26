import React from "react";
import { Ambient } from "@/components/ambient/Ambient";
import type { SceneName } from "@/components/ambient/scenes";

/**
 * A stretch of dark ground. `dusk` and `dawn` add the passage from and to
 * daylight as part of the page itself, so no text ever sits on a mid-tone.
 * Each names the camera shot that plays there, see `dnaChoreography.ts`.
 * `ambient` names its light, see `ambient/scenes.ts`.
 * The molecule and the header read these regions to choose their own tone.
 */
export function Night({
  children,
  dusk,
  dawn,
  ambient,
}: {
  children: React.ReactNode;
  dusk?: string;
  dawn?: string;
  ambient: SceneName;
}) {
  return (
    <div data-night className="on-dark relative text-ivory">
      <div className="absolute inset-0 flex flex-col" aria-hidden="true">
        {dusk && <div data-passage="dusk" className="ground-dusk h-(--fade) shrink-0" />}
        <div className="ground-night -my-px flex-1" />
        {dawn && <div data-passage="dawn" className="ground-dawn h-(--fade) shrink-0" />}
      </div>
      <Ambient scene={ambient} top={dusk ? "passage" : "cut"} bottom={dawn ? "passage" : "soft"} />
      {dusk && <Passage pose={dusk} />}
      {children}
      {dawn && <Passage pose={dawn} />}
    </div>
  );
}

/** The empty stretch itself. On small screens it is where the molecule is seen. */
function Passage({ pose }: { pose: string }) {
  return (
    <div
      data-dna-scene={pose}
      data-dna-window
      className="h-(--fade)"
      aria-hidden="true"
    />
  );
}

/** Small screens only: an opening between blocks of copy for the molecule. */
export function MoleculeWindow({ pose = "window" }: { pose?: string }) {
  return (
    <div
      data-dna-scene={pose}
      data-dna-window
      className="h-[46svh] lg:hidden"
      aria-hidden="true"
    />
  );
}
