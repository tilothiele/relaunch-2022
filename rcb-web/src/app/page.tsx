import type { Metadata } from 'next'
import { PreviewBanner } from '@/components/preview-banner'
import { SectionsRenderer } from '@/components/sections/sections-renderer'
import { getPageBySlug } from '@/lib/strapi'

export const instant = false

export async function generateMetadata (): Promise<Metadata> {
	const page = await getPageBySlug('home')
	return {
		title: page?.seo?.metaTitle || 'Home',
		description: page?.seo?.metaDescription,
		keywords: page?.seo?.keywords,
	}
}

export default async function HomePage () {
	const page = await getPageBySlug('home')

	if (!page) {
		return (
			<div className="rcb-container py-16">
				<h1>Home noch nicht geseedet</h1>
				<p>Bitte `npm run seed` im Strapi-Projekt ausführen.</p>
			</div>
		)
	}

	return (
		<>
			<PreviewBanner />
			<SectionsRenderer sections={page.sections} />
		</>
	)
}
