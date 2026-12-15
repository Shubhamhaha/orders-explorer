# Orders Explorer

[Open the live demo](https://orders-explorer-ten.vercel.app/)

A React and TypeScript demo for exploring 50,000 unique synthetic orders from October 2023 through September 2026. The original 50,030 rows are included with the project. Normalization merges 30 duplicate IDs. No backend, API keys or external dataset are required.

## Try it

Open Filters, add a Status condition and choose Delivered. Add an AND group for Amount greater than 1000. The monthly chart, status breakdown and totals follow the filtered rows. Order value includes all matching statuses, including cancellations. Select the order ID to inspect an order. Use the checkboxes to select rows for CSV export. Export includes selected rows hidden by the current filter.

When served over HTTP, the URL reflects filters, sort, pinned column and selection. Theme changes apply to the current session. The standalone HTML skips URL updates.

## Development

Use Node 22.12+ or newer and npm. Run npm ci, then npm run dev. Run npm test for the test suite and npm run build for type checking and a production build. Run npm run preview to check dist locally.

## Deployment

Publish only the contents of dist to a static host. The separate deployment archive already contains those files with index.html at its root. For a Git-based Vite deployment use npm run build and set the output directory to dist.

## Data

The dev and build scripts compress data/orders.json into payload/orders.json.gz. Serve the gzip file as binary with no Content-Encoding header. The app uses DecompressionStream to decode it in a modern browser. The offline HTML embeds the same gzip bytes. The monthly chart uses the fixed 36-month window of this dataset. Keep any real customer data out of the frontend and source repository.

## Keyboard and navigation

Use the arrow keys to move, Space to select, Enter for details, S to sort and P to pin. Ctrl+A selects all visible orders. Dates use UTC. Column widths are local to the page.

## Earlier interface

Empty state (filter matches zero rows):

![Empty screen](docs/screenshot-main.png)

Main screen with data:

![Main screen](docs/screenshot-empty.png)
