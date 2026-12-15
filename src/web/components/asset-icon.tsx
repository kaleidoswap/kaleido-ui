import { useEffect, useState } from 'react'
import { getFallbackAssetIconUrl, useAssetIcon } from '../hooks/use-asset-icon'
import { protocolIcons } from '../assets/protocol-icons'
import { cn } from '../utils/cn'

interface AssetIconProps {
  /** Small network glyph pinned to the icon's bottom-right corner. */
  networkLogoSrc?: string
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

const LOCAL_ICONS: Record<string, string> = {
  BTC: '/icons/bitcoin/bitcoin-logo.svg',
  ARKADE: '/icons/arkade/arkade-icon.svg',
  // Bundled data-URIs (protocolIcons) — host apps don't serve /icons/rgb or
  // /icons/liquid, and a missing host asset renders as a permanently broken
  // image (onError bails early for local icons). protocolIcons is a Partial
  // for type reasons but these keys are always defined.
  RGB: protocolIcons.RGB20!,
  SPARK: '/icons/spark/Asterisk/Spark Asterisk White.svg',
  LIQUID: protocolIcons.Liquid!,
  'L-BTC': protocolIcons.Liquid!,
}

/**
 * Renders a circular asset icon.
 * First checks local SVG map, then tries CDN, then placeholder.
 */
export function AssetIcon({ networkLogoSrc, ...props }: AssetIconProps) {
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

function BaseAssetIcon({ ticker, logoUri, cdnBaseUrl, size = 40, className }: Omit<AssetIconProps, 'networkLogoSrc'>) {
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

  const bgColor = ASSET_COLORS[normTicker] || 'bg-secondary'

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
          className="object-cover w-full h-full"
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
        'rounded-full flex items-center justify-center font-bold text-foreground shadow-inner',
        bgColor,
        className
      )}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {ticker.charAt(0).toUpperCase()}
    </div>
  )
}
