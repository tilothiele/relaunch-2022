'use strict'

const crypto = require('crypto')
const fs = require('fs')
const fsp = fs.promises
const os = require('os')
const path = require('path')
const { pathToFileURL } = require('url')

function sourceCaption (source) {
	return `source:${source}`
}

function guessMime (filePath) {
	const ext = path.extname(filePath).toLowerCase()
	const map = {
		'.jpg': 'image/jpeg',
		'.jpeg': 'image/jpeg',
		'.png': 'image/png',
		'.gif': 'image/gif',
		'.webp': 'image/webp',
		'.svg': 'image/svg+xml',
		'.mp4': 'video/mp4',
		'.webm': 'video/webm',
		'.pdf': 'application/pdf',
		'.doc': 'application/msword',
		'.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
		'.odt': 'application/vnd.oasis.opendocument.text',
		'.zip': 'application/zip',
	}
	return map[ext] || 'application/octet-stream'
}

// asset.cloudinary.com share pages serve HTML, not binaries — map known IDs
const ASSET_SHARE_MAP = {
	'532e6167e3d824aecb9dfff12217cda3':
		'https://res.cloudinary.com/dgibmteg8/video/upload/v1716932018/rcb-downloads/g1j0llwo09a2cohpawfe.mp4',
}

function normalizeDownloadUrl (url) {
	if (!url) return null
	try {
		const parsed = new URL(url)
		if (parsed.hostname.includes('dropbox.com')) {
			parsed.searchParams.set('dl', '1')
			return parsed.toString()
		}
		if (parsed.hostname === 'asset.cloudinary.com') {
			const id = parsed.pathname.split('/').filter(Boolean).pop()
			if (id && ASSET_SHARE_MAP[id]) {
				return ASSET_SHARE_MAP[id]
			}
			console.warn(`  no delivery mapping for asset share ${url}`)
			return null
		}
		return url
	} catch {
		return null
	}
}

async function findBySource (strapi, source) {
	return strapi.db.query('plugin::upload.file').findOne({
		where: { caption: sourceCaption(source) },
	})
}

async function uploadInputFile (strapi, file, info = {}) {
	const uploadService = strapi.plugin('upload').service('upload')
	const [uploaded] = await uploadService.upload({
		data: {
			fileInfo: {
				name: info.name || file.originalFilename || 'file',
				alternativeText: info.alternativeText || '',
				caption: info.caption || null,
			},
		},
		files: file,
	})
	return uploaded
}

/**
 * Download a remote URL into the Strapi media library.
 * Deduplicates by caption `source:<url>`.
 */
async function uploadFromUrl (strapi, url, info = {}) {
	const normalized = normalizeDownloadUrl(url)
	if (!normalized) return null

	const existing = await findBySource(strapi, normalized)
	if (existing) return existing

	const fileService = strapi.plugin('upload').service('file')
	const sizeLimit = strapi.config.get('plugin::upload.sizeLimit')
	const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'rcb-media-'))

	try {
		const { file } = await fileService.fetchUrlToInputFile(
			normalized,
			tmpDir,
			sizeLimit,
		)

		const mime = file.mimetype || file.detectedMimeType || ''
		if (mime.includes('text/html') || /\.html?$/i.test(file.originalFilename || '')) {
			throw new Error(`remote URL returned HTML instead of media (${mime || 'unknown type'})`)
		}

		return await uploadInputFile(strapi, file, {
			name: info.name || file.originalFilename,
			alternativeText: info.alternativeText || '',
			caption: sourceCaption(normalized),
		})
	} catch (error) {
		console.warn(`  media skip ${url}: ${error.message}`)
		return null
	} finally {
		await fsp.rm(tmpDir, { recursive: true, force: true })
	}
}

/**
 * Upload a local filesystem file into the Strapi media library.
 * Deduplicates by caption `source:file://...`.
 */
async function uploadFromPath (strapi, filePath, info = {}) {
	if (!filePath || !fs.existsSync(filePath)) return null

	const absolute = path.resolve(filePath)
	const source = pathToFileURL(absolute).href
	const existing = await findBySource(strapi, source)
	if (existing) return existing

	const stats = await fsp.stat(absolute)
	const originalFilename = info.name || path.basename(absolute)
	const file = {
		filepath: absolute,
		originalFilename,
		mimetype: info.mime || guessMime(absolute),
		size: stats.size,
	}

	try {
		return await uploadInputFile(strapi, file, {
			name: originalFilename,
			alternativeText: info.alternativeText || '',
			caption: sourceCaption(source),
		})
	} catch (error) {
		console.warn(`  media skip ${absolute}: ${error.message}`)
		return null
	}
}

/**
 * Find markdown/image URLs pointing at Cloudinary and replace with media library URLs.
 */
async function rewriteCloudinaryUrlsInMarkdown (strapi, markdown) {
	if (!markdown) return markdown

	const pattern = /(!?\[[^\]]*\]\()(https:\/\/(?:res|asset)\.cloudinary\.com[^)\s]+)(\))/g
	const matches = [...String(markdown).matchAll(pattern)]
	if (!matches.length) return markdown

	let result = markdown
	const cache = new Map()

	for (const match of matches) {
		const url = match[2]
		if (cache.has(url)) continue
		const uploaded = await uploadFromUrl(strapi, url, {
			name: path.basename(new URL(url).pathname),
		})
		cache.set(url, uploaded?.url || null)
	}

	result = result.replace(pattern, (full, prefix, url, suffix) => {
		const localUrl = cache.get(url)
		if (!localUrl) return full
		return `${prefix}${localUrl}${suffix}`
	})

	return result
}

function mediaRef (file) {
	if (!file) return null
	return file.id
}

function shortHash (value) {
	return crypto.createHash('sha1').update(String(value)).digest('hex').slice(0, 10)
}

module.exports = {
	uploadFromUrl,
	uploadFromPath,
	rewriteCloudinaryUrlsInMarkdown,
	mediaRef,
	shortHash,
	normalizeDownloadUrl,
	sourceCaption,
}
