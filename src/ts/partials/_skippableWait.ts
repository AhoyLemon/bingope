export interface SkippableWait {
  /** Resolves after `ms`, or straight away once skipped. */
  wait(ms: number): Promise<void>;
  /** Ends the current wait and every later one, until `reset`. */
  skip(): void;
  reset(): void;
}

/** A run of pauses the player can cut short, like the bingo line drawing. */
export function createSkippableWait(): SkippableWait {
  let skipped = false;
  let endCurrentWait: (() => void) | null = null;

  return {
    wait(ms) {
      if (skipped) return Promise.resolve();

      return new Promise((resolve) => {
        const timer = setTimeout(resolve, ms);
        endCurrentWait = () => {
          clearTimeout(timer);
          resolve();
        };
      });
    },
    skip() {
      skipped = true;
      endCurrentWait?.();
      endCurrentWait = null;
    },
    reset() {
      skipped = false;
      endCurrentWait = null;
    },
  };
}
