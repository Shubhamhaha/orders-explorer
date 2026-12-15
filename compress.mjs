import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
mkdirSync('payload', { recursive: true });
writeFileSync('payload/orders.json.gz', gzipSync(readFileSync('data/orders.json'), { level: 6 }));
