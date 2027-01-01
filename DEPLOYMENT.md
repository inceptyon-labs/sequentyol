# Cloudflare Pages Deployment

This monorepo deploys 3 separate Cloudflare Pages projects from the same repository.

## Prerequisites

1. Push this repo to GitHub
2. Have Cloudflare account with Pages access
3. Own the `sequentyol.com` domain (configured in Cloudflare DNS)

## Setup: Create 3 Pages Projects

### 1. Landing Page (sequentyol.com)

**Cloudflare Pages Settings:**
| Setting | Value |
|---------|-------|
| Project name | `sequentyol-landing` |
| Production branch | `main` |
| Build command | `pnpm install && pnpm --filter @sequentyol/landing build` |
| Build output directory | `apps/landing/dist` |
| Root directory | `/` |

**Environment variables:**
| Variable | Value |
|----------|-------|
| `NODE_VERSION` | `20` |
| `PNPM_VERSION` | `9` |

**Custom domain:** `sequentyol.com` and `www.sequentyol.com`

**Server code:** the build also writes `_worker.js`, which Pages runs for `/n/*` only (see `apps/landing/public/_routes.json`). It sends the finished page of an indexed number, and the empty page with a rewritten head for any other. Those requests count toward the Workers request quota; everything else is served as static files. To test it locally:

```bash
pnpm --filter @sequentyol/landing build
wrangler pages dev apps/landing/dist --compatibility-date=2026-04-01
```

---

### 2. Alyqon (alyqon.sequentyol.com)

**Cloudflare Pages Settings:**
| Setting | Value |
|---------|-------|
| Project name | `sequentyol-alyqon` |
| Production branch | `main` |
| Build command | `pnpm install && pnpm --filter @sequentyol/alyqon build` |
| Build output directory | `apps/alyqon/dist` |
| Root directory | `/` |

**Environment variables:**
| Variable | Value |
|----------|-------|
| `NODE_VERSION` | `20` |
| `PNPM_VERSION` | `9` |

**Custom domain:** `alyqon.sequentyol.com`

---

### 3. Collatz (collatz.sequentyol.com)

**Cloudflare Pages Settings:**
| Setting | Value |
|---------|-------|
| Project name | `sequentyol-collatz` |
| Production branch | `main` |
| Build command | `pnpm install && pnpm --filter @sequentyol/collatz build` |
| Build output directory | `apps/collatz/dist` |
| Root directory | `/` |

**Environment variables:**
| Variable | Value |
|----------|-------|
| `NODE_VERSION` | `20` |
| `PNPM_VERSION` | `9` |

**Custom domain:** `collatz.sequentyol.com`

---

## DNS Configuration

In Cloudflare DNS for `sequentyol.com`:

```
Type    Name       Content                          Proxy
CNAME   @          sequentyol-landing.pages.dev    Proxied
CNAME   www        sequentyol-landing.pages.dev    Proxied
CNAME   alyqon     sequentyol-alyqon.pages.dev     Proxied
CNAME   collatz    sequentyol-collatz.pages.dev    Proxied
```

## Step-by-Step Setup

1. **Push to GitHub**
   ```bash
   cd ~/Development/sequentyol
   git init
   git add .
   git commit -m "Initial commit: Sequentyol monorepo"
   git remote add origin https://github.com/YOUR_USERNAME/sequentyol.git
   git push -u origin main
   ```

2. **Create Landing Project**
   - Go to Cloudflare Dashboard → Pages → Create a project
   - Connect to GitHub, select your repo
   - Use settings from table above
   - Deploy

3. **Create Alyqon Project**
   - Same process, different build settings

4. **Create Collatz Project**
   - Same process, different build settings

5. **Add Custom Domains**
   - For each project: Settings → Custom domains → Add
   - Cloudflare will auto-configure DNS if domain is on Cloudflare

## Build Commands Reference

```bash
# Build all
pnpm build

# Build specific app
pnpm --filter @sequentyol/landing build
pnpm --filter @sequentyol/alyqon build
pnpm --filter @sequentyol/collatz build

# Dev mode
pnpm dev                              # All apps
pnpm --filter @sequentyol/collatz dev # Single app
```

## Troubleshooting

**Build fails with pnpm not found:**
- Ensure `PNPM_VERSION=9` environment variable is set

**Build fails with Node version error:**
- Ensure `NODE_VERSION=20` environment variable is set

**Assets not loading:**
- Check that build output directory is correct
- Verify `_headers` and `404.html` are in the `public/` folder. Don't add a catch-all `_redirects`: missing files would be served as HTML and cached for a year

**Visitors still see the old version:**
- Each site has a service worker (`sw.js`). Pages load from the network first, so a reload shows the new version when online
