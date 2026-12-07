import Link from 'next/link'
import { PrivacySettings } from '@/components/privacy-settings'

export function SiteFooter () {
	return (
		<footer className="mt-auto border-t border-black/5 bg-[var(--rcb-bg-a)] py-8">
			<div className="rcb-container flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
				<p className="m-0">Rednerclub Bergedorf · Toastmasters International</p>
				<nav aria-label="Fußzeile" className="flex flex-wrap gap-4">
					<Link href="/impressum">Impressum</Link>
					<Link href="/datenschutz">Datenschutz</Link>
					<PrivacySettings />
					<Link href="/mitglied-werden">Mitglied werden</Link>
				</nav>
			</div>
		</footer>
	)
}
