const TICKER_ITEMS = [
  { symbol: 'AAPL', delta: 1.24 },
  { symbol: 'MSFT', delta: 0.62 },
  { symbol: 'TSLA', delta: -2.18 },
  { symbol: 'NVDA', delta: 3.05 },
  { symbol: 'AMZN', delta: -0.41 },
  { symbol: 'GOOGL', delta: 0.88 },
  { symbol: 'META', delta: -1.02 },
  { symbol: 'NFLX', delta: 1.77 },
];

function TickerRow() {
  return (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {TICKER_ITEMS.map((item) => (
        <span key={item.symbol} className="flex items-center gap-2 font-mono text-xs">
          <span className="text-faint">{item.symbol}</span>
          <span className={item.delta >= 0 ? 'text-gain' : 'text-loss'}>
            {item.delta >= 0 ? '▲' : '▼'} {Math.abs(item.delta).toFixed(2)}%
          </span>
        </span>
      ))}
    </div>
  );
}

// Purely decorative market-flavor strip; not wired to live data, so it's
// clearly presentational rather than a claim about real prices.
export default function TickerTape() {
  return (
    <div className="overflow-hidden border-b border-border-soft bg-surface/60 py-2">
      <div className="flex w-max animate-ticker">
        <TickerRow />
        <TickerRow />
      </div>
    </div>
  );
}
