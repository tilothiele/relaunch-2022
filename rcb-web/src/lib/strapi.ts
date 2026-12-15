import { cacheLife } from 'next/cache'
import { draftMode } from 'next/headers'
import qs from 'qs'

function readEnv (name: string): string {
	const value = (process.env[name] || '').trim()
	const quoted = (
		(value.startsWith('\'') && value.endsWith('\''))
		|| (value.startsWith('"') && value.endsWith('"'))
	)
	return quoted ? value.slice(1, -1).trim() : value
}

const STRAPI_URL = readEnv('STRAPI_' + 'URL') || 'http://localhost:1337'
const STRAPI_PUBLIC_URL = readEnv('STRAPI_' + 'PUBLIC_URL') || STRAPI_URL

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
	const token = readEnv('STRAPI_' + 'API_TOKEN')
	if (draft && !token) {
		throw new Error(
			'STRAPI_API_TOKEN fehlt auf dem Web-Server. Entwürfe brauchen ein API-Token mit Leserecht.',
		)
	}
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
	noIndex?: boolean | null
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
			downloads?: Download[]
			variant?: string
			anchorId?: string
	  }

export type Page = {
	id: number
	documentId: string
	title: string
	slug: string
	updatedAt?: string | null
	NurIntern?: boolean | null
	seo?: Seo
	sections?: Section[]
}

export type MenuItem = {
	href: string
	label: string
}

const FALLBACK_MENU: MenuItem[] = [
	{ href: '/naechster-termin', label: 'Nächster Termin' },
	{ href: '/termine', label: 'Termine' },
	{ href: '/#blog', label: 'Blog' },
	{ href: '/mitglied-werden', label: 'Du möchtest Mitglied werden?' },
	{ href: '/#kontakt', label: 'Kontakt' },
	{ href: '/intern', label: 'Intern' },
]

function isSafeHref (href: string): boolean {
	return (
		href.startsWith('/')
		|| href.startsWith('#')
		|| href.startsWith('http://')
		|| href.startsWith('https://')
	) && !href.startsWith('//') && !href.includes('\\')
}

function readMenuItems (value: unknown): MenuItem[] | null {
	const source = Array.isArray(value)
		? value
		: (
			value
			&& typeof value === 'object'
			&& 'items' in value
			&& Array.isArray(value.items)
		)
			? value.items
			: null
	if (!source) return null

	const items: MenuItem[] = []
	for (const entry of source) {
		if (!entry || typeof entry !== 'object') continue
		const href = 'href' in entry ? entry.href : undefined
		const label = 'label' in entry ? entry.label : undefined
		if (typeof href !== 'string' || typeof label !== 'string') continue
		const cleanHref = href.trim()
		const cleanLabel = label.trim()
		if (!cleanHref || !cleanLabel || !isSafeHref(cleanHref)) continue
		items.push({ href: cleanHref, label: cleanLabel })
	}
	return items.length ? items : null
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
	description?: string | null
	version?: string | null
	file?: StrapiMedia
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
			'sections.download-list': {
				populate: {
					downloads: { populate: { file: true } },
				},
			},
		},
	},
}

export async function getPageModificationDate (
	slug: string,
): Promise<string | null> {
	const { isEnabled } = await draftMode()
	const res = await strapiFetch<StrapiListResponse<{
		updatedAt?: string | null
	}>>(
		'/pages',
		{
			filters: { slug: { $eq: slug } },
			fields: ['updatedAt'],
			pagination: { pageSize: 1 },
			status: isEnabled ? 'draft' : 'published',
		},
		isEnabled,
	)
	const value = res.data[0]?.updatedAt?.trim()
	return value || null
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

export async function getClubAlignment (): Promise<string | null> {
	'use cache'
	cacheLife('minutes')
	try {
		const res = await strapiFetch<{
			data?: { ClubAlignment?: string | null } | null
		}>('/site-setting', { fields: ['ClubAlignment'] })
		const value = res.data?.ClubAlignment?.trim()
		return value || null
	} catch {
		return null
	}
}

type LegalPage = {
	slug?: string | null
}

function legalHref (page?: LegalPage | null): string | null {
	const slug = page?.slug?.trim().replace(/^\/+/, '')
	if (!slug || slug.includes('\\') || slug.includes('..')) return null
	const href = `/${slug}`
	return isSafeHref(href) ? href : null
}

export async function getLegalLinks (): Promise<{
	impressum: string | null
	datenschutz: string | null
}> {
	'use cache'
	cacheLife('minutes')
	try {
		const res = await strapiFetch<{
			data?: {
				impressum?: LegalPage | null
				datenschutzerklaerung?: LegalPage | null
			} | null
		}>('/site-setting', {
			fields: ['documentId'],
			populate: {
				impressum: { fields: ['slug'] },
				datenschutzerklaerung: { fields: ['slug'] },
			},
		})
		return {
			impressum: legalHref(res.data?.impressum),
			datenschutz: legalHref(res.data?.datenschutzerklaerung),
		}
	} catch {
		return { impressum: null, datenschutz: null }
	}
}

export async function getSiteMenu (): Promise<MenuItem[]> {
	'use cache'
	cacheLife('minutes')
	try {
		const res = await strapiFetch<{ data?: { Menu?: unknown } | null }>(
			'/site-setting',
			{ fields: ['Menu'] },
		)
		return readMenuItems(res.data?.Menu) ?? FALLBACK_MENU
	} catch {
		return FALLBACK_MENU
	}
}

export type InternLoginResult =
	| { ok: true; token: string }
	| { ok: false; reason: 'invalid' | 'unavailable' }

export async function loginInternPassword (
	password: string,
): Promise<InternLoginResult> {
	try {
		const res = await fetch(`${STRAPI_URL}/api/site-setting/login`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ password }),
			cache: 'no-store',
		})
		if (res.status === 401) return { ok: false, reason: 'invalid' }
		if (!res.ok) return { ok: false, reason: 'unavailable' }
		const data = (await res.json()) as { token?: unknown }
		if (typeof data.token !== 'string' || !data.token) {
			return { ok: false, reason: 'unavailable' }
		}
		return { ok: true, token: data.token }
	} catch {
		return { ok: false, reason: 'unavailable' }
	}
}

