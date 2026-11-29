#!/usr/bin/env node
/*
 * Run once, by hand, before the first release: npm's trusted publishing can
 * only be set up for a package that exists, and the Release workflow can
 * only publish through trusted publishing. For every package in plugins/
 * that isn't on npm yet, this publishes an empty placeholder (version
 * 0.0.0-stage, dist-tag stage) under your npm login, then makes
 * .github/workflows/release.yaml of this repository its trusted publisher.
 * Packages already on npm are left alone, so running it again is harmless.
 *
 *   npm login                       # an owner of the @spechtlabs scope
 *   node scripts/bootstrap-npm.mjs [--dry-run]
 *
 * Then re-run the failed Release workflow; it publishes the real versions.
 */
import { execFileSync } from 'node:child_process';
import {
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const REPO = 'SpechtLabs/backstage-plugin-cilium';
const WORKFLOW = 'release.yaml';
const dryRun = process.argv.includes('--dry-run');

const run = (args, opts = {}) => {
  console.log(`$ npm ${args.join(' ')}`);
  if (!dryRun) execFileSync('npm', args, { stdio: 'inherit', ...opts });
};
const exists = name => {
  try {
    execFileSync('npm', ['view', name, 'name'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};

if (!dryRun) execFileSync('npm', ['whoami'], { stdio: 'inherit' });

for (const dir of readdirSync('plugins')) {
  const manifest = JSON.parse(
    readFileSync(join('plugins', dir, 'package.json'), 'utf8'),
  );
  const { name } = manifest;
  if (exists(name)) {
    console.log(`${name}: on npm already, skipped`);
    continue;
  }
  const tmp = mkdtempSync(join(tmpdir(), 'bootstrap-npm-'));
  try {
    writeFileSync(
      join(tmp, 'package.json'),
      `${JSON.stringify(
        {
          name,
          version: '0.0.0-stage',
          description: 'Temporary package placeholder for staged publishing',
          license: manifest.license,
          repository: {
            type: 'git',
            url: `git+https://github.com/${REPO}.git`,
            directory: `plugins/${dir}`,
          },
        },
        null,
        2,
      )}\n`,
    );
    run(['publish', '--access', 'public', '--tag', 'stage'], { cwd: tmp });
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  run([
    'trust',
    'github',
    name,
    '--file',
    WORKFLOW,
    '--repository',
    REPO,
    '--allow-publish',
    '--yes',
  ]);
}
