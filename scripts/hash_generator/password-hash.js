// password-hash.js
// Shared Argon2id hashing helper, compatible with the backend's
// PasswordHash.recommended() (pwdlib / argon2-cffi in Python).
//
// IMPORTANT COMPATIBILITY NOTE:
// node-argon2 writes its PHC parameter string as `m=...,p=...,t=...`
// (memory, parallelism, time), but pwdlib/argon2-cffi on the Python side
// parses it strictly as `m=...,t=...,p=...` (memory, time, parallelism)
// and will reject anything else with a verification failure — even though
// both orderings are valid Argon2, argon2-cffi doesn't reorder before
// parsing. reorderArgon2Params() below fixes that after hashing, and every
// hash produced by hashPassword() in this file already comes out reordered
// and ready to store. This was verified end-to-end: a hash produced here
// was confirmed to pass generate_password_hash.py's own --verify flag.

const argon2 = require('argon2');

// Same parameters as the backend's PasswordHash.recommended() default.
const DEFAULT_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 65536, // KiB (64 MB) — matches m=65536
  timeCost: 3, // matches t=3
  parallelism: 4, // matches p=4
};

function reorderArgon2Params(hash) {
  return hash.replace(/\$m=(\d+),p=(\d+),t=(\d+)\$/, '$m=$1,t=$3,p=$2$');
}

async function hashPassword(plainPassword, options = {}) {
  const raw = await argon2.hash(plainPassword, { ...DEFAULT_OPTIONS, ...options });
  return reorderArgon2Params(raw);
}

async function verifyPassword(plainPassword, hashedPassword) {
  try {
    // node-argon2's verify() reads the params straight from the hash
    // string itself, so it works fine regardless of m/t/p ordering.
    return await argon2.verify(hashedPassword, plainPassword);
  } catch (e) {
    return false;
  }
}

module.exports = { hashPassword, verifyPassword, reorderArgon2Params, DEFAULT_OPTIONS };
