import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { AssetIcon } from '../src/web/components/asset-icon'
import { QrCode } from '../src/web/components/qr-code'
import { TransactionCard } from '../src/web/components/transaction-card'
import { WithdrawAmountInput } from '../src/web/components/withdraw-amount-input'

test('AssetIcon pins a network glyph only when networkLogoSrc is given', () => {
  const plain = renderToStaticMarkup(createElement(AssetIcon, { ticker: 'USDT' }))
  const badged = renderToStaticMarkup(
    createElement(AssetIcon, { ticker: 'USDT', networkLogoSrc: '/net.png' }),
  )
  assert.doesNotMatch(plain, /data-asset-network-badge/)
  assert.match(badged, /data-asset-network-badge/)
  assert.match(badged, /src="\/net\.png"/)
})

test('QrCode centre mark is the host artwork when logoSrc is given', () => {
  const branded = renderToStaticMarkup(createElement(QrCode, { value: 'bc1qtest' }))
  const custom = renderToStaticMarkup(createElement(QrCode, { value: 'bc1qtest', logoSrc: '/rgb.webp' }))
  assert.doesNotMatch(branded, /<image/)
  assert.match(custom, /<image[^>]*href="\/rgb\.webp"/)
})

test('TransactionCard renders the network badge next to the title', () => {
  const markup = renderToStaticMarkup(
    createElement(TransactionCard, {
      direction: 'inbound',
      status: 'confirmed',
      displayAmount: '1',
      unit: 'BTC',
      timestamp: 0,
      networkBadge: createElement('i', { 'data-testid': 'nb' }),
    } as never),
  )
  assert.match(markup, /Received[\s\S]*data-testid="nb"/)
})

test('gift toggle is labelled "Send as a gift" and exposes switch state', () => {
  const markup = renderToStaticMarkup(
    createElement(WithdrawAmountInput as never, {
      addressType: 'rgb',
      amount: '',
      formattedBalance: '0',
      decodedLnInvoice: null,
      decodedRgbInvoice: null,
      lnurlPayData: null,
      feeRates: { slow: 1, normal: 2, fast: 3 },
      donation: false,
      setDonation: () => {},
    } as never),
  )
  assert.match(markup, /Send as a gift/)
  assert.match(markup, /role="switch"[^>]*aria-checked="false"/)
})
