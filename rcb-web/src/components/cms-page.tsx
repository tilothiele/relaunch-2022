import type { Metadata } from 'next'
import { InternGate } from '@/components/intern-gate'
import { PreviewBanner } from '@/components/preview-banner'
import { SectionsRenderer } from '@/components/sections/sections-renderer'
import { isInternSession } from '@/lib/intern-session'
import type { Page } from '@/lib/strapi'

export async function cmsPageMetadata (
	page: Page,
	fallbackTitle: string,
): Promise<Metadata> {
	if (page.NurIntern === true && !(await isInternSession())) {
		return {
			title: page.title,
			robots: { index: false, follow: false },
		}
	}

	return {
		title: page.seo?.metaTitle || fallbackTitle,
		description: page.seo?.metaDescription,
		keywords: page.seo?.keywords,
	}
}

export async function CmsPageView ({
	page,
	path,
}: {
	page: Page
	path: string
}) {
	const locked = page.NurIntern === true && !(await isInternSession())
	const isDocument = path === '/intern' || page.NurIntern === true

	return (
		<>
			<PreviewBanner />
			{locked ? (
				<InternGate next={path} />
			) : (
				<div className={isDocument ? 'rcb-document' : undefined}>
					<SectionsRenderer sections={page.sections} />
				</div>
			)}
		</>
	)
}
