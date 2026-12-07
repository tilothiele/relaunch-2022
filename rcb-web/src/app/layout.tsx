import type { Metadata } from 'next'
import { Cairo } from 'next/font/google'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import './globals.css'

const cairo = Cairo({
	variable: '--font-cairo',
	subsets: ['latin'],
	display: 'swap',
})

export const metadata: Metadata = {
	title: {
		default: 'Rednerclub Bergedorf',
		template: '%s | Rednerclub Bergedorf',
	},
	description:
		'Toastmasters Club in Hamburg-Bergedorf. Freies Reden üben, führen lernen, vernetzen.',
}

export default function RootLayout ({ children }: LayoutProps<'/'>) {
	return (
		<html lang="de" className={`${cairo.variable} h-full`}>
			<body className="flex min-h-full flex-col font-sans antialiased">
				<SiteHeader />
				<main className="flex-1">{children}</main>
				<SiteFooter />
			</body>
		</html>
	)
}
