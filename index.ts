import { Elysia } from 'elysia'

import { brotliCompressSync } from 'node:zlib'
import { gzipSync, deflateSync, zstdCompressSync } from 'bun'

const compressors = {
	br: (buffer: Buffer) => brotliCompressSync(buffer),
	gzip: (buffer: Buffer) => gzipSync(new Uint8Array(buffer)),
	deflate: (buffer: Buffer) => deflateSync(new Uint8Array(buffer)),
	zstd: (buffer: Buffer) => zstdCompressSync(buffer)
}

function isValidEncoding(encoding: string): encoding is keyof typeof compressors {
	return Object.keys(compressors).includes(encoding)
}

// Optimal compression levels for dynamic content (API responses):
// - Brotli: 4-6 (recommended: 5) - Range: 0-11
// - Zstd: 1-3 (recommended: 2) - Range: 1 to 22
// - Gzip: 4-6 (recommended: 6) - Range: 1-9
// - Deflate: 4-6 (recommended: 6) - Range: 1-9

export const compression = (
	options = { 
		encodings: ['br', 'gzip', 'deflate', 'zstd'],
		log: false,
		threshold: 1024,
	}
) => {
	const app = 
	new Elysia({ name: 'elysia-compress' })
    .onAfterHandle(async (ctx) => {
		const clientEncodings = ctx.headers['accept-encoding']?.split(', ') || []
		const encoding = options.encodings.find((enc) => clientEncodings.includes(enc))
        const response: unknown = 'responseValue' in ctx ? ctx.responseValue : ctx.response;
		if (!encoding || !isValidEncoding(encoding)) return ctx.response;

		const buffer = Buffer.from(JSON.stringify(response))
		const originalSize = buffer.length
		if(originalSize < options.threshold) return ctx.response
		ctx.set.headers['Content-Encoding'] = encoding
        ctx.set.headers['Content-Type'] = ctx.headers['content-type'] || 'application/json'
		// Measure compression time
		const startTime = options.log ? performance.now() : 0
		const compressed = compressors[encoding](buffer)
		const endTime = options.log ? performance.now() : 0
		const compressionTime = options.log ? endTime - startTime : 0

		// Calculate compression statistics
		const compressedSize = compressed.length
		const compressionRatio = options.log ? ((originalSize - compressedSize) / originalSize) * 100 : 0
		const sizeReduction = options.log ? originalSize - compressedSize : 0

		if(options.log) {
			console.log(`[Compression Stats] ${encoding.toUpperCase()}:`, {
				encoding,
				originalSize: `${originalSize} bytes (${(originalSize / 1024).toFixed(2)} KB)`,
				compressedSize: `${compressedSize} bytes (${(compressedSize / 1024).toFixed(2)} KB)`,
				sizeReduction: `${sizeReduction} bytes (${(sizeReduction / 1024).toFixed(2)} KB)`,
				compressionRatio: `${compressionRatio.toFixed(2)}%`,
				compressionTime: `${compressionTime.toFixed(2)}ms`,
			})
		}
		return compressed;
	})
	return app.as("scoped")
}
