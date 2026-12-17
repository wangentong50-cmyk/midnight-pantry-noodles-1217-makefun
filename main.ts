import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Midnight pantry rescue: a 12-minute peanut-chili noodle bowl built entirely
// from cupboard staples, with exact ratios so a half-asleep cook never guesses.
const ENTRY = `Midnight Peanut-Chili Noodles (1 bowl, 12 min)
Ingredients: 90 g spaghetti; 2 Tbsp peanut butter; 1 Tbsp soy sauce; 2 tsp rice vinegar or lime; 1 tsp sugar; 1-2 tsp chili crisp; 1 garlic clove, grated; 1/2 tsp sesame oil; handful of frozen peas; 1 egg (optional).
Method:
1. Boil water with 1 tsp salt per litre. Cook spaghetti 1 minute shy of packet time; add peas for the last 60 seconds.
2. Meanwhile whisk peanut butter, soy, vinegar, sugar, chili and garlic in your eating bowl until stiff.
3. Whisk in hot noodle water 1 Tbsp at a time (about 3 Tbsp) until glossy like cream.
4. Drain, saving a mug of water. Toss noodles/peas in sauce 30 seconds; loosen with 1-2 tsp water if clumping. Add sesame oil.
5. Optional: fry egg in same pan 2 minutes, yolk runny, lay on top.
Pro tip: sauce should look slightly too thin before noodles go in - starch tightens it in 20 seconds. If it seizes, never add oil; add hot water a teaspoon at a time.`;

function validate(text: string): void {
  // Gate: UTF-8 text of 1-1000 characters; the brief asks for 600-950.
  const chars = [...text].length;
  if (chars < 600 || chars > 950) {
    throw new Error(`entry must be 600-950 characters, got ${chars}`);
  }
  if (text.trim().length === 0) throw new Error("entry is only white space");
  // A recipe card must be multi-line and carry every required section.
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  if (lines.length < 6) throw new Error(`card needs several lines, got ${lines.length}`);
  for (const section of ["Ingredients:", "Method:", "Pro tip:"]) {
    if (!text.includes(section)) throw new Error(`missing section: ${section}`);
  }
  // Exact ratios and timed steps are what make the card cookable at midnight.
  if (!/\d+\s?(g|Tbsp|tsp|minute|seconds)/.test(text)) {
    throw new Error("no exact quantities or timings found");
  }
  for (const step of ["1.", "2.", "3.", "4."]) {
    if (!text.includes(`\n${step} `)) throw new Error(`missing step ${step}`);
  }
}

// Structural margin check: keep real headroom under the 1000-character gate
// so a trailing newline can never push a valid card over the cap.
function checkMargin(text: string, gateCap: number): void {
  const chars = [...text].length;
  if (gateCap - chars < 40) {
    throw new Error(`only ${gateCap - chars} chars of margin under the ${gateCap} gate`);
  }
}

validate(ENTRY);
checkMargin(ENTRY, 1000);
const out = process.env.ENTRY_OUT ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, ENTRY + "\n", { encoding: "utf8", mode: 0o644 });
chmodSync(out, 0o644);
console.log(`wrote ${[...ENTRY].length} chars to ${out}`);
