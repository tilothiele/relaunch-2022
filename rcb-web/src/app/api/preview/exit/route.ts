import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

export const instant = false

function safePath (value: string | null): string {
	if (!value) return '/'
	try {
		const pathname = value.startsWith('/')
			? value
			: new URL(value).pathname
		if (!pathname.startsWith('/') || pathname.startsWith('//')) return '/'
		return pathname
	} catch {
		return '/'
	}
}

export async function GET (request: Request) {
	const draft = await draftMode()
	draft.disable()
	redirect(safePath(request.headers.get('referer')))
}
