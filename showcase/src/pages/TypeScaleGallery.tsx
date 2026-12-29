import { useState } from 'react'
import {
  Button,
  Card,
  CardContent,
  FilterChipGroup,
  MetricCard,
  Pager,
  RecordField,
  RecordItem,
  RecordList,
  SegmentedTabs,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'kaleido-ui'
import { typeScale, typeScaleMobile } from 'kaleido-ui/tokens'
import { Demo } from './blocks'

// kaleido-ui/css/mobile-type before and after. The scale switches on the
// viewport's width, so each side is a real 375 px viewport: an iframe of this
// showcase opened on TypeScalePreview, with and without the stylesheet
// (`?type-scale=mobile`, read in main.tsx).

const PREVIEW = '?preview=type-scale'
const STEPS = Object.keys(typeScale) as (keyof typeof typeScale)[]
const px = ([size, line]: readonly [string, string]) => `${parseInt(size)} / ${parseInt(line)}`

export function TypeScaleGallery() {
  return (
    <div className="flex flex-col gap-16">
      <Demo title="Before and after at 375 px" use="The same dense page and the same classes; only the import differs.">
        <div className="flex flex-wrap gap-8">
          {[
            { title: 'kaleido-ui/css', src: PREVIEW },
            { title: '+ kaleido-ui/css/mobile-type', src: `${PREVIEW}&type-scale=mobile` },
          ].map(({ title, src }) => (
            <figure key={src} className="m-0">
              <figcaption className="mb-3 font-mono text-caption text-muted-foreground">{title}</figcaption>
              <iframe title={title} src={src} width={375} height={780} className="block max-w-none rounded-2xl border-0 shadow-card" />
            </figure>
          ))}
        </div>
      </Demo>
      <Demo title="Values" use="Font size / line height in px. The mobile column applies below 640 px.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Step</TableHead>
              <TableHead>Default</TableHead>
              <TableHead>Mobile</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {STEPS.map((step) => (
              <TableRow key={step}>
                <TableCell className="font-mono">{step}</TableCell>
                <TableCell>{px(typeScale[step])}</TableCell>
                <TableCell>{px(typeScaleMobile[step])}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Demo>
    </div>
  )
}

/** The dense page inside each frame. */
export function TypeScalePreview() {
  const [period, setPeriod] = useState('30d')
  const [status, setStatus] = useState('all')
  return (
    <main className="flex flex-col gap-4 p-4">
      <header>
        <h1 className="m-0 text-main-title font-bold text-foreground">Overview</h1>
        <p className="m-0 mt-1 text-tiny text-muted-foreground">Updated 2 minutes ago</p>
      </header>
      <SegmentedTabs
        aria-label="Period"
        value={period}
        onValueChange={setPeriod}
        options={[
          { value: '7d', label: '7 days' },
          { value: '30d', label: '30 days' },
          { value: '90d', label: '90 days' },
        ]}
      />
      <MetricCard size="comfortable" label="Volume" value="1,284,500" description="sats, last 30 days" icon="show_chart" />
      <div className="grid grid-cols-2 gap-3">
        <MetricCard label="Completed" value="1,204" />
        <MetricCard label="Failed" value="18" tone="warning" />
      </div>
      <FilterChipGroup
        ariaLabel="Status"
        value={status}
        onChange={setStatus}
        options={[
          { value: 'all', label: 'All', count: 1222 },
          { value: 'completed', label: 'Completed', count: 1204 },
          { value: 'failed', label: 'Failed', count: 18 },
        ]}
      />
      <Card>
        <CardContent className="p-0">
          <RecordList aria-label="Swaps">
            {[
              { id: 'swap-7f3a', state: 'completed' as const, sent: '250,000 sats', received: '161.20 USDT' },
              { id: 'swap-91c4', state: 'failed' as const, sent: '80.00 USDT', received: '0 sats' },
            ].map((swap) => (
              <RecordItem
                key={swap.id}
                identifier={swap.id}
                summary="BTC to USDT"
                status={<StatusBadge status={swap.state} />}
                actions={swap.state === 'failed' ? <Button variant="surface" size="sm">Refund</Button> : undefined}
              >
                <RecordField label="Sent">{swap.sent}</RecordField>
                <RecordField label="Received">{swap.received}</RecordField>
              </RecordItem>
            ))}
          </RecordList>
        </CardContent>
      </Card>
      <Pager offset={0} limit={2} returned={2} noun="swaps" onOffsetChange={() => undefined} />
    </main>
  )
}
