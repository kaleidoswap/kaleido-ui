import type { ReactNode } from 'react'
import { Icon } from '../primitives/icon'
import type { IconName } from '../primitives/icon'
import { cn } from '../utils/cn'

type InfoPanelTone = 'default' | 'primary' | 'info' | 'warning' | 'danger' | 'success'

/**
 * How the panel is drawn, independent of its tone.
 * - `flat`: a transparent 10% wash of the tone colour, no shadow (the default).
 * - `raised`: a stronger tint with the card gradient and a drop shadow.
 */
export type InfoPanelVariant = 'flat' | 'raised'

// Tone is carried by the fill alone (DESIGN.md Coherence Rules: no border
// rings on notices/banners — surfaces separate by background layering).
// Colour (fill tint, icon, title) belongs to the tone; gradient and shadow
// belong to the variant.
const toneClass: Record<
  Exclude<InfoPanelTone, 'default'>,
  { fill: string; raisedFill: string; icon: string; title: string }
> = {
  primary: { fill: 'bg-primary/10', raisedFill: 'bg-primary/15', icon: 'text-brand', title: 'text-brand' },
  info: { fill: 'bg-info/10', raisedFill: 'bg-info/15', icon: 'text-info-fg', title: 'text-info-fg' },
  warning: { fill: 'bg-warning/10', raisedFill: 'bg-warning/20', icon: 'text-warning-fg', title: 'text-warning-fg' },
  danger: { fill: 'bg-danger/10', raisedFill: 'bg-danger/20', icon: 'text-danger-fg', title: 'text-danger-fg' },
  success: { fill: 'bg-success/10', raisedFill: 'bg-success/15', icon: 'text-success-fg', title: 'text-success-fg' },
}

// `raised`: a slightly stronger tint, the card gradient and a drop shadow.
// `flat` is just the transparent tint, with no shadow.
const raisedClass = 'bg-gradient-card shadow-raised'

// `default` is already a translucent, blurred, gradient card with its own
// shadow: it has one look, so `variant` does not apply to it.
const defaultTone = {
  panel: 'bg-card/55 backdrop-blur-xl backdrop-saturate-150 bg-gradient-card shadow-card-secondary',
  icon: 'text-secondary-content',
  title: 'text-foreground',
}

export interface InfoPanelProps {
  tone?: InfoPanelTone
  /**
   * `flat` (default) is a plain transparent tint; `raised` is a card with
   * a drop shadow. Ignored for `tone="default"`, which keeps its own card look.
   */
  variant?: InfoPanelVariant
  title?: ReactNode
  icon?: IconName | ReactNode
  children: ReactNode
  className?: string
}

export function InfoPanel({
  tone = 'info',
  variant = 'flat',
  title,
  icon = tone === 'danger' ? 'warning' : tone === 'success' ? 'check_circle' : 'info',
  children,
  className,
}: InfoPanelProps) {
  const styles =
    tone === 'default'
      ? defaultTone
      : {
          panel:
            variant === 'raised'
              ? cn(toneClass[tone].raisedFill, raisedClass)
              : toneClass[tone].fill,
          icon: toneClass[tone].icon,
          title: toneClass[tone].title,
        }
  const renderedIcon =
    typeof icon === 'string' ? (
      <Icon name={icon as IconName} className={cn('mt-0.5 shrink-0 text-icon-xl', styles.icon)} />
    ) : (
      icon
    )

  return (
    <div className={cn('rounded-xl p-4', styles.panel, className)}>
      <div className="flex items-start gap-3">
        {renderedIcon}
        <div className="min-w-0 flex-1">
          {title && <p className={cn('text-body font-bold', styles.title)}>{title}</p>}
          <div className={cn('text-caption leading-relaxed', title ? 'mt-1' : '', styles.title)}>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
