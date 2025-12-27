# Sequentyol

Interactive visualizations of mathematical sequences. Explore the beauty of numbers through engaging graph explorations.

## Projects

| Project | Description | URL |
|---------|-------------|-----|
| **Landing** | Main landing page | [sequentyol.com](https://sequentyol.com) |
| **Alyqon** | Aliquot sequence explorer - perfect numbers, amicable pairs, sociable cycles | [alyqon.sequentyol.com](https://alyqon.sequentyol.com) |
| **Collatz** | Collatz conjecture visualizer - 3n+1 problem, hailstone sequences | [collatz.sequentyol.com](https://collatz.sequentyol.com) |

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

MIT
