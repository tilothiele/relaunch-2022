'use server'

import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyAltchaPayload } from '@/lib/altcha'
import { INTERN_COOKIE, safeNext } from '@/lib/intern-session'
import { loginInternPassword } from '@/lib/strapi'

export type InternLoginState = {
	error?: string
}

const COOKIE_MAX_AGE = 60 * 60 * 24 * 14

async function isHttps (): Promise<boolean> {
	const headerList = await headers()
	const proto = headerList.get('x-forwarded-proto')?.split(',')[0]?.trim()
	return proto === 'https'
}

export async function loginIntern (
	_prev: InternLoginState,
	formData: FormData,
): Promise<InternLoginState> {
	const password = String(formData.get('password') || '')
	let verification: Awaited<ReturnType<typeof verifyAltchaPayload>>
	try {
		verification = await verifyAltchaPayload(formData.get('altcha'))
	} catch (error) {
		console.error('[intern-login] ALTCHA', error)
		return { error: 'Bitte die Bot-Prüfung abschließen.' }
	}
	if (verification.error || !verification.verification?.verified) {
		return {
			error: 'Bitte die Bot-Prüfung abschließen.',
		}
	}
	if (!password.trim()) {
		return { error: 'Bitte das Kennwort eingeben.' }
	}

	const result = await loginInternPassword(password.trim())
	if (!result.ok && result.reason === 'unavailable') {
		return {
			error: 'Die Anmeldung ist gerade nicht möglich. Bitte später erneut versuchen.',
		}
	}
	if (!result.ok) {
		return { error: 'Das Kennwort ist nicht korrekt.' }
	}

	const jar = await cookies()
	jar.set(INTERN_COOKIE, result.token, {
		httpOnly: true,
		sameSite: 'lax',
		secure: await isHttps(),
		path: '/',
		maxAge: COOKIE_MAX_AGE,
	})
	redirect(safeNext(formData.get('next')))
}

export async function logoutIntern (formData: FormData) {
	const jar = await cookies()
	jar.delete(INTERN_COOKIE)
	redirect(safeNext(formData.get('next')))
}
