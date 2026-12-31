import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

// iOS registers a font under its PostScript name. Three Satoshi weights all
// shipped as "false", so iOS kept one of them and drew every weight with it.

const FONTS = join(import.meta.dirname, '..', 'src', 'native', 'fonts')

/** The Windows PostScript name: `name` table, ID 6. */
function postScriptName(file: string): string {
  const b = readFileSync(join(FONTS, file))
  for (let i = 0; i < b.readUInt16BE(4); i++) {
    const entry = 12 + i * 16
    if (b.toString('latin1', entry, entry + 4) !== 'name') continue
    const table = b.readUInt32BE(entry + 8)
    const strings = table + b.readUInt16BE(table + 4)
    for (let n = 0; n < b.readUInt16BE(table + 2); n++) {
      const record = table + 6 + n * 12
      if (b.readUInt16BE(record) !== 3 || b.readUInt16BE(record + 6) !== 6) continue
      const start = strings + b.readUInt16BE(record + 10)
      return Buffer.from(b.subarray(start, start + b.readUInt16BE(record + 8))).swap16().toString('utf16le')
    }
  }
  return ''
}

for (const weight of ['Regular', 'Medium', 'Bold', 'Black']) {
  test(`Satoshi ${weight} carries its own PostScript name`, () => {
    assert.equal(postScriptName(`Satoshi-${weight}.ttf`), `Satoshi-${weight}`)
  })
}
