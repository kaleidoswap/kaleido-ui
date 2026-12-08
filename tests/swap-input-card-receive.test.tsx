import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { SwapInputCard } from '../src/web/index'

const base = {
  fromTicker: 'BTC',
  toTicker: 'USDT',
  fromInput: '100000',
  fromOptions: [],
  toOptions: [],
  availableText: '125,000 sats',
  fromUnitLabel: 'sats',
  receiveAmount: '99.10',
  submitLabel: 'Review',
  onFromTickerChange: () => {},
  onToTickerChange: () => {},
  onFromInputChange: () => {},
  onPercentageClick: () => {},
  onFlip: () => {},
  onSubmit: () => {},
}

test('SwapInputCard shows the receive amount as text by default', () => {
  const markup = renderToStaticMarkup(createElement(SwapInputCard, base))
  assert.doesNotMatch(markup, /aria-label="You receive"/)
  assert.match(markup, /99\.10/)
})

test('SwapInputCard makes the receive amount a field when it can be typed', () => {
  const markup = renderToStaticMarkup(
    createElement(SwapInputCard, {
      ...base,
      isLoadingQuote: true,
      receiveInput: '50',
      onReceiveInputChange: () => {},
    }),
  )
  // A field the user is typing in stays a field while the quote loads.
  assert.match(markup, /<input[^>]*aria-label="You receive"[^>]*value="50"/)
  assert.doesNotMatch(markup, /animate-pulse/)
})
