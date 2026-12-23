/*
 * Asserts the floors that PRODUCT.md promises hold in every vision.
 *
 * The point of a system that permits any aesthetic is that it still owes every
 * consumer a legible baseline. These checks are what stop a theme from trading
 * readability for character: they run over the theme source, so a regression is
 * caught where it is authored rather than after it ships.
 */
import { visionThemes, checkVisionFloors } from "../dist/index.js";

/* The checks live in src/vde-core/floors.ts (contrast maths in contrast.ts), so
 * the build, the portal's floor report and anyone checking a custom vision with
 * `checkVisionFloors` all run the same code. */

const failures = [];
const skipped = [];

for (const vision of visionThemes) {
  const report = checkVisionFloors(vision);
  for (const s of report.skipped) skipped.push(`${vision.id} ${s}`);
  for (const v of report.violations) failures.push(`${vision.id}: ${v.message}`);
}

if (skipped.length > 0) {
  console.log(`Skipped ${skipped.length} non-flat colour pair(s):`);
  for (const s of skipped) console.log(`  - ${s}`);
}

if (failures.length > 0) {
  console.error(`\nDesign floor violations (${failures.length}):`);
  for (const f of failures) console.error(`  x ${f}`);
  process.exit(1);
}

console.log(
  `Design floors OK across ${visionThemes.length} visions (contrast, line-height, tracking, radius, edge, motion).`,
);
