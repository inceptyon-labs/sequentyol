<div align="center">
  <img src="apps/landing/public/s.webp" alt="Sequentyol" width="120" />
  <h1>Sequentyol</h1>
  <p><em>Where numbers come alive</em></p>
</div>

---

## The Story

It started with a whiteboard covered in arrows and numbers.

My son had discovered the Collatz conjecture—pick any number, if it's even divide by 2, if it's odd multiply by 3 and add 1. He was convinced there was a pattern hiding in the chaos, drawing sequence after sequence, connecting numbers with lines until the whiteboard ran out of space.

"Dad, I can see it in my head but I can't draw it fast enough."

So we built Sequentyol together. What began as a simple visualizer for his 3n+1 explorations grew into something more—a playground for mathematical curiosity. We added aliquot sequences when he discovered that 220 and 284 were "best friends" (amicable numbers, as mathematicians call them). Each app is a window into the hidden structures that connect numbers in ways that still surprise us.

These tools are for anyone who's ever stared at a sequence and wondered *where does it go?*

---

## Apps

<table>
<tr>
<td align="center" width="50%">
<img src="apps/landing/public/collatz.webp" alt="Collatz" width="80" /><br/>
<h3><a href="https://collatz.sequentyol.com">Collatz</a></h3>
<p>Explore the famous 3n+1 problem. Watch numbers rise and fall through hailstone sequences, visualize the branching tree of all paths to 1, and hunt for record-breaking stopping times. Race up to five numbers to 1, change the rule and look for new loops, or print thousands of paths as a poster. Every number anyone has tried reaches 1—but the journey is where the magic lives.</p>
</td>
<td align="center" width="50%">
<img src="apps/landing/public/alyqon.webp" alt="Alyqon" width="80" /><br/>
<h3><a href="https://alyqon.sequentyol.com">Alyqon</a></h3>
<p>Dive into aliquot sequences—chains of numbers linked by their divisor sums. Discover perfect numbers that equal their divisor sums, amicable pairs that point to each other, and sociable cycles that loop through mathematical friendship. Some sequences terminate, others spiral into mystery: follow 276 past 50 digits, or collect every perfect, amicable and sociable number up to 10 million.</p>
</td>
</tr>
</table>

The [landing page](https://sequentyol.com) shows both sequences for any number you type, has a page for every number up to a billion (try [220](https://sequentyol.com/n/220)), and a new number to guess each day. It also explains [the sequences nobody has solved](https://sequentyol.com/unsolved-aliquot-sequences), [perfect, amicable and sociable numbers](https://sequentyol.com/perfect-amicable-sociable-numbers) and [how the coral is drawn](https://sequentyol.com/collatz-coral).

---

## Monorepo Structure

```
sequentyol/
├── apps/
│   ├── landing/          # Landing page (sequentyol.com)
│   ├── alyqon/           # Aliquot sequence explorer
│   └── collatz/          # Collatz conjecture visualizer
├── packages/
│   ├── ui/               # @sequentyol/ui - Shared components & theming
│   └── math/             # @sequentyol/math - Shared math utilities
├── pnpm-workspace.yaml
├── turbo.json
└── tailwind.config.base.cjs
```

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build:** Vite + Turborepo
- **Styling:** Tailwind CSS with CSS custom properties
- **State:** Zustand with persistence
- **Animation:** Motion
- **Graphs:** react-force-graph-2d (D3-based)
- **Package Manager:** pnpm

## Getting Started

```bash
# Install dependencies
pnpm install

# Run all apps in development
pnpm dev

# Run specific app
pnpm --filter @sequentyol/landing dev
pnpm --filter @sequentyol/alyqon dev
pnpm --filter @sequentyol/collatz dev

# Build all
pnpm build

# Build specific app
pnpm --filter @sequentyol/collatz build

# Check
pnpm lint && pnpm type-check && pnpm test
```

## Themes

All apps support three themes:
- **Light** - Clean, bright interface
- **Natural** - Warm, earth tones
- **Dark** - Easy on the eyes

Theme preference is persisted in localStorage.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Cloudflare Pages deployment instructions.

## License

[MIT](./LICENSE)
