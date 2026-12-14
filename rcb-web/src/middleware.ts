import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware (_request: NextRequest) {
	const response = NextResponse.next()
	const adminUrl = process.env.STRAPI_ADMIN_URL
	if (!adminUrl) return response

	let origin = adminUrl
	try {
		origin = new URL(adminUrl).origin
	} catch {
		origin = adminUrl
	}
	response.headers.set(
		'Content-Security-Policy',
		`frame-ancestors 'self' ${origin}`,
	)
	return response
}

export const config = {
	matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
