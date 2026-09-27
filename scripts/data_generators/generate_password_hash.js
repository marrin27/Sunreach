#!/usr/bin/env node
// generate_password_hash.js
// JavaScript port of generate_password_hash.py — same modes, same output
// shapes, same Argon2id parameters as the backend's PasswordHash.recommended()
// (see password-hash.js for the m/t/p ordering compatibility note; every
// hash this script prints is already reordered and verified compatible
// with the Python/pwdlib backend).
//
// Usage:
//
//   Single password (original behavior):
//     node generate_password_hash.js "DevPassword123!"
//     node generate_password_hash.js "DevPassword123!" --verify '$argon2id$...'
//     node generate_password_hash.js            # prompts securely (hidden input)
//
//   Batch mode — hash a list of passwords, print a JSON array:
//     node generate_password_hash.js --batch "pass1" "pass2" "pass3"
//     node generate_password_hash.js --batch --file passwords.txt > hashes.json
//
//   Patch-seed mode — hash a dev password once (shared by default) and
//   patch every record's passwordHash field in a JSON array file, plus
//   write a companion credentials file:
//     node generate_password_hash.js "DevPassword123!" --patch-seed users.json \
//       --output users.json --credentials-output credentials.json
//
//   Use --per-user for a different random password per record instead of
//   one shared password.
//
// Do not commit real production passwords.
// Do not store plain text passwords in JSON seed files (the credentials
// file this script writes is for local/dev use only).

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const readline = require('readline');
const { hashPassword, verifyPassword } = require('./password-hash');

function randomDevPassword() {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let body = '';
  for (let i = 0; i < 10; i++) body += alphabet[crypto.randomInt(alphabet.length)];
  return `Dev-${body}!`;
}

// Reads a line of input with the terminal echo turned off, mirroring
// Python's getpass.getpass() for the interactive "no password given" case.
function readHiddenLine(promptText) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const outputStream = process.stdout;
    let value = '';
    outputStream.write(promptText);

    const onData = (char) => {
      char = char.toString('utf8');
      if (char === '\n' || char === '\r' || char === '\u0004') {
        outputStream.write('\n');
        process.stdin.setRawMode && process.stdin.setRawMode(false);
        process.stdin.removeListener('data', onData);
        rl.close();
        resolve(value);
        return;
      }
      if (char === '\u0003') process.exit(1); // Ctrl+C
      if (char === '\u007f') { value = value.slice(0, -1); return; } // backspace
      value += char;
    };

    process.stdin.setRawMode && process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', onData);
  });
}

async function readPasswordFromPrompt() {
  const password = await readHiddenLine('Password to hash: ');
  const repeated = await readHiddenLine('Repeat password: ');
  if (password !== repeated) throw new Error('Passwords do not match.');
  if (!password) throw new Error('Password cannot be empty.');
  return password;
}

async function runBatch(passwords) {
  const results = [];
  for (const p of passwords) {
    results.push({ password: p, hash: await hashPassword(p) });
  }
  console.log(JSON.stringify(results, null, 2));
}

async function runPatchSeed({ inputPath, outputPath, credentialsOutputPath, sharedPassword, perUser, emailField, hashField }) {
  const records = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  if (!Array.isArray(records)) throw new Error('Input file must contain a JSON array of records.');

  const sharedHash = !perUser ? await hashPassword(sharedPassword) : null;
  const credentials = [];

  for (const record of records) {
    let plain;
    let hashed;
    if (perUser) {
      plain = randomDevPassword();
      hashed = await hashPassword(plain);
    } else {
      plain = sharedPassword;
      hashed = sharedHash;
    }
    record[hashField] = hashed;
    credentials.push({
      email: record[emailField] ?? record.handle ?? record._id,
      password: plain,
    });
  }

  fs.writeFileSync(outputPath, JSON.stringify(records, null, 2));
  fs.writeFileSync(credentialsOutputPath, JSON.stringify(credentials, null, 2));

  console.log(`Patched ${records.length} record(s).`);
  console.log(`Updated data written to: ${outputPath}`);
  console.log(`Credentials written to: ${credentialsOutputPath}`);
}

function parseArgs(argv) {
  const args = {
    password: null,
    verify: null,
    batch: false,
    passwords: [],
    file: null,
    patchSeed: null,
    output: null,
    credentialsOutput: null,
    perUser: false,
    emailField: 'email',
    hashField: 'passwordHash',
  };

  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--verify') args.verify = argv[++i];
    else if (a === '--batch') args.batch = true;
    else if (a === '--file') args.file = argv[++i];
    else if (a === '--patch-seed') args.patchSeed = argv[++i];
    else if (a === '--output') args.output = argv[++i];
    else if (a === '--credentials-output') args.credentialsOutput = argv[++i];
    else if (a === '--per-user') args.perUser = true;
    else if (a === '--email-field') args.emailField = argv[++i];
    else if (a === '--hash-field') args.hashField = argv[++i];
    else rest.push(a);
  }

  if (args.batch) args.passwords = rest;
  else if (rest.length) args.password = rest[0];

  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  try {
    if (args.patchSeed) {
      const inputPath = path.resolve(args.patchSeed);
      const outputPath = args.output
        ? path.resolve(args.output)
        : inputPath.replace(/\.json$/, '.hashed.json');
      const credentialsOutputPath = args.credentialsOutput
        ? path.resolve(args.credentialsOutput)
        : path.resolve('credentials.json');

      let sharedPassword = args.perUser ? null : args.password;
      if (!args.perUser && !sharedPassword) sharedPassword = await readPasswordFromPrompt();

      await runPatchSeed({
        inputPath,
        outputPath,
        credentialsOutputPath,
        sharedPassword,
        perUser: args.perUser,
        emailField: args.emailField,
        hashField: args.hashField,
      });
      return 0;
    }

    if (args.batch) {
      let passwords = args.passwords;
      if (args.file) {
        passwords = fs.readFileSync(path.resolve(args.file), 'utf8')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
      }
      if (!passwords.length) throw new Error('No passwords provided for --batch mode.');
      await runBatch(passwords);
      return 0;
    }

    const plainPassword = args.password || (await readPasswordFromPrompt());

    if (args.verify) {
      const isValid = await verifyPassword(plainPassword, args.verify);
      console.log(isValid ? 'VALID' : 'INVALID');
      return isValid ? 0 : 1;
    }

    console.log(await hashPassword(plainPassword));
    return 0;
  } catch (err) {
    console.error(`Error: ${err.message}`);
    return 1;
  }
}

main().then((code) => process.exit(code));
