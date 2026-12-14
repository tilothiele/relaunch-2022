import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

export const instant = false

function safePath (value: string | null): string {
	if (!value || !value.startsWith('/') || value.startsWith('//')) {
		return '/'
	}
	return value
}

export async function GET (request: Request) {
	const { searchParams } = new URL(request.url)
	const secret = searchParams.get('secret')
	const status = searchParams.get('status')
	const configured = process.env.PREVIEW_SECRET

	if (!configured || secret !== configured) {
		return new Response('Ungültiges Vorschau-Geheimnis', { status: 401 })
	}

	const draft = await draftMode()
	if (status === 'published') draft.disable()
	else draft.enable()

	redirect(safePath(searchParams.get('url')))
}
