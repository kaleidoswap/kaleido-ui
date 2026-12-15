import type { ReactNode } from 'react'
import { cn } from '../utils/cn'
import { StatusIconBadge } from './status-icon-badge'
import type { StatusType } from './status-badge'

export interface TransactionCardProps {
  /** Direction of the transaction */
  direction: 'inbound' | 'outbound'
  /** Status of the transaction */
  status: StatusType
  /** Formatted amount string (e.g. "1,234") */
  displayAmount: string
  /** Unit label appended to the amount line (e.g. "USDT"). Omit when the
   * formatted amount already carries its unit ("1 234 sats"). */
  unit?: string
  /** Secondary amount under the unit — e.g. the sats leg an asset transfer
   * rode on ("588 sats" for an RGB-LN payment or an Arkade asset VTXO). */
  subAmount?: string
  /** When set, renders an info affordance next to subAmount (e.g. to open a
   * modal explaining the carrier UTXO/VTXO value). Click doesn't bubble. */
  onSubAmountInfo?: () => void
  /** Unix timestamp in seconds */
  timestamp: number
  onClick?: () => void
  className?: string
  /** Network glyph shown next to the title. */
  networkBadge?: ReactNode
}

export function TransactionCard({
  direction,
  status,
  displayAmount,
  unit,
  subAmount,
  onSubAmountInfo,
  timestamp,
  onClick,
  className,
  networkBadge,
}: TransactionCardProps) {
  const isInbound = direction === 'inbound'

  const formatDate = (ts: number) =>
    new Date(ts * 1000).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })

  const statusStyle = {
    success:   { base: 'bg-primary/10', hover: 'hover:bg-primary/15' },
    completed: { base: 'bg-primary/10', hover: 'hover:bg-primary/15' },
    pending:   { base: 'bg-warning/10', hover: 'hover:bg-warning/15' },
    failed:    { base: 'bg-danger/10',  hover: 'hover:bg-danger/15' },
    error:     { base: 'bg-danger/10',  hover: 'hover:bg-danger/15' },
  }[status] ?? { base: 'bg-surface-card', hover: 'hover:bg-surface-elevated' }

  const iconStyle = {
    success:   'bg-primary/20 text-primary',
    completed: 'bg-primary/20 text-primary',
    pending:   'bg-warning/20 text-warning',
    failed:    'bg-danger/20 text-danger',
    error:     'bg-danger/20 text-danger',
  }[status] ?? 'bg-accent text-muted-foreground'

  const textColor = {
    success:   'text-primary',
    completed: 'text-primary',
    pending:   'text-warning',
    failed:    'text-danger',
    error:     'text-danger',
  }[status] ?? 'text-foreground'

  return (
    <div
      className={cn(
        'rounded-2xl p-4 backdrop-blur-xl flex items-center justify-between transition-all shadow-sm relative overflow-hidden group',
        statusStyle.base,
        onClick && `cursor-pointer active:scale-[0.98] ${statusStyle.hover}`,
        className
      )}
      onClick={onClick}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      <div className="flex items-center gap-3 relative z-10">
        {/* Status lives on the icon (small badge bottom-right) instead of a
            full-width chip — the row keeps title + date on one line. */}
        <StatusIconBadge
          status={status}
          icon={
            <div
              className={cn(
                'size-11 rounded-full flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform',
                iconStyle
              )}
            >
              <span className="material-symbols-outlined text-icon-xl">
                {isInbound ? 'arrow_downward' : 'arrow_outward'}
              </span>
            </div>
          }
        />
        <div className="flex flex-col">
          <span className="flex items-center gap-1.5">
            <span className="font-bold text-sm tracking-wide text-foreground">
              {isInbound ? 'Received' : 'Sent'}
            </span>
            {networkBadge}
          </span>
          <span className="mt-1 text-tiny text-muted-foreground font-medium tracking-wide">
            {formatDate(timestamp)}
          </span>
        </div>
      </div>
      <div className="text-right relative z-10">
        {/* Unit rides the amount line in the same status color — a separate
            muted line read as disconnected from its amount. */}
        <p
          className={cn(
            'font-bold text-lg tracking-tight tabular-nums group-hover:opacity-90 transition-opacity',
            textColor
          )}
        >
          {isInbound ? '+' : '-'}
          {displayAmount}
          {unit ? ` ${unit}` : ''}
        </p>
        {subAmount &&
          (onSubAmountInfo ? (
            // The whole sub-line is the hit target; hover feedback is text
            // color only (no background), per design.
            <button
              type="button"
              aria-label="What is this value?"
              onClick={(event) => {
                event.stopPropagation()
                onSubAmountInfo()
              }}
              className="mt-0.5 flex w-full items-center justify-end gap-1 text-tiny text-muted-foreground/70 font-medium tracking-wide tabular-nums transition-colors hover:text-foreground"
            >
              {subAmount}
              <span className="material-symbols-outlined block" style={{ fontSize: '13px' }}>
                info
              </span>
            </button>
          ) : (
            <p className="mt-0.5 flex items-center justify-end gap-1 text-tiny text-muted-foreground/70 font-medium tracking-wide tabular-nums">
              {subAmount}
            </p>
          ))}
      </div>
    </div>
  )
}
