import { draftMode } from 'next/headers'
import qs from 'qs'

const STRAPI_URL = process.env.STRAPI_URL || 'http://localhost:1337'
const STRAPI_PUBLIC_URL = process.env.STRAPI_PUBLIC_URL || STRAPI_URL

export function mediaUrl (url?: string | null): string | undefined {
	if (!url) return undefined
	if (url.startsWith('http://') || url.startsWith('https://')) return url
	return `${STRAPI_PUBLIC_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

export type StrapiMedia = {
	id: number
	documentId?: string
	url: string
	alternativeText?: string | null
	name?: string
	mime?: string
	width?: number
	height?: number
}

export type StrapiListResponse<T> = {
	data: T[]
	meta: {
		pagination?: {
			page: number
			pageSize: number
			pageCount: number
			total: number
		}
	}
}

async function strapiFetch<T> (
	path: string,
	query?: Record<string, unknown>,
	draft = false,
): Promise<T> {
	const queryString = query
		? `?${qs.stringify(query, { encodeValuesOnly: true })}`
		: ''
	const url = `${STRAPI_URL}/api${path}${queryString}`
	const headers: Record<string, string> = {}
	const token = process.env.STRAPI_API_TOKEN
	if (draft && token) headers.Authorization = `Bearer ${token}`

	const res = await fetch(url, {
		headers,
		...(draft ? { cache: 'no-store' } : { next: { revalidate: 60 } }),
	})
	if (!res.ok) {
		throw new Error(`Strapi ${res.status} for ${url}`)
	}
	return res.json() as Promise<T>
}

export type Seo = {
	metaTitle?: string
	metaDescription?: string
	keywords?: string
}

export type LinkItem = {
	label: string
	url: string
	openInNewTab?: boolean
}

export type Section =
	| {
			__component: 'sections.hero-media'
			id: number
			eyebrow?: string
			headline?: string
			subline?: string
			videoUrl?: string
			poster?: StrapiMedia
			posterUrl?: string
			cta?: LinkItem
			variant?: string
	  }
	| {
			__component: 'sections.icon-list'
			id: number
			title: string
			items?: Array<{ icon: string; text: string }>
			variant?: string
			anchorId?: string
	  }
	| {
			__component: 'sections.text-block'
			id: number
			title?: string
			body: string
			variant?: string
			anchorId?: string
	  }
	| {
			__component: 'sections.media-carousel'
			id: number
			title?: string
			slides?: Array<{
				title: string
				text: string
				image?: StrapiMedia
				imageUrl?: string
			}>
			variant?: string
			anchorId?: string
	  }
	| {
			__component: 'sections.info-grid'
			id: number
			title: string
			cards?: Array<{ title: string; text: string; icon?: string }>
			variant?: string
			anchorId?: string
	  }
	| {
			__component: 'sections.visit-contact'
			id: number
			title: string
			body: string
			addressHtml?: string
			showContactForm?: boolean
			contactEmail?: string
			socialLinks?: LinkItem[]
			variant?: string
			anchorId?: string
	  }
	| {
			__component: 'sections.map'
			id: number
			title?: string
			latitude: number
			longitude: number
			zoom?: number
			label?: string
			anchorId?: string
	  }
	| {
			__component: 'sections.article-list'
			id: number
			title: string
			intro?: string
			articleType?: 'blog' | 'clubabend' | 'all'
			limit?: number
			variant?: string
			anchorId?: string
	  }
	| {
			__component: 'sections.board-grid'
			id: number
			title: string
			variant?: string
			anchorId?: string
	  }
	| {
			__component: 'sections.brand-footer'
			id: number
			clubNumberLabel?: string
			clubUrl?: string
			metaLine?: string
			logoUrl?: string
			variant?: string
	  }
	| {
			__component: 'sections.rich-text'
			id: number
			title?: string
			body: string
			variant?: string
			anchorId?: string
	  }
	| {
			__component: 'sections.download-list'
			id: number
			title?: string
			intro?: string
			category?: string
			variant?: string
			anchorId?: string
	  }

export type Page = {
	id: number
	documentId: string
	title: string
	slug: string
	seo?: Seo
	sections?: Section[]
}

export type Article = {
	id: number
	documentId: string
	title: string
	slug: string
	type: 'blog' | 'clubabend'
	teaser: string
	cover?: StrapiMedia
	coverUrl?: string
	keywords?: string
	author?: string
	authorInfo?: string
	eventDate?: string
	readingTime?: number
	blocks?: Array<{
		__component: string
		id: number
		body?: string
		quote?: string
		attribution?: string
		media?: StrapiMedia
		mediaUrl?: string
		caption?: string
		alt?: string
	}>
}

export type BoardMember = {
	id: number
	documentId: string
	name: string
	role: string
	avatar?: StrapiMedia
	avatarUrl?: string
	ord: number
}

export type Download = {
	id: number
	documentId: string
	title: string
	slug: string
	description?: string
	category: string
	file?: StrapiMedia
	externalUrl?: string
	ord: number
}

const pagePopulate = {
	seo: true,
	sections: {
		on: {
			'sections.hero-media': { populate: { cta: true, poster: true } },
			'sections.icon-list': { populate: { items: true } },
			'sections.text-block': true,
			'sections.media-carousel': {
				populate: { slides: { populate: { image: true } } },
			},
			'sections.info-grid': { populate: { cards: true } },
			'sections.visit-contact': { populate: { socialLinks: true } },
			'sections.map': true,
			'sections.article-list': true,
			'sections.board-grid': true,
			'sections.brand-footer': true,
			'sections.rich-text': true,
			'sections.download-list': true,
		},
	},
}

export async function getPageBySlug (slug: string): Promise<Page | null> {
	const { isEnabled } = await draftMode()
	const res = await strapiFetch<StrapiListResponse<Page>>(
		'/pages',
		{
			filters: { slug: { $eq: slug } },
			populate: pagePopulate,
			pagination: { pageSize: 1 },
			status: isEnabled ? 'draft' : 'published',
		},
		isEnabled,
	)
	return res.data[0] || null
}

export async function getArticles (options?: {
	type?: 'blog' | 'clubabend'
	limit?: number
}): Promise<Article[]> {
	const filters = options?.type
		? { type: { $eq: options.type } }
		: undefined
	const res = await strapiFetch<StrapiListResponse<Article>>('/articles', {
		filters,
		sort: ['eventDate:desc', 'publishedAt:desc'],
		pagination: { pageSize: options?.limit || 12 },
		fields: [
			'title',
			'slug',
			'type',
			'teaser',
			'coverUrl',
			'eventDate',
			'author',
			'readingTime',
		],
		populate: { cover: true },
	})
	return res.data
}

export async function getArticleNeighbors (
	article: Pick<Article, 'slug' | 'type'>,
): Promise<{ back: Article | null; forward: Article | null }> {
	const articles = await getArticles({ type: article.type, limit: 100 })
	const index = articles.findIndex((item) => item.slug === article.slug)
	if (index < 0) return { back: null, forward: null }
	return {
		back: articles[index - 1] ?? null,
		forward: articles[index + 1] ?? null,
	}
}

export async function getArticleBySlug (slug: string): Promise<Article | null> {
	const res = await strapiFetch<StrapiListResponse<Article>>('/articles', {
		filters: { slug: { $eq: slug } },
		populate: {
			cover: true,
			blocks: {
				on: {
					'blocks.rich-text': true,
					'blocks.media': { populate: { media: true } },
					'blocks.quote': true,
				},
			},
		},
		pagination: { pageSize: 1 },
	})
	return res.data[0] || null
}

export async function getBoardMembers (): Promise<BoardMember[]> {
	const res = await strapiFetch<StrapiListResponse<BoardMember>>(
		'/board-members',
		{
			sort: ['ord:asc'],
			pagination: { pageSize: 50 },
			populate: { avatar: true },
		},
	)
	return res.data
}

export async function getDownloads (category?: string): Promise<Download[]> {
	const res = await strapiFetch<StrapiListResponse<Download>>('/downloads', {
		filters: category ? { category: { $eq: category } } : undefined,
		sort: ['ord:asc'],
		pagination: { pageSize: 100 },
		populate: { file: true },
	})
	return res.data
}
