import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { protocolIcons } from '../src/web/assets/protocol-icons'
import { AssetIcon } from '../src/web/components/asset-icon'
import { AssetIdentity } from '../src/web/components/asset-identity'

const badge = (html: string) => /<span data-asset-network-badge="" class="([^"]*)" style="([^"]*)">/.exec(html)

test('AssetIcon network: a badge 60% of the logo, over its bottom-right corner', () => {
  const [, , style] = badge(renderToStaticMarkup(<AssetIcon ticker="BTC" network="LN" size={100} />))!
  assert.equal(style, 'width:60px;height:60px;right:-25px;bottom:-20px')
})

test('AssetIcon networkLogoSrc keeps its own badge: 40%, ringed', () => {
  const [, classes, style] = badge(renderToStaticMarkup(<AssetIcon ticker="BTC" networkLogoSrc="/x.svg" size={100} />))!
  assert.equal(style, 'width:40px;height:40px')
  assert.match(classes, /-bottom-1 -right-1 .*ring-2 ring-card/)
})

test('the on-chain badge is the chain glyph, not a second Bitcoin logo', () => {
  const html = renderToStaticMarkup(<AssetIcon ticker="BTC" network="L1" />)
  assert.match(html, /data-asset-network-badge=""[^>]*><svg/)
  assert.equal(html.match(/<img/g)?.length, 1)
})

test('AssetIdentity: one logo or two, hidden from assistive tech, beside the text that names them', () => {
  const one = renderToStaticMarkup(<AssetIdentity assets={[{ ticker: 'BTC', network: 'LN' }]} label="0.1 BTC" detail="$1" />)
  const two = renderToStaticMarkup(
    <AssetIdentity assets={[{ ticker: 'BTC', network: 'LN' }, { ticker: 'BTC', network: 'Liquid' }]} label="BTC/L-BTC" />,
  )
  assert.equal(one.match(/data-asset-network-badge/g)?.length, 1)
  assert.equal(two.match(/data-asset-network-badge/g)?.length, 2)
  assert.match(two, /aria-hidden="true"/)
  assert.match(one, /0\.1 BTC<\/span>.*\$1<\/span>/)
  assert.doesNotMatch(two, /text-caption/)
})

test('the bundled network marks are the showcase’s External logos files', () => {
  const bytes = (uri: string) => {
    const comma = uri.indexOf(',')
    const body = uri.slice(comma + 1)
    return uri.slice(0, comma).endsWith('base64') ? Buffer.from(body, 'base64') : Buffer.from(decodeURIComponent(body))
  }
  // Line endings differ by checkout; the artwork does not.
  const plain = (data: Buffer) => data.toString('latin1').replace(/\s+/g, '')
  const files = {
    Bitcoin: 'bitcoin.svg',
    LN: 'lightning.svg',
    Liquid: 'liquid.svg',
    Arkade: 'arkade.svg',
    Spark: 'spark-asterisk-white.svg',
    RGB20: 'rgb.webp',
    Taproot: 'taproot-assets.webp',
  } as const
  for (const [network, file] of Object.entries(files)) {
    const shipped = bytes(protocolIcons[network as keyof typeof files]!)
    const shown = readFileSync(join(import.meta.dirname, '../showcase/public/logos/protocols', file))
    assert.equal(plain(shipped), plain(shown), network)
  }
})
