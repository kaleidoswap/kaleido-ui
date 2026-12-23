import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { MetricCard } from '../src/web/index'

const render = (props: Record<string, unknown>) =>
  renderToStaticMarkup(createElement(MetricCard, { label: 'Orders', value: '1', ...props }))
const label = (markup: string) => /data-slot="metric-card-label" class="([^"]*)"/.exec(markup)?.[1] ?? ''

test('a title label is subhead on comfortable and body on compact', () => {
  assert.match(label(render({ size: 'comfortable', labelStyle: 'title' })), /text-subhead font-semibold text-foreground|font-semibold text-foreground text-subhead/)
  assert.match(label(render({ size: 'compact', labelStyle: 'title' })), /text-body/)
  assert.doesNotMatch(label(render({ size: 'compact', labelStyle: 'title' })), /text-subhead/)
})

test('an eyebrow label is unchanged at either size', () => {
  for (const size of ['compact', 'comfortable']) {
    assert.doesNotMatch(label(render({ size })), /text-subhead|text-body/, size)
    assert.match(label(render({ size })), /text-muted-foreground/, size)
  }
})

test('comfortable pads p-3, compact stays at p-2.5', () => {
  assert.match(render({ size: 'comfortable' }), /\bp-3\b/)
  assert.match(render({ size: 'compact' }), /p-2\.5/)
})

test('MetricCard size="xs" shows only the title, a large figure and the corner icon', () => {
  const markup = renderToStaticMarkup(
    createElement(MetricCard, {
      size: 'xs',
      label: 'Orders',
      value: '1,284',
      icon: 'bolt',
      description: 'Hidden description',
      change: 'Hidden change',
      definition: 'Hidden definition',
    }),
  )
  assert.match(markup, /data-size="xs"/)
  assert.match(markup, />Orders</)
  assert.match(markup, /text-headline[^"]*"[^>]*>1,284</)
  assert.match(markup, /data-slot="metric-card-icon"/)
  assert.doesNotMatch(markup, /Hidden/)
  // The icon sits after the title, in the top row.
  assert.ok(markup.indexOf('metric-card-label') < markup.indexOf('metric-card-icon'))
  assert.ok(markup.indexOf('metric-card-icon') < markup.indexOf('metric-card-value'))
})

test('an xs title is body, one step under the comfortable title', () => {
  assert.match(label(render({ size: 'xs' })), /text-body/)
  assert.doesNotMatch(label(render({ size: 'xs' })), /text-subhead/)
})
