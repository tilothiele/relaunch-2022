import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CmsPageView, cmsPageMetadata } from '@/components/cms-page'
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
	return cmsPageMetadata(page, page.title)
}

export default async function CmsPage ({ params }: PageProps) {
	const { slug } = await params
	if (reserved.has(slug)) notFound()

	const page = await getPageBySlug(slug)
	if (!page) notFound()

	return <CmsPageView page={page} path={`/${slug}`} />
}
