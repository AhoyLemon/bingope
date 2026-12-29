import { expect, test } from "bun:test";
import fs from "fs";
import path from "path";

const read = (file: string) =>
  fs.readFileSync(path.join(import.meta.dir, "../src", file), "utf8");

const cardTemplate = read("pug/card.pug");
const vueSource = read("ts/partials/_vue.ts");
const variables = read("scss/abstracts/_variables.scss");

/** A color variable's hex value, following one variable pointing at another. */
function color(name: string): string {
  const value = variables.match(
    new RegExp(`^\\$${name}:\\s*([^;]+);`, "m"),
  )?.[1];
  if (!value) throw new Error(`No $${name} in _variables.scss`);
  return value.startsWith("$") ? color(value.slice(1)) : value;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(color(a)), luminance(color(b))].sort(
    (x, y) => y - x,
  );
  return (light! + 0.05) / (dark! + 0.05);
}

test("the focus ring shows up on everything it lands on", () => {
  expect(contrast("focus-ring", "page-paper")).toBeGreaterThanOrEqual(3);
  expect(contrast("focus-ring", "paper")).toBeGreaterThanOrEqual(3);
  expect(contrast("focus-ring-on-navy", "navy")).toBeGreaterThanOrEqual(3);
});

test("the bingo celebration turns the squares off out loud and takes focus", () => {
  expect(cardTemplate).toContain(":aria-disabled=\"celebrating ? 'true'");
  expect(cardTemplate).toContain("'is-shown': revealingBingo");
  expect(cardTemplate).toContain('ref="celebration"');
  expect(vueSource).toContain("this.$refs.celebration?.focus(");
  expect(vueSource).toContain("markOrigin?.focus(");
  expect(vueSource).toContain("Your card is paused until you continue.");
  expect(vueSource).toContain('document.addEventListener("keydown"');
});

test("the mark button's label and focus ring are readable on its blue", () => {
  expect(contrast("navy", "blue")).toBeGreaterThanOrEqual(4.5);
});

test("small green text and the play link are readable on the page", () => {
  expect(contrast("green-strong", "page-paper")).toBeGreaterThanOrEqual(4.5);
  expect(contrast("navy", "page-paper")).toBeGreaterThanOrEqual(4.5);
});
