import { NextResponse } from 'next/server'
import { verifyAltchaPayload } from '@/lib/altcha'
import { sendContactMail } from '@/lib/mailer'

export const instant = false

type ContactBody = {
	name?: string
	email?: string
	message?: string
	altcha?: string
}

function isNonEmptyString (value: unknown): value is string {
	return typeof value === 'string' && value.trim().length > 0
}

export async function POST (req: Request) {
	let body: ContactBody
	try {
		body = (await req.json()) as ContactBody
	} catch {
		return NextResponse.json(
			{ error: 'Ungültige Anfrage.' },
			{ status: 400 },
		)
	}

	const name = isNonEmptyString(body.name) ? body.name.trim() : ''
	const email = isNonEmptyString(body.email) ? body.email.trim() : ''
	const message = isNonEmptyString(body.message) ? body.message.trim() : ''

	if (!name || !email || !message) {
		return NextResponse.json(
			{ error: 'Name, E-Mail und Nachricht sind erforderlich.' },
			{ status: 400 },
		)
	}

	const verification = await verifyAltchaPayload(body.altcha)
	if (verification.error || !verification.verification?.verified) {
		return NextResponse.json(
			{ error: verification.error || 'ALTCHA-Prüfung fehlgeschlagen.' },
			{ status: 403 },
		)
	}

	console.info(
		'[contact-form]',
		JSON.stringify({
			receivedAt: new Date().toISOString(),
			name,
			email,
			message,
			userAgent: req.headers.get('user-agent'),
			ip:
				req.headers.get('x-forwarded-for') ||
				req.headers.get('x-real-ip') ||
				null,
		}),
	)

	try {
		const result = await sendContactMail({ name, email, message })
		if (result === 'not-configured') {
			console.warn(
				'[contact-mail] SMTP nicht konfiguriert – die Nachricht wurde nur geloggt.',
			)
		}
	} catch (error) {
		console.error('[contact-mail] Versand fehlgeschlagen:', error)
		return NextResponse.json(
			{
				error: 'Die Nachricht konnte nicht gesendet werden. Bitte später erneut versuchen.',
			},
			{ status: 502 },
		)
	}

	return NextResponse.json({ ok: true })
}
