# kaleido-ui

Shared UI library for KaleidoSwap — design tokens, web components (Tailwind + Radix), and React Native components extending [WDK UI Kit](https://docs.wdk.tether.io/ui-kits/react-native-ui-kit).

## Installation

```bash
npm install kaleido-ui
```

## Entry Points

| Import | Description |
|--------|-------------|
| `kaleido-ui` | Web components (Tailwind CSS + Radix UI) |
| `kaleido-ui/icons` | Every icon glyph as its own export, plus `createIcon` to build an `Icon` that ships only the glyphs you pass it |
| `kaleido-ui/tokens` | Platform-agnostic design tokens (zero deps) |
| `kaleido-ui/native` | React Native components (WDK + custom) |
| `kaleido-ui/css` | CSS variables (light + dark), keyframes, utilities, and the Tailwind v4 `@theme` tokens |
| `kaleido-ui/css/brand` | Opt-in brand theme: AA-safe light primary, lifted dark danger/info, coloured page wash (import after `kaleido-ui/css`) |
| `kaleido-ui/css/mobile-type` | Opt-in type scale for dense web apps on a phone, below 640 px (import after `kaleido-ui/css`; see [Mobile type scale](#mobile-type-scale-opt-in)) |
| `kaleido-ui/tailwind` | Tailwind **v3** preset built from the tokens |
| `kaleido-ui/brand/*.svg` | Logo files: `kaleidoswap-pictogram.svg`, `kaleidoswap-fullogo-{horizontal,vertical}.svg` (white wordmark) and `-on-light.svg` variants |

> **Tailwind v4 and v3 are both supported.** The library is built with v4.
> On v4, `kaleido-ui/css` carries the whole theme as `@theme` blocks — no
> preset. On v3, which ignores `@theme` and only generates the opacity steps in
> its own scale, use the `kaleido-ui/tailwind` preset *and* import
> `kaleido-ui/css` for the variables it points at. Either way, scan the
> package's `dist` so the components' classes are generated.
> `tests/tailwind-v3-preset.test.tsx` compiles the components with both and
> fails if v3 misses a class v4 generates.

## Quick Start — Web (Tailwind v4)

### 1. Import Tailwind + the kaleido-ui theme

```css
/* styles.css */
@import "tailwindcss";
@import "tw-animate-css";   /* Dialog/Select/Toast enter-exit classes */
@import "kaleido-ui/css";

/* Tell Tailwind which files to scan for classes: yours and the components' */
@source "./src/**/*.{ts,tsx}";
@source "../node_modules/kaleido-ui/dist/web";
```

### Tailwind v3

```js
// tailwind.config.js
module.exports = {
  presets: [require('kaleido-ui/tailwind')],
  content: ['./src/**/*.{ts,tsx}', './node_modules/kaleido-ui/dist/web/**/*.js'],
  plugins: [require('tailwindcss-animate')],
}
```

```css
/* index.css — kaleido-ui/css first: the preset's colours are its variables */
@import 'kaleido-ui/css';
@tailwind base;
@tailwind components;
@tailwind utilities;
```

The preset's colours are the theme's custom properties (opacity modifiers work
through `color-mix`), so light and dark switch at runtime exactly as on v4.

```ts
// main.tsx
import './styles.css'
```

### Mobile type scale (opt-in)

For dense web apps (dashboards, tables, filters) read on a phone. Below the
`sm` breakpoint (40rem, 640 px) the small steps grow and the large ones shrink;
the classes stay the same. Import it after `kaleido-ui/css`, on Tailwind v4 or
v3 (on v3 with the `kaleido-ui/tailwind` preset):

```css
@import "kaleido-ui/css";
@import "kaleido-ui/css/mobile-type";
```

| Step | Default | Below 640 px |
|------|---------|--------------|
| `mini` | 10 / 13 | 11 / 15 |
| `xxs` | 11 / 15 | 12 / 16 |
| `tiny` | 12 / 17 | 13 / 18 |
| `caption`, `body`, `subhead` | 14 / 20, 16 / 24, 18 / 26 | unchanged |
| `title` | 22 / 30 | 20 / 28 |
| `headline` | 30 / 36 | 26 / 32 |
| `main-title` | 38 / 44 | 32 / 38 |

Without the import nothing changes. In JS the values are `typeScaleMobile` from
`kaleido-ui/tokens`. React Native does not use it.

**Overriding the steps at runtime.** Precedence, weakest first:

1. the default scale (`kaleido-ui/css`, or the v3 preset's fallback values);
2. `kaleido-ui/css/mobile-type`, which sets `--text-*` in `@layer theme`;
3. your own CSS on `:root`, outside any layer;
4. an inline style on the root element.

A fixed `--text-tiny: 13px` of yours therefore wins at every width. To keep the
mobile scale and adjust it, build on `--kui-text-*`, the step active at the
current width, which this stylesheet defines:

```css
:root {
  --density: 1.1;
  --text-tiny: calc(var(--kui-text-tiny) * var(--density));
  --text-tiny--line-height: calc(var(--kui-text-tiny--line-height) * var(--density));
}
```

Set `--text-*` on the root, not on an inner element, and never assign
`--kui-text-*` yourself.

**What does not follow it:** chart axis labels (11 px) and the donut's centre
(20 and 11 px) are fixed sizes in the SVG, because the plot's margins are
computed from them; icon sizes (`text-icon-*`) are their own scale. The
showcase's *Type scale* page shows a dense page before and after at 375 px.

### 2. Use Components

```tsx
import { Button, Card, CardContent, StatusBadge, AssetCard } from 'kaleido-ui'

function App() {
  return (
    <Card>
      <CardContent>
        <AssetCard
          ticker="BTC"
          name="Bitcoin"
          displayBalance="0.00142000"
          networks={['L1', 'LN', 'Spark']}
        />
        <StatusBadge status="completed" />
        <Button variant="cta" size="cta">Swap Now</Button>
      </CardContent>
    </Card>
  )
}
```

## Quick Start — React Native

### 1. Install peer dependencies

```bash
npm install @tetherto/wdk-uikit-react-native react-native
```

### 2. Wrap with theme provider

```tsx
import { KaleidoThemeProvider } from 'kaleido-ui/native'

export default function App() {
  return (
    <KaleidoThemeProvider>
      {/* Your app */}
    </KaleidoThemeProvider>
  )
}
```

### 3. Use Components

```tsx
import {
  Balance,
  AmountInput,
  AssetSelector,
  StatusBadge,
  NetworkBadge,
} from 'kaleido-ui/native'
```

## Quick Start — Tokens Only

Works in any JS runtime (Node.js, React Native, web) with zero dependencies.

```ts
import { colors, typeScale, radius, shadow } from 'kaleido-ui/tokens'

console.log(colors.primary)        // '#15E99A'
console.log(colors.network.bitcoin) // '#F7931A'
console.log(typeScale.body)         // ['16px', '24px']
```

## Web Components

### Primitives

| Component | Description |
|-----------|-------------|
| `Button` | 17 variants (default, destructive, outline, secondary, ghost, link, glow, surface, cta, cta-gradient, danger-subtle, danger-quiet, hyperlink, h1, h2, h3, quiet), 11 sizes |
| `Card` | Compositional: Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter |
| `Input` | Form text input with focus ring; `prefix` / `suffix` put a unit (`%`, `bps`) inside the field, beside the typed text |
| `Select` | Select (Radix): Select, SelectTrigger, SelectContent, SelectItem, etc. Past four items, the list caps its height, scrolls, and shows a search field |
| `NativeSelect` | The browser's `<select>` styled as a field (`fieldSurface`, the Select chevron), for a short fixed list in a form or dialog; children are `<option>`s |
| `DropdownMenu` | Dropdown menu (Radix): DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, etc. Searchable past four items, like `Select` |
| `Table` | Table, TableHeader, TableBody, TableRow, TableHead, TableCell, etc. `TableHead` takes `sortable`, `sortDirection` (`'asc' \| 'desc' \| 'none'`) and `onSort`, and sets `aria-sort` |
| `Dialog` | Modal dialog (Radix): Dialog, DialogContent, DialogHeader, DialogTitle, etc. |
| `Tabs` | Tab navigation (Radix): Tabs, TabsList, TabsTrigger, TabsContent. `TabsList` takes `size="compact"` (the card-header bar) and `fullWidth` |
| `SegmentedTabs` | The Tabs bar as a radio group (`options`, `value`, `onValueChange`), full width by default: Test / Live in a form, 7D / 30D / 90D in a card header with `size="compact"` |
| `Label` | Form label (Radix) |
| `Toast` | Toast notifications (Radix): Toast, ToastProvider, Toaster |
| `Icon` | Inline SVG icon by name, with size variants (xs-2xl). Looking a name up means shipping the whole set; see below |
| `Icons` | Named icon shortcuts (Icons.Send, Icons.Receive, Icons.Swap, etc.) |

#### Icons and bundle size

The ESM build is one module per component and the package declares no side
effects, so a bundler keeps only what the app imports. `<Icon name="…">` is the
exception: any name can come in at runtime, so it carries every glyph (~75 KB
minified). To ship only the glyphs you draw, import them from `kaleido-ui/icons`
and build your own `Icon`. It takes the same props and the names you give it:

```tsx
import { createIcon, Close, Check, CheckCircleFilled } from 'kaleido-ui/icons'

export const Icon = createIcon({ close: Close, check: Check }, { check: CheckCircleFilled })

<Icon name="close" size="sm" />
<Icon name="check" filled />
```

`IconButton icon="close"` looks the name up the same way; `GlyphButton` is the
same button taking the glyph component (`<GlyphButton icon={Close} label="Close" />`),
and `IconGlyph` draws one glyph at the icon scale (`<IconGlyph glyph={Close} size="sm" />`).

### Shared Components

| Component | Description |
|-----------|-------------|
| `StatusBadge` | Status indicator (success, pending, failed, completed, error) |
| `NetworkBadge` | Network/layer badge (L1, LN, RGB20, RGB21, Spark, Arkade) |
| `Tag` | A label pill with no status dot ("Revenue share", "Markup"); tones `neutral`, `success`, `warning`, `danger`, `info` (blue), `violet`, `bitcoin` |
| `AssetIcon` | Circular asset icon with CDN + fallback chain; `network` adds the network's mark as a badge |
| `AssetIdentity` | An asset on its network, or a pair of them, beside two lines of text (`assets`, `label`, `detail`) |
| `AssetCard` | Asset display with icon, name, networks, balance |
| `TransactionCard` | Transaction row with direction, status, amount |
| `PageHeader` | Sticky header with left/center/right slots |
| `SettingItem` | Settings row with icon, title, description, chevron |
| `SectionLabel` | Uppercase section heading |
| `AlertBanner` | Alert box (error, warning, info, success variants) |
| `ErrorBoundary` | React error boundary with retry UI |
| `KaleidoswapLogo` | Full logo, `orientation="horizontal" \| "vertical"`. Wordmark uses `currentColor`; size with `h-* w-auto` |
| `KaleidoswapMark` | The K pictogram on its own; size with `size-*` |
| `HaloBackdrop` | Decorative drifting brand-colour blobs behind a screen (parent needs `relative isolate`) |
| `TrendChart` | Line/area trend chart with a chart/table switch; pass `view` + `onViewChange` to control the view from the host, or leave them out |
| `RankedTrendPanel` | A ranking beside the chart it drives: items ranked by `value` over their total, the selected one's `series` charted, with an optional 7D / 30D / 90D period; data through props only (`items`, `title`, `onSelect`, `period`, `onPeriodChange`, `selectedId`) |
| `MoneyTrendPanel` | `StatTrendPanel` for money: the figure in BTC with its USD counter-value smaller beside it (`btc`, `usd`, `rows`, `series` in BTC) |
| `StatTrendPanel` | A headline figure with breakdown rows and one action, beside a trend chart (`label`, `value`, `rows`, `action`, `series`, `chartTitle`) |
| `EarningsByPartnerCard` | Deprecated: `RankedTrendPanel` with partner props (`partners`, `revenue`, `swaps`, `volumeSeries`); kept so existing apps keep working |
| `WithdrawAmountInput` | Amount card for the withdraw flow; `unitSlot` replaces the unit label with your own control (e.g. a unit picker) inside the card |

### Hooks and functions

Every function and hook `kaleido-ui` exports. `tests/docs-accuracy.test.tsx`
fails when one is missing here.

| Hook | Description |
|------|-------------|
| `useToast` | Toast state management; `toast()` shows one |
| `useAssetIcon` | Resolves an asset ticker to its CDN icon URL |
| `useCopyToClipboard` | `{ state: 'idle' \| 'copied' \| 'failed', copy, reset }`: a missing or refused clipboard is `failed`, never `copied` |
| `useMediaQuery` | Whether a media query matches, kept up to date; `false` on the server and in jsdom |
| `useIsNarrow` | Narrower than the `sm` breakpoint (40rem): a phone |
| `useThemeMode` | The light/dark mode on the document root, remembered in localStorage (`kaleido-ui:theme`) |
| `useDiscardGuard` | For a dialog holding unsaved input: closing asks first when there is something to lose |
| `useDrawerCollapsed` | Whether the surrounding drawer is folded to its icon rail |

| Function | Description |
|----------|-------------|
| `cn()` | `clsx` + `tailwind-merge`, configured with kaleido-ui's custom scales (`text-title`, `text-icon-md`, `rounded-card`, `shadow-glow-*`, `tracking-eyebrow`) so they are not mistaken for colours and dropped. Use it instead of a local `twMerge`. |
| `toast()` | Shows a toast (see `useToast`) |
| `applyThemeMode(mode)` | Puts `.dark` or `.light` on the document root, without the hook |
| `formatAmount(value, { locale, maximumFractionDigits })` | Groups a number in an explicit locale (default `en-US`): the formatter the amount components share |
| `formatDisplayAmountText(value, { unit, maxDecimals })` | Formats an amount string for display, keeping its unit suffix (`BTC`, `sats`, `mBTC`) and leaving locale-formatted strings intact |
| `getAssetIconUrl(ticker, cdnBaseUrl?)` | The CDN icon URL for a ticker (what `useAssetIcon` returns, without React) |
| `getFallbackAssetIconUrl(seed)` | A generated gradient placeholder icon URL for an asset with no CDN icon |
| `createIcon(outlined, filled?)` | Builds an `Icon` that ships only the glyphs you pass (see above) |
| `isIconName(value)` | Whether a string names a glyph in the set |
| `iconNames` | Every glyph name in the set, sorted: what `Icon name` can draw |
| `eyebrow`, `eyebrowLarge` | The micro-label's class strings (`text-mini font-medium uppercase tracking-eyebrow`, and one step up), for a label the components do not draw |
| `buttonVariants` | `Button`'s variant classes (cva), for an element that must look like a button |
| `avatarVariants` | `Avatar`'s size classes (cva) |
| `cardSurface` | The two card surfaces' classes: `primary` (glass card with edge) and `secondary` (no edge, ranks under a primary card) |
| `networkChipStyle(network)` | A network's chip fill and ink (`{ backgroundColor, color }`), for any surface that stands for that network |
| `getActivityNetworkFilterIcon(filter)` | The icon element for an activity network filter |
| `getAccountNetworkLabel(network)` | `'Mainnet'`, `'Testnet'`, `'Regtest'` or `'Signet'` |
| `getAccountNetworkUi(network)` | Label plus badge and banner classes for an account's network |
| `getAccountStatusUi(status)` | Label and classes for an account status (`ready`, `offline`, `optional`) |
| `defaultClassifyError(error)` | `QueryState`'s fallback classifier: a retryable "Could not load" with the error's message |
| `activeFiltersLabel(count)` | "1 filter applied", "3 filters applied" |
| `seriesColor(slot)` | The chart series colour for a slot (`var(--series-N)`) |
| `chartValueTicks(max, { integer })` | Value-axis ticks from zero whose top is the largest value |
| `chartLabelIndices(count, maxLabels)` | Category indices that get a label: first and last, evenly spaced between |
| `foldSegments(segments)` | Keeps the largest five donut segments and folds the rest into "Other" |
| `trendChartTicks(max)` | `TrendChart`'s value-axis ticks (top = peak) |
| `trendChartLabelIndices(count, maxLabels)` | `TrendChart`'s time-axis label indices |
| `kaleidoswapMarkArtwork`, `kaleidoswapLogoHorizontalArtwork`, `kaleidoswapLogoVerticalArtwork` | The logo's `viewBox` and paths, for drawing it outside React |

The chart helpers are what the chart components use; they are exported for a
custom chart that should follow the same axis and colour rules.

### Brand utilities (from `kaleido-ui/css`)

Additive, per-theme (light by default, `.dark` switches):

| Utility | Use |
|---------|-----|
| `text-brand`, `text-accent-send-fg`, `text-accent-recv-fg` | Brand / send / receive foregrounds that clear WCAG AA in both themes |
| `text-{success,warning,danger,info}-fg` | Status text (the plain `text-warning` etc. are dark-theme values) |
| `text-network-{bitcoin,lightning,liquid,arkade,spark,rgb,taproot}-fg` | Network-hued text |
| `bg-page-brand` | Coloured page wash (mint, violet, sky) |
| `text-gradient-brand` | Brand gradient text, display sizes only |

## Native Components

### From WDK UI Kit (re-exported, themed)

AmountInput, AssetSelector, NetworkSelector, Balance, CryptoAddressInput, QRCode, TransactionItem, TransactionList, SeedPhrase

### Custom

StatusBadge, NetworkBadge, AlertBanner, SectionLabel

## Design Tokens

| Token | Values |
|-------|--------|
| `colors` | primary (#15E99A, dark theme; `lightSemanticColors` for light), surfaces, text, semantic, network, transaction |
| `typeScale` | mini (10px) through main-title (38px) |
| `typeScaleMobile` | The same steps for dense web apps below 640 px, mini (11px) through main-title (32px) |
| `fontFamily` | Satoshi (display), Geist Mono (mono) |
| `fontWeight` | normal (400) through bold (700) |
| `radius` | xs (2px) through full (9999px), plus card, panel, nav, pill |
| `shadow` | glow*, glowPrimary*, glowViolet*, card*, raised, button*, popover, toast |
| `transition` | fast (150ms), default (200ms), slow (300ms) |
| `brandMark` | The logo's three fills (violet, green, mint): paint, never text |
| `themedForeground` | Per-theme AA foregrounds (`brand`, `accent-*-fg`, status and network `-fg`) |
| `brandDepth` | Per-theme page wash, brand gradient and glows |

## Development

```bash
npm install --legacy-peer-deps
npm run build           # Build all entry points
npm run dev             # Watch mode
npm run showcase        # The showcase, on the built package (build first)
npm run api:update      # Rewrite api/exports.txt after changing an export
```

The showcase imports `kaleido-ui` by name, resolved through `exports` to `dist/`,
so it renders what ships: a component it uses must be exported, and one it
defines must be a named demo or listed scaffolding (`npm run check:showcase`).
`api/exports.txt` lists every entry point's exports; CI fails when it differs
from the build (`npm run check:api`).

## License

MIT
