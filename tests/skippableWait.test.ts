import { expect, test } from "bun:test";
import { createSkippableWait } from "../src/ts/partials/_skippableWait";

const settled = (promise: Promise<void>) =>
  Promise.race([
    promise.then(() => true),
    new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 20)),
  ]);

test("a wait runs its full time when nobody skips it", async () => {
  const reveal = createSkippableWait();

  expect(await settled(reveal.wait(200))).toBe(false);
  expect(await settled(reveal.wait(1))).toBe(true);
});

test("skipping ends the current wait and the ones after it", async () => {
  const reveal = createSkippableWait();
  const current = reveal.wait(10_000);
  reveal.skip();

  expect(await settled(current)).toBe(true);
  expect(await settled(reveal.wait(10_000))).toBe(true);
});

test("skipping before the first wait still counts, and reset clears it", async () => {
  const reveal = createSkippableWait();
  reveal.skip();
  expect(await settled(reveal.wait(10_000))).toBe(true);

  reveal.reset();
  expect(await settled(reveal.wait(200))).toBe(false);
});
