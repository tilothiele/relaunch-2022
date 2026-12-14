import Image from 'next/image'
import Link from 'next/link'

const navItems = [
	{ href: '/naechster-termin', label: 'Nächster Termin' },
	{ href: '/termine', label: 'Termine' },
	{ href: '/#blog', label: 'Blog' },
	{ href: '/mitglied-werden', label: 'Du möchtest Mitglied werden?' },
	{ href: '/#kontakt', label: 'Kontakt' },
	{ href: '/intern', label: 'Intern' },
]

export function SiteHeader () {
	return (
		<header className="sticky top-0 z-40 border-b border-black/5 bg-[var(--rcb-bg-nav)]/90 backdrop-blur-md">
			<div className="rcb-container-wide flex items-center justify-between gap-4 py-3">
				<Link href="/" className="inline-flex items-center gap-3 no-underline">
					<Image
						src="/images/logos/rcb-logo-98x58.png"
						alt="Rednerclub Bergedorf"
						width={98}
						height={58}
						priority
					/>
					<span className="sr-only">Rednerclub Bergedorf</span>
				</Link>
				<nav aria-label="Hauptnavigation" className="rcb-nav hidden lg:block">
					<ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
						{navItems.map((item) => (
							<li key={item.href}>
								<Link
									href={item.href}
									className="text-[var(--tmi-loyal-blue)] no-underline hover:underline"
								>
									{item.label}
								</Link>
							</li>
						))}
					</ul>
				</nav>
				<details className="relative lg:hidden">
					<summary className="cursor-pointer list-none rounded border border-[var(--tmi-loyal-blue)] px-3 py-2 font-semibold text-[var(--tmi-loyal-blue)]">
						Menü
					</summary>
					<ul className="rcb-nav absolute right-0 mt-2 min-w-64 rounded border border-black/10 bg-white p-3 shadow-lg">
						{navItems.map((item) => (
							<li key={item.href} className="py-1">
								<Link href={item.href} className="no-underline">
									{item.label}
								</Link>
							</li>
						))}
					</ul>
				</details>
			</div>
		</header>
	)
}
