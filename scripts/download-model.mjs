#!/usr/bin/env node
/**
 * download-model.mjs — הורדת מודלים תלת-ממדיים (GLB) מ-Poly Pizza
 * Download GLB 3D models from poly.pizza CDN for the Agam aquarium.
 *
 * מודלים נשמרים ב: public/assets/models/{name}.glb
 * Models are saved to: public/assets/models/{name}.glb
 *
 * Usage / שימוש:
 *
 *   # הורדה לפי מזהה מודל ב-poly.pizza / Download by poly.pizza model ID
 *   node scripts/download-model.mjs --id AyHTK3zUSG --name shark
 *
 *   # הורדה ישירה מ-CDN / Direct CDN URL download
 *   node scripts/download-model.mjs --url https://static.poly.pizza/d2d374ea-eb1d-4659-8cc7-816a83b82470.glb --name puffer
 *
 *   # הורדת כל המודלים המוכרים מ-models.json / Batch download from config
 *   node scripts/download-model.mjs --all
 *
 *   # npm shortcut
 *   npm run download-model -- --id AyHTK3zUSG --name shark
 *   npm run download-model -- --all
 *
 * Options:
 *   --id <polyId>     poly.pizza model ID (e.g. AyHTK3zUSG)
 *   --url <cdnUrl>    Direct static.poly.pizza GLB URL
 *   --name <file>     Output filename without .glb (required unless --all)
 *   --all             Download every entry in scripts/models.json
 *   --force           Overwrite existing files
 *   --help            Show this help
 */

import { mkdir, readFile, writeFile, access } from 'node:fs/promises'
import { constants } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const OUTPUT_DIR = path.join(ROOT, 'public', 'assets', 'models')
const CONFIG_PATH = path.join(__dirname, 'models.json')

const USER_AGENT = 'Mozilla/5.0 (compatible; agam-download-model/1.0)'

/** @typedef {{ name: string, id?: string, url?: string, title?: string }} ModelEntry */

function printHelp() {
  console.log(`download-model.mjs — Poly Pizza GLB downloader for Agam

Usage:
  node scripts/download-model.mjs --id <polyId> --name <name>
  node scripts/download-model.mjs --url <cdnUrl> --name <name>
  node scripts/download-model.mjs --all [--force]

Examples:
  node scripts/download-model.mjs --id AyHTK3zUSG --name shark
  node scripts/download-model.mjs --url https://static.poly.pizza/... --name puffer
  npm run download-model -- --all
`)
}

/**
 * @param {string[]} argv
 */
function parseArgs(argv) {
  const options = {
    id: null,
    url: null,
    name: null,
    all: false,
    force: false,
    help: false,
  }

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    switch (arg) {
      case '--id':
        options.id = argv[++i]
        break
      case '--url':
        options.url = argv[++i]
        break
      case '--name':
        options.name = argv[++i]
        break
      case '--all':
        options.all = true
        break
      case '--force':
        options.force = true
        break
      case '--help':
      case '-h':
        options.help = true
        break
      default:
        throw new Error(`Unknown argument: ${arg}`)
    }
  }

  return options
}

/**
 * מחלץ כתובת GLB מדף מודל ב-poly.pizza
 * Extracts the GLB CDN URL from a poly.pizza model page.
 *
 * @param {string} modelId
 * @returns {Promise<string>}
 */
