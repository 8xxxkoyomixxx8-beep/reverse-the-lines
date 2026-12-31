// Reverse the lines of a file, byte for byte.
//
// The grader starts this program with no arguments. It reads the single
// <id>.in file in MAKEFUN_INPUT_DIR (falling back to /input) and writes
// <id>.out into MAKEFUN_OUTPUT_DIR (falling back to /output).
//
// Only the byte 0x0A (LF) ends a line. A trailing LF ends the last line and
// does not start a further empty one; a last line without a trailing LF is
// still a line and gains one in the answer. Every other byte — CR, NUL,
// BOM, multi-byte characters — is copied exactly as it stands.
//
// Method: read the whole file once, note where each line starts and ends,
// then copy the lines back to front into one pre-sized output buffer and
// write it with a single synchronous write. Nothing is decoded to text, no
// line is ever unshifted onto a list, and the answer is fully written
// before the process ends.

const fs = require("node:fs");
const path = require("node:path");

const LF = 0x0a;

function main() {
  const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const names = fs.readdirSync(inDir).filter((n) => n.endsWith(".in"));
  if (names.length === 0) return;
  const name = names[0];
  const id = name.slice(0, name.length - 3);

  const data = fs.readFileSync(path.join(inDir, name));

  // Line spans: starts[i]..ends[i] is line i without its LF. A file that
  // ends in LF has no span after that LF; an empty file has no spans.
  const starts = [];
  const ends = [];
  let lineStart = 0;
  let nl = data.indexOf(LF);
  while (nl !== -1) {
    starts.push(lineStart);
    ends.push(nl);
    lineStart = nl + 1;
    nl = data.indexOf(LF, lineStart);
  }
  if (lineStart < data.length) {
    starts.push(lineStart);
    ends.push(data.length);
  }

  // The answer is as long as the input, plus one byte when the input does
  // not end in LF (the last line gains its newline).
  let outLength = data.length;
  if (data.length > 0 && data[data.length - 1] !== LF) outLength += 1;

  const out = Buffer.alloc(outLength);
  let pos = 0;
  for (let j = starts.length - 1; j >= 0; j--) {
    const len = ends[j] - starts[j];
    data.copy(out, pos, starts[j], ends[j]);
    pos += len;
    out[pos] = LF;
    pos += 1;
  }

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, id + ".out"), out);
}

main();
