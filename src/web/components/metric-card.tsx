import { useId, useLayoutEffect, useRef, type HTMLAttributes, type ReactNode } from 'react'
import { Icon } from '../primitives/icon'
import type { IconName } from '../primitives/icon'
import { cn } from '../utils/cn'
import { eyebrow } from '../utils/type-roles'

export type MetricCardSize = 'xs' | 'compact' | 'comfortable'

export interface MetricCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  label: ReactNode
  value: ReactNode
  /** A line under the value: a comparison, a period, a hint. */
  description?: ReactNode
  /**
   * Where the `description` sits: `below` the value (default), or `above` it,
   * so a change reads before the figure and what hangs under the figure (its
   * USD equivalent, say) stays with it.
   */
  descriptionPlacement?: 'below' | 'above'
  /**
   * Keep the line a `MetricFigure`'s `usd` takes free when the value has none,
   * so the figure sits at the same height on every tile of a row, with or
   * without a USD equivalent.
   */
  reserveSubline?: boolean
  icon?: IconName | ReactNode
  tone?: 'primary' | 'purple' | 'blue' | 'info' | 'warning' | 'success' | 'muted'
  /**
   * `compact` (default) is the phone tile: a 10 px padded chip with a small
   * value, for the wallet's dense metric rows. `comfortable` is the desk tile
   * for panel dashboards: a `p-3` card with the value in `headline`, so the
   * figure — the point of the tile — is the largest text on it. `xs` is the
   * smallest tile: only the `label` (in the `title` style), a large `value` and
   * the large tile's `icon` in the top right corner, with its edge; every other slot (description, change, trend…) is ignored.
   */
  size?: MetricCardSize
  /**
   * Where the icon sits: beside the `label` (the compact layout) or at the
   * `end` of the tile, to the right of the figure (the panel layout).
   * Defaults to `label` for compact and `end` for comfortable.
   */
  iconPlacement?: 'label' | 'end'
  /**
   * A small chart of the figure's recent course, at the end of the tile and
   * as tall as the tile's content: pass `<Sparkline height="fill" />`. Pair
   * it with a `description` that says the change in words or a percentage.
   */
  trend?: ReactNode
  /**
   * Where the trend starts. `full` (default) runs it the tile's full height,
   * beside the label. `below-label` gives the label the full width and starts
   * the trend under it, level with the figure: a shorter tile.
   */
  trendPlacement?: 'full' | 'below-label'
  /**
   * What the figure counts and leaves out, in words, under the label: "Swaps
   * that reached completed, in the period". Set as `caption`, not as the
   * eyebrow, so it reads as a sentence.
   */
  definition?: ReactNode
  /**
   * The change against an earlier period, under the figure and above the
   * description: "↑ 12% vs the previous 30 days". Its words carry the
   * direction; colour, if any, is the caller's accent on them.
   */
  change?: ReactNode
  /**
   * How the label is set: `eyebrow` (default) is the small spaced caps line;
   * `title` is a title-case, semibold line, for large tiles where the label
   * names the card: `subhead` on a `comfortable` tile, `body` on an `xs` or
   * `compact` one.
   */
  labelStyle?: 'eyebrow' | 'title'
}

const toneClasses: Record<NonNullable<MetricCardProps['tone']>, string> = {
  primary: 'bg-primary/10 text-brand',
  purple: 'bg-network-arkade/10 text-network-arkade-fg',
  blue: 'bg-info/10 text-info-fg',
  info: 'bg-info/10 text-info-fg',
  warning: 'bg-warning/10 text-warning-fg',
  success: 'bg-success/10 text-success-fg',
  muted: 'bg-secondary/15 text-secondary-content',
}

/**
 * A single figure with its label: a balance, a count, a rate.
 *
 * The tile is a named group — its accessible name is the label — so a failure
 * that replaces the value (an error line, a dash) is announced as belonging to
 * that metric. Pass `aria-label` to override the name.
 */
