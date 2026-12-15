import type { ReactNode } from 'react'
import { Button } from '../primitives/button'
import { TransactionCard } from './transaction-card'
import { NetworkBadge, type NetworkType } from './network-badge'
import { SwapBadge } from './swap-badge'
import { LoadingCard, ErrorCard } from './page-shell'
import type { StatusType } from './status-badge'
import { cn } from '../utils/cn'

export interface ActivityListItem<TData = unknown> {
  id: string
  direction: 'inbound' | 'outbound'
  status: StatusType
  displayAmount: string
  unit?: string
  /** Secondary amount under the unit (e.g. the sats leg of an asset transfer). */
  subAmount?: string
  timestamp: number
  onSubAmountInfo?: () => void
  network?: NetworkType
  /**
   * Destination network, when the entry crossed a boundary (a Boltz swap into
   * Arkade, an on-chain deposit onboarding into Spark). Renders `network → networkTo`
   * so the hop is legible without reading the label.
   */
  networkTo?: NetworkType
  /** Network glyph on the collapsed card, independent of the expanded `network` subheader. */
  networkBadge?: ReactNode
  label?: string
  data?: TData
}

export interface ActivityListProps<TData = unknown> {
  items: ActivityListItem<TData>[]
  isLoading?: boolean
  error?: string | null
  hasActiveFilters?: boolean
  expandedId?: string | null
  onExpandedChange?: (id: string | null) => void
  onRetry?: () => void
  onClearFilters?: () => void
  renderEmptyActions?: () => ReactNode
  renderDetails?: (item: ActivityListItem<TData>) => ReactNode
  emptyIcon?: ReactNode
  emptyTitle?: string
  emptyDescription?: string
  filteredEmptyTitle?: string
  filteredEmptyDescription?: string
}

function DefaultEmptyIcon({ name }: { name: string }) {
  return (
    <span className="material-symbols-outlined text-foreground/30" style={{ fontSize: '32px' }}>
      {name}
    </span>
  )
}

export function ActivityList<TData = unknown>({
  items,
  isLoading = false,
  error,
  hasActiveFilters = false,
  expandedId = null,
  onExpandedChange,
  onRetry,
  onClearFilters,
  renderEmptyActions,
  renderDetails,
  emptyIcon,
  emptyTitle = 'No transactions yet',
  emptyDescription = 'Your transaction history will appear here once you start using your wallet.',
  filteredEmptyTitle = 'No matching transactions',
  filteredEmptyDescription = 'Try adjusting your search, status, or network filter.',
}: ActivityListProps<TData>) {
  if (isLoading) {
    return <LoadingCard message="Loading activity..." />
  }

  if (error && items.length === 0) {
    return <ErrorCard title="Failed to load" description={error} onRetry={onRetry} />
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-white/5">
          {emptyIcon ?? <DefaultEmptyIcon name="receipt_long" />}
        </div>
        <h3 className="mb-1 text-base font-semibold">
          {hasActiveFilters ? filteredEmptyTitle : emptyTitle}
        </h3>
        <p className="mb-4 max-w-[240px] text-center text-xs text-white/70">
          {hasActiveFilters ? filteredEmptyDescription : emptyDescription}
        </p>
        {hasActiveFilters && onClearFilters ? (
          <Button variant="surface" size="sm" onClick={onClearFilters}>
            Clear Filters
          </Button>
        ) : (
          renderEmptyActions?.()
        )}
      </div>
    )
  }

  return (
    <div className="space-y-2.5">
      {items.map((item) => {
        const isExpanded = expandedId === item.id
        const details = renderDetails?.(item)

        return (
          <div
            key={item.id}
            className="relative overflow-hidden rounded-2xl bg-card bg-none shadow-inner transition-all animate-in fade-in slide-in-from-bottom-2 duration-500"
          >
            <TransactionCard
              direction={item.direction}
              networkBadge={item.networkBadge}
              status={item.status}
              displayAmount={item.displayAmount}
              unit={item.unit}
              subAmount={item.subAmount}
              onSubAmountInfo={item.onSubAmountInfo}
              timestamp={item.timestamp}
              onClick={() => onExpandedChange?.(isExpanded ? null : item.id)}
              // Stays above the details, which tuck underneath its rounded
              // bottom corners.
              className={cn('relative z-[1] bg-card', isExpanded && 'shadow-none')}
            />
            {isExpanded && (
              // -mt-4/pt-4 slides the details up behind the card's bottom
              // radius, so the corner notches show the details' own
              // background instead of the darker container.
              <div className="-mt-4 pt-4 animate-in slide-in-from-top-2 duration-300">
                {(item.network || item.label) && (
                  <div className="flex items-center gap-1.5 px-3 py-2.5">
                    {item.network &&
                      (item.networkTo ? (
                        <SwapBadge from={item.network} to={item.networkTo} size="sm" />
                      ) : (
                        <NetworkBadge network={item.network} showLabel />
                      ))}
                    {item.label && (
                      <span className="text-xxs font-medium text-muted-foreground">
                        {item.label}
                      </span>
                    )}
                  </div>
                )}
                {details && <div className="space-y-1.5 px-3 pb-3 pt-1">{details}</div>}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
