"use client";

import React, { useEffect, useRef } from "react";
import { DnaView } from "./dnaView";

/** Puts the scene on the page and takes it away again. See `dnaView.ts`. */
export default function DnaHelixScene({
  containerRef,
  compact,
  still,
  onError,
  onLost,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
  compact: boolean;
  still: boolean;
  /** WebGL is missing, or the scene could not be made. */
  onError: () => void;
  onLost: () => void;
}) {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !frame.current) return;
    let view: DnaView | undefined;
    try {
      view = new DnaView({
        page: containerRef.current,
        frame: frame.current,
        compact,
        still,
        onError,
        onLost,
      });
    } catch {
      onError();
    }
    return () => view?.dispose();
  }, [containerRef, compact, still, onError, onLost]);

  return <div ref={frame} className="h-full w-full" />;
}
