# SOL Low Call — Prediction: Solana's Lowest Price in the Next 24 Hours

[![make.fun](https://make.fun/badge/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b.svg)](https://make.fun/c/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b)
[![rank](https://make.fun/badge/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b/ikiroki15-web/entry-u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b/rank.svg)](https://make.fun/c/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b)
[![reward](https://make.fun/badge/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b/ikiroki15-web/entry-u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b/reward.svg)](https://make.fun/c/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b)

A small program that predicts Solana's lowest price in USD over the next
24 hours and writes it as a single line to `/output/entry.txt`.

## How it works

`main.ts` reads a frozen market snapshot (`data.json`, captured from the
CoinGecko public API at build time, 8 Dec 2026 21:27 WIB) and derives one
exact call from it:

- **Support** — the nearest round dollar below the 24h low ($57).
- **Shelf** — the weekly low plus 40% of the gap between the weekly low and
  the 24h low: the next resting-bid shelf once support breaks.
- **Reason** — the weekly slide (-18.8%) and the 24h volume ($3.0B) behind it.

The run is fully deterministic and needs no network access.

## Run

```sh
node main.ts
cat /output/entry.txt
```

## Entry

Built for the [make.fun competition](https://make.fun/c/u-hazel-puffin-53-prediction-solana-s-lowest-price-in-69a8448b).
