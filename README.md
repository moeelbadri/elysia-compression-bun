# elysia-compression-bun

Compression plugin for [Elysia](https://elysiajs.com) framework with support for Brotli, Gzip, Deflate, and Zstd compression algorithms.

## Features

- 🚀 Multiple compression algorithms: Brotli, Gzip, Deflate, and Zstd
- ⚡ Optimized compression levels for dynamic content (API responses)
- 📊 Optional compression statistics logging
- 🎯 Automatic content encoding negotiation based on client support
- 🔧 Configurable compression threshold

## Installation

```bash
bun add elysia-compression-bun
```

or

```bash
npm install elysia-compression-bun
```

## Requirements

- Bun >= 1.3.0
- Elysia framework >= 1.2.0
- TypeScript ^5

## Usage

```typescript
import { Elysia } from 'elysia'
import { compression } from 'elysia-compression-bun'
import { cors } from '@elysiajs/cors'

const app = new Elysia()
  .use(compression({
    encodings: ['br', 'gzip', 'deflate', 'zstd'], // Compression algorithms (in priority order)
    log: false,                                    // Enable compression statistics logging
    threshold: 1024                                // Minimum response size to compress (in bytes)
  }))
  .get('/', () => 'Hello World')
  .listen(3000)
```
## Options

- `encodings` (string[]): Array of compression algorithms in priority order. Default: `['br', 'gzip', 'deflate', 'zstd']`
- `log` (boolean): Enable compression statistics logging. Default: `false`
- `threshold` (number): Minimum response size in bytes to compress. Default: `1024`

## Compression Algorithms

The plugin supports the following compression algorithms:

- **Brotli (br)**: Best compression ratio, recommended for modern browsers. at the cost of more cpu cycles
- **Gzip**: Widely supported, good balance of compression and speed
- **Deflate**: Similar to Gzip, slightly faster
- **Zstd**: Fast compression with good ratio

## License

MIT