export async function verifyInternSession (token: string): Promise<boolean> {
	try {
		const res = await fetch(`${STRAPI_URL}/api/site-setting/session`, {
			headers: { 'X-Intern-Session': token },
			cache: 'no-store',
		})
		if (!res.ok) return false
		const data = (await res.json()) as { ok?: unknown }
		return data.ok === true
	} catch {
		return false
	}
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

export type SitemapEntry = {
	path: string
	updatedAt?: string
}

const RESERVED_PAGE_SLUGS = new Set(['blog', 'clubleben', 'api'])

function publicSlug (slug: string): string | null {
	const clean = slug.trim().replace(/^\/+|\/+$/g, '')
	if (
		!clean
		|| clean.includes('..')
		|| clean.includes('\\')
		|| clean.includes('/')
	) {
		return null
	}
	return clean
}

function pagePath (slug: string): string | null {
	const clean = publicSlug(slug)
	if (!clean || RESERVED_PAGE_SLUGS.has(clean)) return null
	return clean === 'home' ? '/' : `/${clean}`
}

function articlePath (type: string, slug: string): string | null {
	const clean = publicSlug(slug)
	if (!clean) return null
	if (type === 'blog') return `/blog/${clean}`
	if (type === 'clubabend') return `/clubleben/${clean}`
	return null
}

function updatedAtValue (value: unknown): string | undefined {
	if (typeof value !== 'string') return undefined
	const trimmed = value.trim()
	if (!trimmed || Number.isNaN(Date.parse(trimmed))) return undefined
	return trimmed
}

async function fetchAll<T> (
	path: string,
	query: Record<string, unknown>,
): Promise<T[]> {
	const pageSize = 100
	const items: T[] = []
	let page = 1

	while (page < 50) {
		const res = await strapiFetch<StrapiListResponse<T>>(path, {
			...query,
			pagination: { page, pageSize },
			status: 'published',
		})
		items.push(...res.data)
		const pageCount = res.meta.pagination?.pageCount ?? 1
		if (page >= pageCount) break
		page += 1
	}

	return items
}

export async function getSitemapEntries (): Promise<SitemapEntry[]> {
	'use cache'
	cacheLife('minutes')

	const pages = await fetchAll<{
		slug?: string | null
		updatedAt?: string | null
		seo?: { noIndex?: boolean | null } | null
	}>('/pages', {
		fields: ['slug', 'updatedAt'],
		populate: { seo: { fields: ['noIndex'] } },
	})
	const articles = await fetchAll<{
		slug?: string | null
		type?: string | null
		updatedAt?: string | null
	}>('/articles', {
		fields: ['slug', 'type', 'updatedAt'],
	})

	const byPath = new Map<string, SitemapEntry>()

	for (const page of pages) {
		if (page.seo?.noIndex === true) continue
		const path = page.slug ? pagePath(page.slug) : null
		if (!path) continue
		byPath.set(path, {
			path,
			updatedAt: updatedAtValue(page.updatedAt),
		})
	}

	for (const article of articles) {
		const path = article.slug && article.type
			? articlePath(article.type, article.slug)
			: null
		if (!path) continue
		byPath.set(path, {
			path,
			updatedAt: updatedAtValue(article.updatedAt),
		})
	}

	return [...byPath.values()].sort((left, right) => (
		left.path.localeCompare(right.path)
	))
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

