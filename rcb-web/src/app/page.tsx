import type { Metadata } from 'next'
import { CmsPageView, cmsPageMetadata } from '@/components/cms-page'
import { getPageBySlug } from '@/lib/strapi'

export const instant = false

export async function generateMetadata (): Promise<Metadata> {
	const page = await getPageBySlug('home')
	if (!page) return { title: 'Home' }
	return cmsPageMetadata(page, 'Home')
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

	return <CmsPageView page={page} path="/" />
}
