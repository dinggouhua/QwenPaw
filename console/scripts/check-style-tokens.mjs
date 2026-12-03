#!/usr/bin/env node
/**
 * Reports hard-coded style values that should use `--app-*` tokens instead.
 *
 * Scope: .less and .css files under console/src (tokens live in styles/tokens.css).
 * This is a baseline tool for #2 — it does not fail the build yet; once the
 * backlog is burned down, wire `--max` into CI so the count can only go down.
 *
 * Usage:
 *   node scripts/check-style-tokens.mjs
 *   node scripts/check-style-tokens.mjs --max 900
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = fileURLToPath(new URL("../src", import.meta.url));
const EXTS = new Set([".less", ".css"]);
const ALLOW = [
  /src\/styles\/tokens\.css$/, // the token source itself
  /monaco/i,
  /vendor/i,
];

const RULES = [
  ["hex-color", /#[0-9a-fA-F]{3,8}\b/g],
  ["rgb-literal", /\brgba?\(/g],
  ["radius-px", /border-radius:\s*[^;]*?\b\d{1,2}px/g],
  ["shadow-literal", /box-shadow:\s*[^;]*(?:rgba?\(|#[0-9a-fA-F]{3,8})/g],
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) walk(path, out);
    else if (EXTS.has(name.slice(name.lastIndexOf(".")))) out.push(path);
  }
  return out;
}

function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
}

const files = walk(SRC).filter((f) => !ALLOW.some((re) => re.test(f)));
const totals = Object.fromEntries(RULES.map(([name]) => [name, 0]));
const perFile = [];

for (const file of files) {
  const text = stripComments(readFileSync(file, "utf8"));
  let hits = 0;
  for (const [name, re] of RULES) {
    const count = (text.match(re) || []).length;
    totals[name] += count;
    hits += count;
  }
  if (hits) perFile.push([relative(SRC, file), hits]);
}

const total = Object.values(totals).reduce((a, b) => a + b, 0);
console.log(`Style token drift — ${total} hits across ${perFile.length}/${files.length} files`);
for (const [name, count] of Object.entries(totals)) console.log(`  ${name.padEnd(15)} ${count}`);
perFile.sort((a, b) => b[1] - a[1]);
for (const [file, hits] of perFile.slice(0, 10)) console.log(`  ${String(hits).padStart(5)}  ${file}`);

const maxArg = process.argv.find((a) => a.startsWith("--max="));
if (maxArg) {
  const max = Number(maxArg.split("=")[1]);
  if (Number.isFinite(max) && total > max) {
    console.error(`\nFAIL: ${total} > --max=${max}`);
    process.exit(1);
  }
}
