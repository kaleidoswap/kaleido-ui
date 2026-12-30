import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { AssetCard } from '../src/web/components/asset-card'
import { StatusBadge } from '../src/web/components/status-badge'
import { WalletAssetList } from '../src/web/components/wallet-asset-list'

const asset = { ticker: 'USDT', name: 'Tether USD', displayBalance: '10', status: 'pending' as const }

test('statusLabel replaces the default label and keeps it on one line', () => {
  const markup = renderToStaticMarkup(createElement(AssetCard, { ...asset, statusLabel: 'Confirming 1/3' }))
  assert.match(markup, />Confirming 1\/3</)
  assert.doesNotMatch(markup, />Pending</)
  assert.match(markup, /whitespace-nowrap/)
})

test('without statusLabel the card renders as before', () => {
  const markup = renderToStaticMarkup(createElement(AssetCard, asset))
  assert.match(markup, />Pending</)
  assert.match(markup, /max-w-\[45%\]/)
  assert.doesNotMatch(markup, /whitespace-nowrap/)
})

test('statusLabel without a status shows no badge', () => {
  const markup = renderToStaticMarkup(
    createElement(AssetCard, { ...asset, status: undefined, statusLabel: 'Confirming 1/3' }),
  )
  assert.doesNotMatch(markup, /Confirming/)
})

test('WalletAssetList passes each item its own label', () => {
  const markup = renderToStaticMarkup(
    createElement(WalletAssetList, {
      items: [
        { ...asset, id: 'a', statusLabel: 'Confirming 1/3' },
        { ...asset, id: 'b' },
      ],
    }),
  )
  assert.match(markup, />Confirming 1\/3</)
  assert.match(markup, />Pending</)
})

test('StatusBadge takes a label', () => {
  assert.match(renderToStaticMarkup(createElement(StatusBadge, { status: 'failed', label: 'Fallito' })), />Fallito</)
})
