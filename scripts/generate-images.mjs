#!/usr/bin/env node
/**
 * Script to convert SVG images to PNG for social media sharing.
 * Social platforms require PNG/JPG for OG images.
 *
 * Usage: node scripts/generate-images.mjs
 *
 * Prerequisites: pnpm add -D sharp
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

// Try to import sharp, provide instructions if not available
let sharp;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.log('Sharp not installed. Installing...');
  console.log('Run: pnpm add -D sharp');
  console.log('\nAlternatively, you can convert SVG to PNG manually using:');
  console.log('- Inkscape: inkscape input.svg -w 1200 -h 630 -o output.png');
  console.log('- ImageMagick: convert input.svg output.png');
  console.log('- Online: https://svgtopng.com/');
  process.exit(1);
}

const apps = ['landing', 'alyqon', 'collatz'];

async function convertSvgToPng(svgPath, pngPath, width, height) {
  if (!existsSync(svgPath)) {
    console.log(`  Skipping: ${svgPath} (not found)`);
    return;
  }

  const svgBuffer = readFileSync(svgPath);

  await sharp(svgBuffer)
    .resize(width, height)
    .png()
    .toFile(pngPath);

  console.log(`  Created: ${pngPath}`);
}

async function main() {
  console.log('Converting SVG images to PNG...\n');

  for (const app of apps) {
    const publicDir = join(rootDir, 'apps', app, 'public');
    console.log(`Processing ${app}:`);

    // Convert OG image (1200x630)
    await convertSvgToPng(
      join(publicDir, 'og-image.svg'),
      join(publicDir, 'og-image.png'),
      1200,
      630
    );

    // Convert apple-touch-icon (180x180)
    await convertSvgToPng(
      join(publicDir, 'apple-touch-icon.svg'),
      join(publicDir, 'apple-touch-icon.png'),
      180,
      180
    );

    // Install icons for the web app manifest
    for (const size of [192, 512]) {
      await convertSvgToPng(
        join(publicDir, 'apple-touch-icon.svg'),
        join(publicDir, `icon-${size}.png`),
        size,
        size
      );
    }
  }

  console.log('\nDone! PNG images generated successfully.');
  console.log('\nNote: You can delete the .svg source files if desired,');
  console.log('or keep them for future edits.');
}

main().catch(console.error);
