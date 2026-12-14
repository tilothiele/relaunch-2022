import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'

export const instant = false

function normalizeSecret (value: string | null | undefined): string {
	if (!value) return ''
	const trimmed = value.trim()
	const quoted = (
		(trimmed.startsWith('\'') && trimmed.endsWith('\''))
		|| (trimmed.startsWith('"') && trimmed.endsWith('"'))
	)
	return quoted ? trimmed.slice(1, -1).trim() : trimmed
}

function readPreviewSecret (): string {
	return normalizeSecret(process.env['PREVIEW_SECRET'])
}

function safePath (value: string | null): string {
	if (!value || !value.startsWith('/') || value.startsWith('//')) {
		return '/'
	}
	return value
}

export async function GET (request: Request) {
	await connection()
	const { searchParams } = new URL(request.url)
	const secret = normalizeSecret(searchParams.get('secret'))
	const configured = readPreviewSecret()

	if (!configured) {
		return new Response(
			'PREVIEW_SECRET fehlt auf dem Web-Server.',
			{ status: 401 },
		)
	}
	if (!secret || secret !== configured) {
		return new Response(
			'Das Vorschau-Geheimnis stimmt nicht überein.',
			{ status: 401 },
		)
	}

	const draft = await draftMode()
	if (searchParams.get('status') === 'published') draft.disable()
	else draft.enable()

	redirect(safePath(searchParams.get('url')))
}