async function resolveCdnUrlFromId(modelId) {
  const pageUrl = `https://poly.pizza/m/${modelId}`
  const response = await fetch(pageUrl, {
    headers: { 'User-Agent': USER_AGENT },
  })

  if (!response.ok) {
    throw new Error(`Failed to fetch ${pageUrl} (${response.status})`)
  }

  const html = await response.text()

  // Primary: __NEXT_DATA__ JSON embedded in the page
  const nextDataMatch = html.match(
    /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/,
  )
  if (nextDataMatch) {
    const glbMatches = nextDataMatch[1].match(
      /https:\/\/static\.poly\.pizza\/[^"\\]+\.glb/g,
    )
    if (glbMatches?.length) {
      return glbMatches[0]
    }
  }

  // Fallback: scan full HTML for CDN links
  const fallbackMatches = html.match(/https:\/\/static\.poly\.pizza\/[^"'\\s]+\.glb/g)
  if (fallbackMatches?.length) {
    return fallbackMatches[0]
  }

  throw new Error(`Could not find GLB CDN URL for model ID: ${modelId}`)
}

/**
 * @param {string} filePath
 */
async function fileExists(filePath) {
  try {
    await access(filePath, constants.F_OK)
    return true
  } catch {
    return false
  }
}

/**
 * @param {string} url
 * @param {string} destPath
 */
async function downloadGlb(url, destPath) {
  const response = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
  })

  if (!response.ok) {
    throw new Error(`Download failed (${response.status}): ${url}`)
  }

  const buffer = Buffer.from(await response.arrayBuffer())

  // GLB magic: "glTF" at bytes 0-3
  const magic = buffer.subarray(0, 4).toString('ascii')
  if (magic !== 'glTF') {
    throw new Error(
      `Downloaded file does not look like GLB (magic: ${JSON.stringify(magic)}): ${url}`,
    )
  }

  await writeFile(destPath, buffer)
  return buffer.length
}

/**
 * @param {{ name: string, id?: string | null, url?: string | null, force?: boolean }} entry
 */
async function downloadModel(entry) {
  const { name, id, url, force = false } = entry

  if (!name) {
    throw new Error('Model name is required')
  }

  const destPath = path.join(OUTPUT_DIR, `${name}.glb`)

  if (!force && (await fileExists(destPath))) {
    console.log(`skip  ${name}.glb (already exists, use --force to overwrite)`)
    return { name, destPath, skipped: true }
  }

  let cdnUrl = url
  if (!cdnUrl) {
    if (!id) {
      throw new Error(`Model "${name}" needs --id or --url`)
    }
    console.log(`resolve ${name}: fetching CDN URL for ${id}...`)
    cdnUrl = await resolveCdnUrlFromId(id)
  }

  console.log(`download ${name}: ${cdnUrl}`)
  const bytes = await downloadGlb(cdnUrl, destPath)
  const kb = (bytes / 1024).toFixed(1)
  console.log(`saved   ${destPath} (${kb} KB)`)

  return { name, destPath, bytes, cdnUrl, skipped: false }
}

/**
 * @returns {Promise<ModelEntry[]>}
 */
async function loadConfigModels() {
  const raw = await readFile(CONFIG_PATH, 'utf8')
  const config = JSON.parse(raw)
  if (!Array.isArray(config.models)) {
    throw new Error(`Invalid config: ${CONFIG_PATH} must contain a "models" array`)
  }
  return config.models
}

async function main() {
  const options = parseArgs(process.argv.slice(2))

  if (options.help) {
    printHelp()
    return
  }

  await mkdir(OUTPUT_DIR, { recursive: true })

  if (options.all) {
    const models = await loadConfigModels()
    console.log(`Batch download: ${models.length} models from ${CONFIG_PATH}\n`)

    let ok = 0
    let skipped = 0
    for (const model of models) {
      try {
        const result = await downloadModel({
          name: model.name,
          id: model.id,
          url: model.url,
          force: options.force,
        })
        if (result.skipped) skipped += 1
        else ok += 1
      } catch (error) {
        console.error(`error   ${model.name}: ${error.message}`)
        process.exitCode = 1
      }
    }

    console.log(`\nDone: ${ok} downloaded, ${skipped} skipped`)
    return
  }

  if (!options.name) {
    throw new Error('--name is required (or use --all)')
  }

  if (!options.id && !options.url) {
    throw new Error('Provide --id or --url (or use --all)')
  }

  await downloadModel({
    name: options.name,
    id: options.id,
    url: options.url,
    force: options.force,
  })
}

main().catch((error) => {
  console.error(`Error: ${error.message}`)
  process.exit(1)
})
