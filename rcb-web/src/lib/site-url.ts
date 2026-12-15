// Öffentliche Basis-URL der Website für absolute Links (Sitemap, robots.txt).
// CLIENT_URL ist die bestehende Projekt-Konvention für die öffentliche Site-URL.
export function siteBaseUrl (): string {
	const value = (process.env.CLIENT_URL || '').trim().replace(/\/+$/, '')
	return value || 'http://localhost:3000'
}
