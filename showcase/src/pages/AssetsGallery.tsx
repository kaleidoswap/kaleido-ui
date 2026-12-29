import { AssetIdentity, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'kaleido-ui'
import type { AssetOnNetwork, NetworkType } from 'kaleido-ui'
import { Demo } from './blocks'

// Every asset on every network it is shown on, and every pair of them. The
// logos are the External logos page's files; the library's network marks are
// the same files, bundled. A new asset or network is one entry here.

const ASSETS: { ticker: string; logoUri: string; networks: NetworkType[] }[] = [
  { ticker: 'BTC', logoUri: '/logos/protocols/bitcoin.svg', networks: ['L1', 'LN', 'Spark', 'Arkade', 'Liquid'] },
  { ticker: 'USDT', logoUri: '/logos/assets/usdt-background.svg', networks: ['RGB20', 'Liquid', 'Taproot'] },
  { ticker: 'USDB', logoUri: '/logos/assets/usdb.svg', networks: ['Spark'] },
  { ticker: 'XAUT', logoUri: '/logos/assets/xaut-background.svg', networks: ['RGB20'] },
]

const NETWORK_NAMES: Partial<Record<NetworkType, string>> = {
  L1: 'On-chain',
  LN: 'Lightning',
  RGB20: 'RGB',
  Taproot: 'Taproot Assets',
}

interface Listed extends AssetOnNetwork {
  network: NetworkType
  /** The asset's name on that network: Liquid's are written L-BTC, L-USDT. */
  name: string
  networkName: string
}

const LISTED: Listed[] = ASSETS.flatMap(({ ticker, logoUri, networks }) =>
  networks.map((network) => ({
    ticker,
    logoUri,
    network,
    name: network === 'Liquid' ? `L-${ticker}` : ticker,
    networkName: NETWORK_NAMES[network] ?? network,
  })),
)

const PAIRS = LISTED.flatMap((from, index) => LISTED.slice(index + 1).map((to) => [from, to] as const))

const logo = ({ ticker, logoUri, network }: Listed): AssetOnNetwork => ({ ticker, logoUri, network })
const on = (name: string, network: NetworkType) => LISTED.find((item) => item.name === name && item.network === network)!

const SWAPS = [
  { from: on('BTC', 'LN'), to: on('L-USDT', 'Liquid'), kind: 'Reverse', sent: '0.0003107 BTC', received: '15.02 L-USDT', sentUsd: '$15.10', receivedUsd: '$15.02' },
  { from: on('BTC', 'L1'), to: on('L-BTC', 'Liquid'), kind: 'Chain', sent: '0.02426287 BTC', received: '0.02418 L-BTC', sentUsd: '$1,178.83', receivedUsd: '$1,174.81' },
  { from: on('L-BTC', 'Liquid'), to: on('USDT', 'RGB20'), kind: 'Atomic', sent: '0.0051 L-BTC', received: '246.90 USDT', sentUsd: '$247.80', receivedUsd: '$246.90' },
]

export function AssetsGallery() {
  return (
    <div className="flex flex-col gap-16">
      <Demo title="Asset + network" use="AssetIdentity with one asset: its logo, and the network it is on as the badge.">
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {LISTED.map((item) => (
            <AssetIdentity key={`${item.name}-${item.network}`} assets={[logo(item)]} label={item.name} detail={item.networkName} />
          ))}
        </div>
      </Demo>
      <Demo title="Pairs" use="AssetIdentity with two assets: every combination of the ones above, each pair once.">
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {PAIRS.map(([from, to]) => (
            <AssetIdentity
              key={`${from.name}-${from.network}-${to.name}-${to.network}`}
              assets={[logo(from), logo(to)]}
              label={`${from.name}/${to.name}`}
              detail={`${from.networkName} → ${to.networkName}`}
            />
          ))}
        </div>
      </Demo>
      <Demo title="In a table" use="The pair with the kind of swap, then each side with its amount and USD value.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pair</TableHead>
              <TableHead>Sent</TableHead>
              <TableHead>Received</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SWAPS.map(({ from, to, kind, sent, received, sentUsd, receivedUsd }) => (
              <TableRow key={sent}>
                <TableCell className="whitespace-nowrap py-5">
                  <AssetIdentity assets={[logo(from), logo(to)]} label={`${from.name}/${to.name}`} detail={kind} />
                </TableCell>
                <TableCell className="whitespace-nowrap py-5 tabular-nums">
                  <AssetIdentity assets={[logo(from)]} label={sent} detail={sentUsd} />
                </TableCell>
                <TableCell className="whitespace-nowrap py-5 tabular-nums">
                  <AssetIdentity assets={[logo(to)]} label={received} detail={receivedUsd} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Demo>
    </div>
  )
}
