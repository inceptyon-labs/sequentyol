#!/usr/bin/env node
/**
 * Script to update sitemap.xml lastmod dates to current date.
 * Run this before each deployment to keep sitemaps current.
 *
 * Usage: node scripts/update-sitemaps.mjs
 */

import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

const apps = ['landing', 'alyqon', 'collatz'];
const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

console.log(`Updating sitemap lastmod dates to ${today}...\n`);

for (const app of apps) {
  const sitemapPath = join(rootDir, 'apps', app, 'public', 'sitemap.xml');

  try {
    let content = readFileSync(sitemapPath, 'utf-8');

    // Replace the lastmod date with today's date
    content = content.replace(
      /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g,
      `<lastmod>${today}</lastmod>`
    );

    writeFileSync(sitemapPath, content);
    console.log(`  Updated: ${app}/public/sitemap.xml`);
  } catch (error) {
    console.error(`  Error updating ${app}: ${error.message}`);
  }
}

console.log('\nDone! Sitemap dates updated.');
