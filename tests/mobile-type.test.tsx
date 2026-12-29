import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import test from 'node:test'

import postcss, { type AtRule, type Root, type Rule } from 'postcss'
import { compile } from '@tailwindcss/node'

import * as native from '../src/tokens/theme'
import preset from '../src/tailwind/index'
import { breakpoint } from '../src/tokens/breakpoints'
import { typeScale, typeScaleMobile } from '../src/tokens/typography'

// kaleido-ui/css/mobile-type is opt-in: an app that does not import it must
// see no change, on Tailwind v4 or v3, and one that does gets typeScaleMobile
// below `sm` from the same text-* classes.

const require = createRequire(import.meta.url)
const ROOT = join(import.meta.dirname, '..')
const read = (name: string) => readFileSync(join(ROOT, 'src/css', name), 'utf8')
const BASE = read('kaleido-ui.css')
const MOBILE = read('mobile-type.css')
const steps = Object.keys(typeScale) as (keyof typeof typeScale)[]

const declarations = (node: Root | AtRule | Rule): Record<string, string> => {
  const out: Record<string, string> = {}
  node.walkDecls((decl) => void (out[decl.prop] = decl.value))
  return out
}
const topLevel = (css: string) => {
  const root = postcss.parse(css)
  const rule = root.nodes.find((n): n is Rule => n.type === 'rule')!
  const at = (name: string) => root.nodes.find((n): n is AtRule => n.type === 'atrule' && n.name === name)!
  return { rule, media: at('media'), layer: at('layer') }
}

const compileV3 = async (css: string) => {
  const result = await postcss([
    require('tailwindcss3')({
      presets: [preset],
      content: [{ raw: steps.map((s) => `text-${s}`).join(' '), extension: 'html' }],
      corePlugins: { preflight: false },
    }),
  ]).process(`${css}\n@tailwind utilities;`, { from: undefined })
  return result.css
}

test('the mobile scale is the agreed one, step for step', () => {
  assert.deepEqual(typeScaleMobile, {
    mini: ['11px', '15px'],
    xxs: ['12px', '16px'],
    tiny: ['13px', '18px'],
    caption: ['14px', '20px'],
    body: ['16px', '24px'],
    subhead: ['18px', '26px'],
    title: ['20px', '28px'],
    headline: ['26px', '32px'],
    'main-title': ['32px', '38px'],
  })
  assert.deepEqual(Object.keys(typeScaleMobile), steps)
})

test('mobile-type.css carries both scales from the tokens, switching at `sm`', () => {
  const { rule, media } = topLevel(MOBILE)
  assert.equal(media.params, `not all and (min-width: ${breakpoint.sm})`)
  const base = declarations(rule)
  const narrow = { ...base, ...declarations(media) }
  for (const step of steps) {
    assert.deepEqual([base[`--kui-text-${step}`], base[`--kui-text-${step}--line-height`]], [...typeScale[step]])
    assert.deepEqual([narrow[`--kui-text-${step}`], narrow[`--kui-text-${step}--line-height`]], [...typeScaleMobile[step]])
  }
})

test('the --text-* tokens are set only inside @layer theme, so an app’s own CSS wins', () => {
  const { rule, media, layer } = topLevel(MOBILE)
  assert.equal(layer.params, 'theme')
  for (const node of [rule, media]) {
    assert.deepEqual(Object.keys(declarations(node)).filter((p) => !p.startsWith('--kui-text-')), [])
  }
  const layered = declarations(layer)
  for (const step of steps) {
    for (const name of [step, `${step}--line-height`]) {
      assert.equal(layered[`--text-${name}`], `var(--kui-text-${name})`)
      assert.equal(layered[`--kui-v3-text-${name}`], `var(--text-${name})`)
    }
  }
})

test('without the import, kaleido-ui/css knows nothing of the mobile scale', () => {
  assert.doesNotMatch(BASE, /--kui-(v3-)?text-/)
  for (const step of steps) {
    assert.ok(BASE.includes(`--text-${step}: ${typeScale[step][0]};`))
    assert.ok(BASE.includes(`--text-${step}--line-height: ${typeScale[step][1]};`))
  }
})

test('Tailwind v3: each class falls back to today’s value, through a name only mobile-type.css defines', async () => {
  const css = postcss.parse(await compileV3(''))
  for (const step of steps) {
    const rule = css.nodes.find((n): n is Rule => n.type === 'rule' && n.selector === `.text-${step}`)
    assert.ok(rule, `.text-${step}`)
    assert.deepEqual(declarations(rule), {
      'font-size': `var(--kui-v3-text-${step}, ${typeScale[step][0]})`,
      'line-height': `var(--kui-v3-text-${step}--line-height, ${typeScale[step][1]})`,
    })
  }
})

test('Tailwind v3 passes mobile-type.css through untouched', async () => {
  const { media, layer } = topLevel(await compileV3(MOBILE))
  assert.equal(declarations(media)['--kui-text-tiny'], '13px')
  assert.equal(layer.params, 'theme')
  assert.equal(declarations(layer)['--kui-v3-text-tiny'], 'var(--text-tiny)')
})

test('Tailwind v4: mobile-type.css lands after the theme it overrides, in the same layer', async () => {
  const url = (name: string) => join(ROOT, 'src/css', name).replace(/\\/g, '/')
  const compiler = await compile(
    `@import "tailwindcss";\n@import "${url('kaleido-ui.css')}";\n@import "${url('mobile-type.css')}";`,
    { base: ROOT, onDependency: () => undefined },
  )
  const css = compiler.build(steps.map((s) => `text-${s}`))
  const literal = css.indexOf('--text-tiny: 12px')
  const override = css.indexOf('--text-tiny: var(--kui-text-tiny)')
  assert.ok(literal > -1 && override > literal)
  assert.match(css, /\.text-tiny \{\s*font-size: var\(--text-tiny\)/)
})

test('React Native keeps its own scale', () => {
  assert.deepEqual(native.nativeType.mini, { size: 10, line: 13 })
  assert.deepEqual(native.nativeType.title, { size: 22, line: 30 })
  assert.doesNotMatch(readFileSync(join(ROOT, 'src/native/index.ts'), 'utf8'), /typeScaleMobile/)
})

test('the stylesheet is exported and copied to dist', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  assert.equal(pkg.exports['./css/mobile-type'], './dist/css/mobile-type.css')
  assert.match(readFileSync(join(ROOT, 'scripts/copy-assets.ts'), 'utf8'), /mobile-type\.css/)
})
