#!/usr/bin/env node
/**
 * Sync version from package.json to Tauri config files.
 *
 * Single source of truth: package.json → version
 * Targets:
 *   - src-tauri/tauri.conf.json  → version
 *   - src-tauri/Cargo.toml       → version
 *   - src/lib/constants.ts       → APP_VERSION
 *
 * Usage:
 *   node scripts/sync-version.js          # sync current version
 *   npm version patch && npm run sync-version  # bump + sync
 */

import { readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

// 1. Read source version
const pkgPath = resolve(root, "package.json");
const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
const version = pkg.version;

if (!version) {
  console.error("❌ No version field in package.json");
  process.exit(1);
}

console.log(`📦 Source version: ${version}`);

// 2. Sync tauri.conf.json
const tauriConfPath = resolve(root, "src-tauri", "tauri.conf.json");
const tauriConf = JSON.parse(readFileSync(tauriConfPath, "utf-8"));
const oldTauriVersion = tauriConf.version;
tauriConf.version = version;
writeFileSync(tauriConfPath, JSON.stringify(tauriConf, null, 2) + "\n");
console.log(`   tauri.conf.json: ${oldTauriVersion} → ${version}`);

// 3. Sync Cargo.toml
const cargoPath = resolve(root, "src-tauri", "Cargo.toml");
let cargoToml = readFileSync(cargoPath, "utf-8");
const oldCargoVersion = cargoToml.match(/^version\s*=\s*"([^"]+)"/m)?.[1];

if (oldCargoVersion) {
  cargoToml = cargoToml.replace(
    /^version\s*=\s*"[^"]+"/m,
    `version = "${version}"`
  );
  writeFileSync(cargoPath, cargoToml);
  console.log(`   Cargo.toml:      ${oldCargoVersion} → ${version}`);
} else {
  console.warn("⚠ Could not find version in Cargo.toml");
}

// 4. Sync constants.ts
const constantsPath = resolve(root, "src", "lib", "constants.ts");
let constantsTs = readFileSync(constantsPath, "utf-8");
const oldConstantsVersion = constantsTs.match(
  /export const APP_VERSION\s*=\s*"([^"]+)"/,
)?.[1];

if (oldConstantsVersion) {
  constantsTs = constantsTs.replace(
    /export const APP_VERSION\s*=\s*"[^"]+"/,
    `export const APP_VERSION = "${version}"`,
  );
  writeFileSync(constantsPath, constantsTs);
  console.log(`   constants.ts:     ${oldConstantsVersion} → ${version}`);
} else {
  console.warn("⚠ Could not find APP_VERSION in constants.ts");
}

console.log("✅ Version sync complete");
