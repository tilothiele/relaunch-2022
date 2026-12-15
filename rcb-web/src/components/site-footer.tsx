import { Suspense } from 'react'
import { headers } from 'next/headers'
import { connection } from 'next/server'
import Link from 'next/link'
import { PrivacySettings } from '@/components/privacy-settings'
import { getLegalLinks, getPageModificationDate } from '@/lib/strapi'

function slugFromPath (path: string): string | null {
	const clean = path.split('?')[0].split('#')[0]
	if (clean === '/' || clean === '') return 'home'
	const parts = clean.split('/').filter(Boolean)
	if (parts.length !== 1) return null
	if (parts[0] === 'blog' || parts[0] === 'clubleben' || parts[0] === 'api') {
		return null
	}
	return parts[0]
}

function formatModificationDate (value: string): string {
	const date = new Date(value)
	if (Number.isNaN(date.getTime())) return value
	return new Intl.DateTimeFormat('de-DE', {
		timeZone: 'Europe/Berlin',
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
	}).format(date)
}

async function FooterModified () {
	await connection()
	const path = (await headers()).get('x-rcb-path') || '/'
	const slug = slugFromPath(path)
	if (!slug) return null
	const modified = await getPageModificationDate(slug)
	if (!modified) return null

	return (
		<p className="rcb-container m-0 mt-3 text-sm">
			Seite zuletzt geändert: {formatModificationDate(modified)}
		</p>
	)
}

export async function SiteFooter () {
	const legal = await getLegalLinks()

	return (
		<footer className="mt-auto border-t border-black/5 bg-[var(--rcb-bg-a)] py-8">
			<div className="rcb-container flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
				<p className="m-0">Rednerclub Bergedorf · Toastmasters International</p>
				<nav aria-label="Fußzeile" className="flex flex-wrap gap-4">
					{legal.impressum ? (
						<Link href={legal.impressum}>Impressum</Link>
					) : null}
					{legal.datenschutz ? (
						<Link href={legal.datenschutz}>Datenschutz</Link>
					) : null}
					<PrivacySettings />
				</nav>
			</div>
			<Suspense fallback={null}>
				<FooterModified />
			</Suspense>
		</footer>
	)
}
