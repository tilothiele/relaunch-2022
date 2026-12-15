import type { MetadataRoute } from 'next'
import { connection } from 'next/server'
import { getSitemapEntries } from '@/lib/strapi'
import { siteBaseUrl } from '@/lib/site-url'

export default async function sitemap (): Promise<MetadataRoute.Sitemap> {
	// Die Sitemap wird zur Laufzeit gerendert und darf niemals beim Build
	// prerendert werden (Strapi kann zur Buildzeit nicht erreichbar sein).
	await connection()
	const base = siteBaseUrl()
	const entries = await getSitemapEntries()

	return entries.map((entry) => ({
		url: `${base}${entry.path}`,
		lastModified: entry.updatedAt ? new Date(entry.updatedAt) : undefined,
	}))
}
