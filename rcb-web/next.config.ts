import fs from 'node:fs'
import path from 'node:path'
import type { NextConfig } from 'next'

function readRootEnv (name: string): string | undefined {
	const file = path.resolve(process.cwd(), '../.env')
	if (!fs.existsSync(file)) return undefined
	for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
		const trimmed = line.trim()
		if (!trimmed || trimmed.startsWith('#') || !trimmed.startsWith(`${name}=`)) {
			continue
		}
		let value = trimmed.slice(name.length + 1).trim()
		const quoted = (
			(value.startsWith('\'') && value.endsWith('\''))
			|| (value.startsWith('"') && value.endsWith('"'))
		)
		if (quoted) value = value.slice(1, -1)
		return value
	}
	return undefined
}

if (!process.env.PREVIEW_SECRET) {
	const secret = readRootEnv('PREVIEW_SECRET')
	if (secret) process.env.PREVIEW_SECRET = secret
}

const nextConfig: NextConfig = {
	output: 'standalone',
	cacheComponents: true,
	partialPrefetching: true,
	turbopack: {
		rules: {
			'*.css': {
				loaders: ['@tailwindcss/turbopack'],
				as: '*.css',
			},
		},
	},
	images: {
		remotePatterns: [
			{
				protocol: 'https',
				hostname: 'res.cloudinary.com',
			},
			{
				protocol: 'https',
				hostname: 'asset.cloudinary.com',
			},
			{
				protocol: 'http',
				hostname: 'localhost',
				port: '1337',
			},
			{
				protocol: 'http',
				hostname: '127.0.0.1',
				port: '1337',
			},
		],
	},
}

export default nextConfig
