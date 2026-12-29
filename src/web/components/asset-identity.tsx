import type { ReactNode } from 'react'
import { AssetIcon } from './asset-icon'
import type { NetworkType } from './network-badge'
import { cn } from '../utils/cn'

export interface AssetOnNetwork {
  ticker: string
  /** The network the asset is on, drawn as the badge on its logo. */
  network?: NetworkType
  /** A logo to use instead of the built-in one for this ticker. */
  logoUri?: string
}

export interface AssetIdentityProps {
  /** One asset, or the two sides of a pair. */
  assets: readonly [AssetOnNetwork] | readonly [AssetOnNetwork, AssetOnNetwork]
  /** The first line: a pair ("BTC/L-USDT"), or an amount ("0.0003107 BTC"). */
  label: ReactNode
  /** The quieter second line: the networks, the kind of swap, a USD value. */
  detail?: ReactNode
  /** The logos' size in px. Badge, gaps and overhang follow it. */
  size?: number
  className?: string
}

/**
 * An asset on its network, or a pair of them, beside two lines of text: a
 * swap's pair and the amounts on each side, in a table cell or a list row. The
 * logos are decorative, so the text must name the assets and, where it
 * matters, the networks.
 */
export function AssetIdentity({ assets, label, detail, size = 28, className }: AssetIdentityProps) {
  return (
    <span
      data-slot="asset-identity"
      className={cn('inline-flex min-w-0 items-center', className)}
      style={{ gap: Math.round(size * 0.54) }}
    >
      <span aria-hidden="true" className="inline-flex shrink-0" style={{ gap: Math.round(size * 0.18) }}>
        {assets.map((asset, index) => (
          <AssetIcon key={index} {...asset} size={size} className="shadow-none" />
        ))}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-body leading-tight text-foreground">{label}</span>
        {detail != null && <span className="text-caption leading-tight text-muted-foreground">{detail}</span>}
      </span>
    </span>
  )
}
