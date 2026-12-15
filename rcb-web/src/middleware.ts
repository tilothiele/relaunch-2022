import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware (request: NextRequest) {
	const requestHeaders = new Headers(request.headers)
	requestHeaders.set('x-rcb-path', request.nextUrl.pathname)
	const response = NextResponse.next({
		request: { headers: requestHeaders },
	})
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
