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

// kaleido-ui/css switches the text-* steps to typeScaleMobile below `sm`, on
// Tailwind v4 and v3, and an app's own value for a step still wins.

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
/** The `:root` rule holding the active steps, and the media query that switches them. */
const activeScale = (css: string) => {
  const root = postcss.parse(css)
  const holds = (n: postcss.ChildNode): n is Rule => n.type === 'rule' && '--kui-text-tiny' in declarations(n)
  const rules = root.nodes.filter(holds)
  const medias = root.nodes.filter((n): n is AtRule => n.type === 'atrule' && n.name === 'media' && '--kui-text-tiny' in declarations(n))
  assert.deepEqual([rules.length, medias.length], [1, 1])
  assert.ok(root.index(rules[0]) < root.index(medias[0]), 'the narrow values come after the ones they replace')
  return { rule: rules[0], media: medias[0] }
}
const compileV4 = async (extra = '') => {
  const url = join(ROOT, 'src/css/kaleido-ui.css').replace(/\\/g, '/')
  const compiler = await compile(`@import "tailwindcss";\n@import "${url}";\n${extra}`, { base: ROOT, onDependency: () => undefined })
  return compiler.build(steps.map((s) => `text-${s}`))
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

test('kaleido-ui/css carries both scales from the tokens, switching at `sm`', () => {
  const { rule, media } = activeScale(BASE)
  assert.equal(media.params, `not all and (min-width: ${breakpoint.sm})`)
  const base = declarations(rule)
  const narrow = { ...base, ...declarations(media) }
  for (const step of steps) {
    assert.deepEqual([base[`--kui-text-${step}`], base[`--kui-text-${step}--line-height`]], [...typeScale[step]])
    assert.deepEqual([narrow[`--kui-text-${step}`], narrow[`--kui-text-${step}--line-height`]], [...typeScaleMobile[step]])
  }
})

test('Tailwind v4: the utilities read the active step, and an app’s @theme replaces it', async () => {
  const css = await compileV4()
  assert.match(css, /\.text-tiny \{\s*font-size: var\(--text-tiny\)/)
  for (const step of steps) assert.ok(css.includes(`--text-${step}: var(--kui-text-${step});`), step)
  const own = await compileV4('@theme { --text-tiny: 20px; }')
  assert.ok(own.includes('--text-tiny: 20px;'))
  assert.ok(!own.includes('--text-tiny: var(--kui-text-tiny);'))
})

test('Tailwind v3: the utilities read the active step, after the app’s own value', async () => {
  const css = await compileV3(BASE)
  activeScale(css)
  const root = postcss.parse(css)
  for (const step of steps) {
    const rule = root.nodes.find((n): n is Rule => n.type === 'rule' && n.selector === `.text-${step}`)
    assert.ok(rule, `.text-${step}`)
    assert.deepEqual(declarations(rule), {
      'font-size': `var(--kui-v3-text-${step}, var(--kui-text-${step}, ${typeScale[step][0]}))`,
      'line-height': `var(--kui-v3-text-${step}--line-height, var(--kui-text-${step}--line-height, ${typeScale[step][1]}))`,
    })
  }
  // The override is the app's to set: the main stylesheet only names it in a comment.
  assert.deepEqual(Object.keys(declarations(postcss.parse(BASE))).filter((p) => p.startsWith('--kui-v3-')), [])
})

test('the deprecated mobile-type.css only repeats the mapping, in @layer theme', () => {
  const [layer, ...rest] = postcss.parse(MOBILE).nodes.filter((n) => n.type !== 'comment')
  assert.equal(rest.length, 0)
  assert.ok(layer.type === 'atrule' && layer.name === 'layer' && layer.params === 'theme')
  const layered = declarations(layer)
  for (const step of steps) {
    for (const name of [step, `${step}--line-height`]) {
      assert.equal(layered[`--text-${name}`], `var(--kui-text-${name})`)
      assert.equal(layered[`--kui-v3-text-${name}`], `var(--text-${name})`)
    }
  }
})

test('React Native keeps its own scale', () => {
  assert.deepEqual(native.nativeType.mini, { size: 10, line: 13 })
  assert.deepEqual(native.nativeType.title, { size: 22, line: 30 })
  assert.doesNotMatch(readFileSync(join(ROOT, 'src/native/index.ts'), 'utf8'), /typeScaleMobile/)
})

test('the deprecated stylesheet is still exported and copied to dist', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  assert.equal(pkg.exports['./css/mobile-type'], './dist/css/mobile-type.css')
  assert.match(readFileSync(join(ROOT, 'scripts/copy-assets.ts'), 'utf8'), /mobile-type\.css/)
})
