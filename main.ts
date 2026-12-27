import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const line: string =
  "'Mr. Brightside' by The Killers has been on repeat in my headphones for six years; at 'coming out of my cage' I sit up like a man with a nemesis and hit replay before it even ends.";

const MAX_LENGTH = 200;
// Topic beats that must appear, in order: the song, the repeat habit,
// the exact lyric moment, and the replay it triggers.
const beats: string[] = [
  "Mr. Brightside",
  "on repeat in my headphones",
  "coming out of my cage",
  "hit replay",
];

function validate(text: string): void {
  if (text.length < 1 || text.length > MAX_LENGTH) {
    throw new Error(`line must be 1-${MAX_LENGTH} chars, got ${text.length}`);
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("line must be a single line");
  }
  if (!/^[\x20-\x7e]+$/.test(text)) {
    throw new Error("line must be printable ASCII only");
  }
  if (text.includes("  ")) {
    throw new Error("line must not contain double spaces");
  }
  if (text !== text.trim()) {
    throw new Error("line must not have leading or trailing space");
  }
  if (!/[.!?]$/.test(text)) {
    throw new Error("line must end with punctuation");
  }
  let cursor = -1;
  for (const beat of beats) {
    const at = text.indexOf(beat, cursor + 1);
    if (at === -1) {
      throw new Error(`missing or out-of-order topic beat: ${beat}`);
    }
    cursor = at;
  }
  // The song title and the quoted lyric each need a closing quote, and the
  // "longest on repeat" claim needs its concrete duration, not a vague one.
  const quoteCount = text.split("'").length - 1;
  if (quoteCount !== 4) {
    throw new Error(`expected 4 single quotes (title + lyric), got ${quoteCount}`);
  }
  if (!/\bfor (one|two|three|four|five|six|seven|eight|nine|ten|\d+) years\b/.test(text)) {
    throw new Error("line must state how long the song has been on repeat");
  }
  if (Buffer.byteLength(text, "utf8") !== text.length) {
    throw new Error("line byte length must equal char length (pure ASCII)");
  }
  // One line, but it still has to carry the full story: title, habit,
  // lyric moment and replay need a minimum word count to land.
  const words = text.split(" ").length;
  if (words < 25 || words > 40) {
    throw new Error(`line must be 25-40 words, got ${words}`);
  }
}

validate(line);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
const payload = Buffer.from(line + "\n", "utf8");
writeFileSync(outPath, payload);

const readBack = readFileSync(outPath);
if (!readBack.equals(payload)) {
  throw new Error("entry.txt read-back does not match written bytes");
}

console.log(line);
