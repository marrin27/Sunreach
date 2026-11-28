// json-io.js
// Shared JSON reader for the Sunreach data generators.
//
// The collection files can be saved by different tools (Compass exports, editors on
// Windows, previous generator runs), so they may carry a UTF-8 BOM, a UTF-16 BOM or CRLF
// endings. Plain JSON.parse() on the raw text fails on a BOM, and the old per-generator
// loaders swallowed that error and silently fell back to "no data" (or to invented ids).
// This reader tolerates all of those encodings and FAILS LOUDLY otherwise.

import fs from 'node:fs';
import path from 'node:path';

export function readJson(filePath) {
  const resolved = path.resolve(process.cwd(), filePath);
  let bytes;
  try {
    bytes = fs.readFileSync(resolved);
  } catch (error) {
    throw new Error(`Cannot read "${filePath}" (resolved to ${resolved}): ${error.message}`);
  }

  const isUtf16Le = bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe;
  const text = (isUtf16Le ? bytes.toString('utf16le') : bytes.toString('utf8')).replace(/^﻿/, '');

  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`"${filePath}" is not valid JSON: ${error.message}`);
  }
}

// Reads a collection file and checks it is a non-empty array.
export function readCollection(filePath) {
  const data = readJson(filePath);
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`"${filePath}" must contain a non-empty JSON array.`);
  }
  return data;
}

// Writes JSON as UTF-8 without BOM, LF endings and 2-space indentation.
export function writeJson(filePath, data) {
  fs.writeFileSync(path.resolve(process.cwd(), filePath), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}
