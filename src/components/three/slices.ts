/** Lets the browser paint, scroll and answer taps before going on. */
export function breathe(): Promise<void> {
  const { scheduler } = window as { scheduler?: { yield?: () => Promise<void> } };
  if (scheduler?.yield) return scheduler.yield();
  return new Promise((resolve) => setTimeout(resolve));
}

/** Runs work that pauses with `yield`, with a breath at each pause. */
export async function inSlices(work: Iterator<void>, alive: () => boolean) {
  while (alive() && !work.next().done) await breathe();
}
