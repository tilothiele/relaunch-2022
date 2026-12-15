import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
	output: 'standalone',
	cacheComponents: true,
	serverExternalPackages: ['altcha-lib', 'nodemailer'],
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
