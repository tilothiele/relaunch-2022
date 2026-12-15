import { cache } from 'react'
import { cookies } from 'next/headers'
import { connection } from 'next/server'
import { verifyInternSession } from '@/lib/strapi'

export const INTERN_COOKIE = 'rcb_intern'

export function safeNext (value: unknown): string {
	if (typeof value !== 'string') return '/'
	if (!value.startsWith('/') || value.startsWith('//')) return '/'
	if (value.includes('\\') || value.includes('://')) return '/'
	return value
}

export const isInternSession = cache(async (): Promise<boolean> => {
	await connection()
	const jar = await cookies()
	const token = jar.get(INTERN_COOKIE)?.value
	if (!token) return false
	return verifyInternSession(token)
})
