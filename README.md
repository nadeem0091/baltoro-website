# BALTORO

Fine & wholesale gemstones from Gilgit-Baltistan, and a trusted marketplace for verified sellers.

The full brief is in [docs/BUILD_SPEC.md](docs/BUILD_SPEC.md) and the decisions log in [docs/DECISIONS.md](docs/DECISIONS.md). Full setup and deployment guides will be written in Phase 9.

## Run it on your laptop (Windows)

1. Install **Node.js 24.22.1 or newer** (LTS) from https://nodejs.org.
2. Copy `.env.example` to `.env` and fill in the values (see the comments in the file).
3. In this folder, run:

```bash
npm install
```

```bash
npm run dev
```

4. Open http://localhost:3000 for the site and http://localhost:3000/admin for the admin panel.

## Useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the site locally |
| `npm run build` | Production build |
| `npm run typecheck` | Check TypeScript types |
| `npm run lint` | Check code style |
| `npm run test` | Run all tests |
