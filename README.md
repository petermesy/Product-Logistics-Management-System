# Product Pulse Logistics

This repository contains the Product Pulse Logistics frontend — a Vite + React + TypeScript application for tracking deliveries, inventory and driver dashboards.

## Getting started (local)

Requirements: Node.js (16+) and npm or Bun.

```sh
git clone <YOUR_GIT_URL>
cd product-pulse-logistics
npm install
npm run dev
```

## Build

Build for production:

npm run build
```

The production files will be created in the `dist` folder.

## Tech stack

- Vite
- TypeScript
- React
- Tailwind CSS

## Deploy

Any static host that serves the `dist` folder will work (Render, Netlify, Vercel, etc.). Ensure the build command is `npm run build` and the publish directory is `dist`.

## Contributing

Open a PR and follow the repo's coding conventions. If you use a CI provider, make sure Node versions match the project's `engines` (if present).
