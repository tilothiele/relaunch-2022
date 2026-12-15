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
	const env = process.env
	const name = 'PREVIEW_' + 'SECRET'
	return normalizeSecret(env[name])
}

function fromHex (token: string | null): string {
	if (!token || !/^[0-9a-f]+$/i.test(token) || token.length % 2 !== 0) {
		return ''
	}
	return Buffer.from(token, 'hex').toString('utf8')
}

function safePath (slug: string | null): string {
	if (!slug || slug === 'home') return '/'
	if (!/^[a-z0-9-]+$/i.test(slug)) return '/'
	return `/${slug}`
}

export async function GET (request: Request) {
	await connection()
	const { searchParams } = new URL(request.url)
	const configured = readPreviewSecret()
	const received = normalizeSecret(
		fromHex(searchParams.get('token')) || searchParams.get('secret'),
	)

	if (!configured) {
		return new Response(
			'PREVIEW_SECRET fehlt auf dem Web-Server.',
			{ status: 401 },
		)
	}
	if (!received || received !== configured) {
		return new Response(
			'Das Vorschau-Geheimnis stimmt nicht überein.',
			{ status: 401 },
		)
	}

	const draft = await draftMode()
	if (searchParams.get('status') === 'published') draft.disable()
	else draft.enable()

	redirect(safePath(searchParams.get('slug')))
}
