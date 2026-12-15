import { Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
	InternLoginButton,
	InternLoginFallback,
} from '@/components/intern-login-button'
import { isInternSession } from '@/lib/intern-session'
import { getSiteMenu, type MenuItem } from '@/lib/strapi'

function MenuAnchor ({
	item,
	className,
}: {
	item: MenuItem
	className: string
}) {
	const external = (
		item.href.startsWith('http://') || item.href.startsWith('https://')
	)
	if (external) {
		return (
			<a
				href={item.href}
				className={className}
				rel="noreferrer"
			>
				{item.label}
			</a>
		)
	}
	return (
		<Link href={item.href} className={className}>
			{item.label}
		</Link>
	)
}

async function InternAuthControl () {
	const loggedIn = await isInternSession()
	return <InternLoginButton loggedIn={loggedIn} />
}

export async function SiteHeader () {
	const menu = await getSiteMenu()

	return (
		<header className="sticky top-0 z-40 border-b border-black/5 bg-[var(--rcb-bg-nav)]/90 backdrop-blur-md">
			<div className="rcb-container-wide flex items-center justify-between gap-4 py-3">
				<div className="inline-flex items-center gap-3">
					<Image
						src="/images/logos/icon-TMI-LogoWebsite-small.png"
						alt="Toastmasters International"
						width={77}
						height={58}
						priority
					/>
					<Link href="/" className="inline-flex items-center no-underline">
						<Image
							src="/images/logos/rcb-logo-98x58.png"
							alt="Rednerclub Bergedorf"
							width={98}
							height={58}
							priority
						/>
					</Link>
				</div>
				<div className="flex items-center gap-3">
					<nav aria-label="Hauptnavigation" className="rcb-nav hidden lg:block">
						<ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
							{menu.map((item) => (
								<li key={`${item.href}-${item.label}`}>
									<MenuAnchor
										item={item}
										className="text-[var(--tmi-loyal-blue)] no-underline hover:underline"
									/>
								</li>
							))}
						</ul>
					</nav>
					<details className="relative lg:hidden">
						<summary className="cursor-pointer list-none rounded border border-[var(--tmi-loyal-blue)] px-3 py-2 font-semibold text-[var(--tmi-loyal-blue)]">
							Menü
						</summary>
						<ul className="rcb-nav absolute right-0 mt-2 min-w-64 rounded border border-black/10 bg-white p-3 shadow-lg">
							{menu.map((item) => (
								<li key={`${item.href}-${item.label}`} className="py-1">
									<MenuAnchor item={item} className="no-underline" />
								</li>
							))}
						</ul>
					</details>
					<Suspense fallback={<InternLoginFallback />}>
						<InternAuthControl />
					</Suspense>
				</div>
			</div>
		</header>
	)
}
