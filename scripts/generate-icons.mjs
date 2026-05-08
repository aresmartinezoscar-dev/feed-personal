#!/usr/bin/env node
// Script to generate simple placeholder PWA icons
// In production, replace these with proper icons

import { writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Simple SVG icon
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="100" fill="#000"/>
  <rect x="80" y="80" width="150" height="200" rx="24" fill="#fff"/>
  <rect x="280" y="80" width="150" height="120" rx="24" fill="#ffffff80"/>
  <rect x="80" y="320" width="150" height="112" rx="24" fill="#ffffff80"/>
  <rect x="280" y="250" width="150" height="182" rx="24" fill="#fff"/>
</svg>`

console.log('SVG Icon content:')
console.log(svgIcon)
console.log('\nTo generate PNG icons, use a tool like sharp or svgexport:')
console.log('npx svgexport icon.svg public/pwa-192x192.png 192:192')
console.log('npx svgexport icon.svg public/pwa-512x512.png 512:512')
