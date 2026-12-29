import { useEffect, useState } from 'react'
import { getFallbackAssetIconUrl, useAssetIcon } from '../hooks/use-asset-icon'
import { protocolIcons } from '../assets/protocol-icons'
import { cn } from '../utils/cn'
import type { NetworkType } from './network-badge'
import { OnchainNetworkIcon } from './network-icon'

interface AssetIconProps {
  /** Small network glyph pinned to the icon's bottom-right corner. */
  networkLogoSrc?: string
  /**
   * The network the asset is on, as a larger badge with the library's own mark:
   * 60% of the logo, over its bottom-right corner. Takes the place of
   * `networkLogoSrc`.
   */
  network?: NetworkType
  ticker: string
  logoUri?: string
  /** CDN base URL for icon resolution (defaults to KaleidoSwap CDN) */
  cdnBaseUrl?: string
  size?: number
  className?: string
}

const ASSET_COLORS: Record<string, string> = {
  BTC: 'bg-transparent',
  ETH: 'bg-asset-eth',
  USDT: 'bg-asset-usdt',
  USDC: 'bg-asset-usdc',
}

// Bundled data-URIs (protocolIcons, the same marks as the showcase's External
// logos): a host app need not serve them, and a missing host asset would render
// as a permanently broken image (onError bails early for local icons).
// protocolIcons is a Partial for type reasons but these keys are always defined.
const LOCAL_ICONS: Record<string, string> = {
  BTC: protocolIcons.Bitcoin!,
  ARKADE: protocolIcons.Arkade!,
  RGB: protocolIcons.RGB20!,
  SPARK: protocolIcons.Spark!,
  LIQUID: protocolIcons.Liquid!,
  'L-BTC': protocolIcons.Liquid!,
}

/**
 * Renders a circular asset icon.
 * First checks local SVG map, then tries CDN, then placeholder.
 */
export function AssetIcon({ networkLogoSrc, network, ...props }: AssetIconProps) {
  if (network) {
    const size = props.size ?? 40
    const box = Math.round(size * 0.6)
    return (
      <span className="relative inline-flex shrink-0">
        <BaseAssetIcon {...props} />
        <span
          data-asset-network-badge=""
          className="absolute flex items-center justify-center overflow-hidden rounded-full bg-background"
          style={{ width: box, height: box, right: -Math.round(size * 0.25), bottom: -Math.round(size * 0.2) }}
        >
          <NetworkMark network={network} />
        </span>
      </span>
    )
  }
  if (!networkLogoSrc) return <BaseAssetIcon {...props} />
  const badge = Math.max(12, Math.round((props.size ?? 40) * 0.4))
  return (
    <span className="relative inline-flex shrink-0">
      <BaseAssetIcon {...props} />
      <span
        data-asset-network-badge=""
        className="absolute -bottom-1 -right-1 flex items-center justify-center rounded-full bg-card ring-2 ring-card"
        style={{ width: badge, height: badge }}
      >
        <img src={networkLogoSrc} alt="" className="h-full w-full rounded-full object-contain" />
      </span>
    </span>
  )
}

/** Marks drawn as a disc fill the badge; the others sit inside it. */
const INSET_MARKS: readonly NetworkType[] = ['Spark', 'RGB20', 'RGB21', 'RGB-L1', 'RGB-LN']

function NetworkMark({ network }: { network: NetworkType }) {
  if (network === 'L1') return <OnchainNetworkIcon className="size-[64%]" />
  return (
    <img
      src={protocolIcons[network]}
      alt=""
      className={cn(
        'object-contain',
        INSET_MARKS.includes(network) ? 'size-[68%]' : 'size-full',
        network === 'Spark' && 'kui-mono-icon',
      )}
    />
  )
}

function BaseAssetIcon({ ticker, logoUri, cdnBaseUrl, size = 40, className }: Omit<AssetIconProps, 'networkLogoSrc' | 'network'>) {
  const normTicker = ticker.toUpperCase()
  const localIcon = LOCAL_ICONS[normTicker]
  const cdnUrl = useAssetIcon(ticker, cdnBaseUrl)
  const fallbackUrl = getFallbackAssetIconUrl(ticker)
  const [useFallback, setUseFallback] = useState(!logoUri && !localIcon && !cdnUrl && !!fallbackUrl)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
    setUseFallback(!logoUri && !localIcon && !cdnUrl && !!fallbackUrl)
  }, [logoUri, localIcon, cdnUrl, fallbackUrl])

  const iconUrl = logoUri
    ? logoUri
    : localIcon
      ? localIcon
      : failed
        ? null
        : useFallback || !cdnUrl
          ? fallbackUrl || null
          : cdnUrl || fallbackUrl || null

  // Unknown assets fall back to a brand-violet disc (gradient + white glyph).
  const bgColor = ASSET_COLORS[normTicker] || 'bg-secondary bg-gradient-violet'

  if (iconUrl) {
    return (
      <div
        className={cn(
          'rounded-full overflow-hidden flex items-center justify-center shadow-inner',
          !localIcon && bgColor,
          className
        )}
        style={{ width: size, height: size }}
      >
        <img
          src={iconUrl}
          alt={`${ticker} icon`}
          width={size}
          height={size}
          className={cn('object-cover w-full h-full', normTicker === 'SPARK' && localIcon && 'kui-mono-icon')}
          onError={() => {
            if (logoUri) {
              setFailed(false)
              setUseFallback(!localIcon && !!fallbackUrl)
              return
            }
            if (localIcon) return
            if (!useFallback && fallbackUrl) {
              setUseFallback(true)
              return
            }
            setFailed(true)
          }}
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-bold shadow-inner',
        bgColor,
        ASSET_COLORS[normTicker] ? 'text-foreground' : 'text-secondary-foreground',
        className
      )}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {ticker.charAt(0).toUpperCase()}
    </div>
  )
}
