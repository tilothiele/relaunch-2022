import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PreviewBanner } from '@/components/preview-banner'
import { SectionsRenderer } from '@/components/sections/sections-renderer'
import { getPageBySlug } from '@/lib/strapi'

export const instant = false

type PageProps = {
	params: Promise<{ slug: string }>
}

const reserved = new Set(['blog', 'clubleben', 'api'])

export async function generateMetadata ({ params }: PageProps): Promise<Metadata> {
	const { slug } = await params
	const page = await getPageBySlug(slug)
	if (!page) return {}
	return {
		title: page.seo?.metaTitle || page.title,
		description: page.seo?.metaDescription,
		keywords: page.seo?.keywords,
	}
}

export default async function CmsPage ({ params }: PageProps) {
	const { slug } = await params
	if (reserved.has(slug)) notFound()

	const page = await getPageBySlug(slug)
	if (!page) notFound()

	return (
		<>
			<PreviewBanner />
			<SectionsRenderer sections={page.sections} />
		</>
	)
}
