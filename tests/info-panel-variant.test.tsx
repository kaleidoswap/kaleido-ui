import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { InfoPanel, Icon } from '../src/web/index'

const TONES = ['primary', 'info', 'warning', 'danger', 'success'] as const

const render = (props: Record<string, unknown>) =>
  renderToStaticMarkup(createElement(InfoPanel, { children: 'Body text', ...props }))

test('InfoPanel is flat by default for every tone, info included', () => {
  for (const tone of TONES) {
    const markup = render({ tone })
    assert.match(markup, new RegExp(`bg-${tone}/10`), tone)
    assert.doesNotMatch(markup, /shadow-|bg-gradient-card|backdrop-blur/, tone)
  }
  // No tone at all means info, which is flat too.
  assert.doesNotMatch(render({}), /shadow-|bg-gradient-card|backdrop-blur/)
})

test('variant="raised" adds the gradient and shadow to every tone, with a stronger tint', () => {
  for (const tone of TONES) {
    const markup = render({ tone, variant: 'raised' })
    assert.match(markup, new RegExp(`bg-${tone}/${tone === 'warning' || tone === 'danger' ? 20 : 15}`), tone)
    assert.match(markup, /bg-gradient-card/, tone)
    assert.match(markup, /shadow-raised/, tone)
  }
})

test('variant never changes the icon or text colours', () => {
  for (const tone of TONES) {
    const colours = (m: string) => (m.match(/text-[a-z]+-fg|text-brand/g) ?? []).join()
    assert.equal(colours(render({ tone, variant: 'raised' })), colours(render({ tone, variant: 'flat' })), tone)
  }
})

test('the default tone keeps its card look whatever the variant', () => {
  const flat = render({ tone: 'default', variant: 'flat' })
  assert.equal(render({ tone: 'default', variant: 'raised' }), flat)
  assert.match(flat, /shadow-card/)
  assert.match(flat, /backdrop-blur-xl/)
})

test('both variants work with and without a title and with a custom icon', () => {
  for (const variant of ['flat', 'raised'] as const) {
    const titled = render({ tone: 'warning', variant, title: 'Heads up' })
    assert.match(titled, />Heads up</)
    assert.match(titled, /text-warning-fg/)
    assert.match(titled, /mt-1/)

    const untitled = render({ tone: 'warning', variant })
    assert.doesNotMatch(untitled, /font-bold/)
    assert.doesNotMatch(untitled, /mt-1/)

    const custom = render({ tone: 'success', variant, icon: createElement('svg', { 'data-testid': 'mine' }) })
    assert.match(custom, /data-testid="mine"/)
    assert.doesNotMatch(custom, /check_circle/)
    assert.match(custom, /bg-success\/1[05]/)
  }
  assert.ok(Icon)
})

test('className still overrides the fill and the shadow, in both variants', () => {
  for (const variant of ['flat', 'raised'] as const) {
    const markup = render({ tone: 'info', variant, className: 'bg-card shadow-none' })
    const cls = /class="([^"]*rounded-xl[^"]*)"/.exec(markup)?.[1] ?? ''
    assert.match(cls, /\bbg-card\b/, variant)
    assert.match(cls, /\bshadow-none\b/, variant)
    assert.doesNotMatch(cls, /bg-info\/10/, variant)
    assert.doesNotMatch(cls, /shadow-raised/, variant)
  }
})