export function MetricCard({
  label,
  value,
  description,
  descriptionPlacement = 'below',
  reserveSubline = false,
  icon,
  tone = 'muted',
  size = 'compact',
  iconPlacement,
  trend,
  trendPlacement = 'full',
  definition,
  change,
  labelStyle = 'eyebrow',
  className,
  ...rest
}: MetricCardProps) {
  const labelId = useId()
  const valueRef = useRef<HTMLParagraphElement>(null)
  const comfortable = size === 'comfortable'
  const placement = iconPlacement ?? (comfortable ? 'end' : 'label')
  const extraSmall = size === 'xs'
  // `xs` has no end column, but its large figure still shrinks to fit.
  const hasEnd = extraSmall || placement === 'end' || !!trend
  // Beside the label the icon is a glyph the label's height; at the end of the
  // tile it stands on its own, so it steps up a size.
  const iconBox = comfortable || extraSmall ? 'size-9 rounded-xl shadow-raised' : placement === 'end' ? 'size-7 rounded-lg' : 'size-5 rounded-md'
  const iconGlyph = comfortable || extraSmall ? 'text-icon-lg' : placement === 'end' ? 'text-icon-md' : 'text-icon-xs'

  // The figure never runs into the trend: when it is wider than the column
  // beside the trend, its size steps down (to 60% at the least).
  useLayoutEffect(() => {
    const el = valueRef.current
    const column = el?.parentElement
    if (!el || !column || !hasEnd) return
    const fit = () => {
      el.style.fontSize = ''
      const base = parseFloat(getComputedStyle(el).fontSize)
      let size = base
      while (el.scrollWidth > el.clientWidth + 0.5 && size > base * 0.6) {
        size -= 1
        el.style.fontSize = `${size}px`
      }
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(column)
    return () => observer.disconnect()
  }, [value, hasEnd, comfortable])

  const iconNode = icon ? (
    <span
      data-slot="metric-card-icon"
      className={cn(
        'flex shrink-0 items-center justify-center',
        iconBox,
        toneClasses[tone],
      )}
    >
      {typeof icon === 'string' ? (
        <Icon name={icon as IconName} className={iconGlyph} />
      ) : (
        icon
      )}
    </span>
  ) : null

  const labelNode = (
    <span
      id={labelId}
      data-slot="metric-card-label"
      className={
        labelStyle === 'title' || extraSmall
          ? cn('font-semibold text-foreground', comfortable ? 'text-subhead' : 'text-body')
          : cn(eyebrow, 'text-muted-foreground')
      }
    >
      {label}
    </span>
  )

  const surface = comfortable
    ? 'rounded-2xl bg-card/55 backdrop-blur-xl backdrop-saturate-150 bg-gradient-card-hero p-3 shadow-card'
    : 'rounded-xl bg-card/55 backdrop-blur-xl backdrop-saturate-150 bg-gradient-card-hero p-2.5 shadow-raised'

  const descriptionNode = description ? (
    <p
      data-slot="metric-card-description"
      className={cn('m-0 text-muted-foreground', comfortable ? 'text-caption' : 'text-xxs')}
    >
      {description}
    </p>
  ) : null

  const figureNodes = (
    <>
      {descriptionPlacement === 'above' && descriptionNode}
      <p
        ref={valueRef}
        data-slot="metric-card-value"
        className={cn(
          'group/value m-0 font-bold tabular-nums text-foreground',
          hasEnd && 'whitespace-nowrap',
          comfortable ? 'text-headline' : 'text-body',
        )}
      >
        {value}
        {reserveSubline && (
          // Hidden when the value draws its own USD line (see `MetricFigure`).
          <span
            aria-hidden="true"
            data-slot="metric-card-subline-space"
            className="invisible mt-0.5 block text-caption font-medium group-has-[[data-slot=metric-figure-usd]]/value:hidden"
          >
            &nbsp;
          </span>
        )}
      </p>
      {change && (
        <p data-slot="metric-card-change" className={cn('m-0 tabular-nums text-foreground', comfortable ? 'text-caption' : 'text-xxs')}>
          {change}
        </p>
      )}
      {descriptionPlacement === 'below' && descriptionNode}
    </>
  )

  if (extraSmall) {
    return (
      <div
        role="group"
        aria-labelledby={rest['aria-label'] ? undefined : labelId}
        data-slot="metric-card"
        data-size={size}
        // The large tile's surface (and so its edge).
        className={cn(surface, 'rounded-2xl p-3 shadow-card', 'space-y-1', className)}
        {...rest}
      >
        <div className="flex items-start justify-between gap-2">
          {/* A long title ends in an ellipsis rather than pushing the icon out. */}
          <div className="min-w-0 truncate">{labelNode}</div>
          {iconNode}
        </div>
        <p
          ref={valueRef}
          data-slot="metric-card-value"
          className="m-0 whitespace-nowrap text-headline font-bold tabular-nums text-foreground"
        >
          {value}
        </p>
      </div>
    )
  }

  if (trend && trendPlacement === 'below-label') {
    // The label spans the tile; under it the figure and the trend share a
    // row, the trend as tall as the figure and its lines.
    return (
      <div
        role="group"
        aria-labelledby={rest['aria-label'] ? undefined : labelId}
        data-slot="metric-card"
        data-size={size}
        data-trend-placement="below-label"
        className={cn(surface, 'flex flex-col gap-2', className)}
        {...rest}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1.5">
            {placement === 'label' && iconNode}
            {labelNode}
          </div>
          {placement === 'end' && iconNode}
        </div>
        {definition && (
          <p data-slot="metric-card-definition" className="m-0 -mt-1 text-caption text-muted-foreground">
            {definition}
          </p>
        )}
        <div className="flex items-stretch justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">{figureNodes}</div>
          <div data-slot="metric-card-trend" className="min-h-0 shrink-0">
            {trend}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      role="group"
      aria-labelledby={rest['aria-label'] ? undefined : labelId}
      data-slot="metric-card"
      data-size={size}
      className={cn(
        surface,
        hasEnd ? 'flex items-stretch justify-between gap-3' : 'space-y-1',
        className,
      )}
      {...rest}
    >
      {/* With an end column the text splits in two: the label and definition
          stay at the top, the figure and its change sit at the bottom, level
          with the foot of the trend. */}
      <div className={hasEnd ? 'flex min-w-0 flex-1 flex-col justify-between gap-4' : 'contents'}>
        <div className={hasEnd ? (labelStyle === 'title' ? 'space-y-0' : 'space-y-1') : 'contents'}>
        <div className="flex items-center gap-1.5">
          {placement === 'label' && iconNode}
          {labelNode}
        </div>
        {definition && (
          <p data-slot="metric-card-definition" className="m-0 text-caption text-muted-foreground">
            {definition}
          </p>
        )}
        </div>
        <div className={hasEnd ? 'space-y-1' : 'contents'}>{figureNodes}</div>
      </div>
      {hasEnd && (
        <div className="flex shrink-0 flex-col items-end justify-between gap-3">
          {placement === 'end' && iconNode}
          {trend && (
            <div data-slot="metric-card-trend" className="min-h-0 flex-1">
              {trend}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
