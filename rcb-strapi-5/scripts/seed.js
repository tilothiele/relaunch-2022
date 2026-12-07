'use strict'

const fs = require('fs')
const path = require('path')
const { createStrapi } = require('@strapi/strapi')
const {
	uploadFromUrl,
	uploadFromPath,
	rewriteCloudinaryUrlsInMarkdown,
	mediaRef,
} = require('./media')

const ROOT = path.resolve(__dirname, '..')
const MIGRATION_DIR = path.resolve(ROOT, '../.migration-data')
const GATSBY_DIR = path.resolve(ROOT, '../gatsby')
// Direct Cloudinary delivery URL (asset.cloudinary.com share pages are HTML-only)
const HERO_VIDEO_URL =
	'https://res.cloudinary.com/dgibmteg8/video/upload/v1716932018/rcb-downloads/g1j0llwo09a2cohpawfe.mp4'

function readJson (file) {
	return JSON.parse(fs.readFileSync(path.join(MIGRATION_DIR, file), 'utf8'))
}

function slugify (value) {
	return String(value || '')
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/ä/g, 'ae')
		.replace(/ö/g, 'oe')
		.replace(/ü/g, 'ue')
		.replace(/ß/g, 'ss')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80)
}

function teaserFromMarkdown (markdown, max = 180) {
	const plain = String(markdown || '')
		.replace(/!\[[^\]]*\]\([^)]+\)/g, '')
		.replace(/\[[^\]]*\]\([^)]+\)/g, '$1')
		.replace(/[#>*_`~-]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
	if (plain.length <= max) return plain
	return `${plain.slice(0, max - 1).trim()}…`
}

function parseFrontmatterMarkdown (filePath) {
	const raw = fs.readFileSync(filePath, 'utf8')
	const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
	if (!match) {
		return { meta: {}, body: raw.trim() }
	}
	const meta = {}
	for (const line of match[1].split('\n')) {
		const idx = line.indexOf(':')
		if (idx === -1) continue
		const key = line.slice(0, idx).trim()
		const value = line.slice(idx + 1).trim().replace(/^"|"$/g, '')
		meta[key] = value
	}
	return { meta, body: match[2].trim() }
}

async function ensurePublicPermissions (strapi) {
	const actions = [
		'api::page.page.find',
		'api::page.page.findOne',
		'api::article.article.find',
		'api::article.article.findOne',
		'api::download.download.find',
		'api::download.download.findOne',
		'api::board-member.board-member.find',
		'api::board-member.board-member.findOne',
		'api::next-meeting.next-meeting.find',
		'api::schedule.schedule.find',
	]

	const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({
		where: { type: 'public' },
	})

	if (!publicRole) {
		throw new Error('Public role not found')
	}

	for (const action of actions) {
		const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
			where: { action, role: publicRole.id },
		})
		if (!existing) {
			await strapi.db.query('plugin::users-permissions.permission').create({
				data: { action, role: publicRole.id },
			})
		}
	}
}

function hasDraftAndPublish (strapi, uid) {
	return Boolean(strapi.contentType(uid)?.options?.draftAndPublish)
}

async function upsertDocument (strapi, uid, where, data) {
	const draftEnabled = hasDraftAndPublish(strapi, uid)
	const existing = await strapi.documents(uid).findMany({
		filters: where,
		limit: 1,
		...(draftEnabled ? { status: 'draft' } : {}),
	})

	if (existing?.[0]) {
		const updated = await strapi.documents(uid).update({
			documentId: existing[0].documentId,
			data,
		})
		if (draftEnabled) {
			await strapi.documents(uid).publish({ documentId: updated.documentId })
		}
		return updated
	}

	const created = await strapi.documents(uid).create({ data })
	if (draftEnabled) {
		await strapi.documents(uid).publish({ documentId: created.documentId })
	}
	return created
}

async function upsertSingle (strapi, uid, data) {
	const draftEnabled = hasDraftAndPublish(strapi, uid)
	const existingList = await strapi.documents(uid).findMany({
		limit: 1,
		...(draftEnabled ? { status: 'draft' } : {}),
	})
	const existing = existingList?.[0]

	if (existing) {
		const updated = await strapi.documents(uid).update({
			documentId: existing.documentId,
			data,
		})
		if (draftEnabled) {
			await strapi.documents(uid).publish({ documentId: updated.documentId })
		}
		return updated
	}

	const created = await strapi.documents(uid).create({ data })
	if (draftEnabled) {
		await strapi.documents(uid).publish({ documentId: created.documentId })
	}
	return created
}

async function buildHomeSections (strapi) {
	const carousel = JSON.parse(
		fs.readFileSync(
			path.join(GATSBY_DIR, 'src/content-data/was-wir-so-machen.json'),
			'utf8',
		),
	)

	console.log('  uploading hero media...')
	const heroVideo = await uploadFromUrl(strapi, HERO_VIDEO_URL, {
		name: 'rcb-hero.mp4',
		alternativeText: 'Rednerclub Bergedorf Hero Video',
	})

	console.log('  uploading carousel images...')
	const slides = []
	for (const slide of carousel) {
		const localPath = path.join(
			GATSBY_DIR,
			'src/images',
			slide.image,
		)
		const image = await uploadFromPath(strapi, localPath, {
			name: path.basename(slide.image),
			alternativeText: slide.title,
		})
		slides.push({
			title: slide.title,
			text: slide.text,
			image: mediaRef(image),
			imageUrl: image?.url || null,
		})
	}

	const tmiLogoPath = path.join(
		GATSBY_DIR,
		'static/images/logos/icon-TMI-LogoWebsite-small.png',
	)
	const tmiLogo = await uploadFromPath(strapi, tmiLogoPath, {
		name: 'tmi-logo.png',
		alternativeText: 'Toastmasters International',
	})

	return [
		{
			__component: 'sections.hero-media',
			headline: 'Rednerclub Bergedorf',
			subline: 'Wer wir sind und was wir machen... Komm vorbei...',
			videoUrl: heroVideo?.url || HERO_VIDEO_URL,
			cta: {
				label: 'Komm vorbei',
				url: '#kontakt',
				openInNewTab: false,
			},
			variant: 'plain',
		},
		{
			__component: 'sections.icon-list',
			title: 'Du bist bei uns richtig, wenn du...',
			anchorId: 'was-du-willst',
			variant: 'section-a',
			items: [
				{
					icon: 'exclamation',
					text: 'souveräner vor Menschen präsentieren, eine Rede halten oder einen Toast aussprechen willst. Was hierbei wichtig ist und wie du es schaffst, lernst du an unseren Clubabenden.',
				},
				{
					icon: 'comments',
					text: 'lernen möchtest zu moderieren oder einen Workshop abzuhalten. Irgendwann möchtest du vielleicht nicht nur an einem unserer Workshops teilnehmen, sondern dich selber als Kursleiter ausprobieren.',
				},
				{
					icon: 'thumbs-up',
					text: 'überzeugend vortragen willst. Die Argumente sind dabei nicht alles. Worauf es wirklich ankommt, lernst du bei uns.',
				},
				{
					icon: 'rocket',
					text: 'diese Ziele schnell erreichen möchtest. Wenn du lieber gemächlich vorankommen möchtest, ist das genauso okay. Das entscheidest nur du.',
				},
				{
					icon: 'lightbulb',
					text: 'gerne mit Menschen zusammen bist, die sich gegenseitig inspirieren – die sich auch weiterentwickeln wollen – die aus Fehlern lernen und sich gegenseitig beim Lernen unterstützen.',
				},
			],
		},
		{
			__component: 'sections.text-block',
			title: 'Wer wir sind und was wir machen',
			anchorId: 'wer-wir-sind',
			variant: 'section-b',
			body: 'Wir sind Menschen jeden Alters – vom Schüler bis zum Rentner. Wir kommen aus allen Gesellschaftsschichten. Wir lieben die Rhetorik und das Kribbeln im Bauch, wenn wir auf der Rednerbühne stehen. Wir genießen die Momente des Alltags, in denen wir merken, dass sich dadurch unser Leben verändert.',
		},
		{
			__component: 'sections.media-carousel',
			title: 'Was wir machen',
			anchorId: 'was-wir-machen',
			variant: 'section-a',
			slides,
		},
		{
			__component: 'sections.info-grid',
			title: 'Drei Dinge, die uns besonders machen:',
			variant: 'section-b',
			cards: [
				{
					title: 'Wertschätzung',
					text: 'wird bei uns groß geschrieben. Das schafft eine Atmosphäre, in der das Lernen Spaß macht.',
					icon: 'gem',
				},
				{
					title: 'Wir helfen uns gegenseitig',
					text: 'als Mentor oder in der Teamarbeit. Wir geben uns Rückmeldungen über das, was uns begeistert und wo wir Wachstum sehen.',
					icon: 'hands-helping',
				},
				{
					title: 'Geselligkeit',
					text: 'Wir treffen uns auch gerne mal abseits des Clubabends in geselliger Runde und haben zusammen Spaß.',
					icon: 'glass-cheers',
				},
			],
		},
		{
			__component: 'sections.visit-contact',
			title: 'Besuche uns',
			anchorId: 'kontakt',
			variant: 'section-a',
			showContactForm: true,
			contactEmail: 'info@rc-bgdf.de',
			body: 'Infos zu unserem [nächsten Treffen findest Du hinter diesem Link](/naechster-termin). Wir treffen uns im',
			addressHtml: '**[LOLA Kulturzentrum](https://www.lola-hh.de/)**\n\nLohbrügger Landstr. 8  \n21031 Hamburg\n\nParkplätze gibt es (fast immer, falls kein Stadtfest ist) auf dem Lohbrügger Markt. Von dort gehst du ca. 2 Min. in die Lohbrügger Landstraße hoch bis zur LOLA.\n\nAn der Lohbrügger Landstraße selbst sind meist alle Parkplätze belegt. Alternativ: In den Seitenstraßen kannst du mehr Glück haben.',
			socialLinks: [
				{
					label: 'Facebook',
					url: 'https://www.facebook.com/Rednerclub-Bergedorf-174688412674869',
					openInNewTab: true,
				},
				{
					label: 'Instagram',
					url: 'https://www.instagram.com/toastmasters_rednerclub/',
					openInNewTab: true,
				},
			],
		},
		{
			__component: 'sections.map',
			title: 'Anfahrt',
			latitude: 53.4965,
			longitude: 10.2065,
			zoom: 16,
			label: 'LOLA Kulturzentrum',
			anchorId: 'maps',
		},
		{
			__component: 'sections.article-list',
			title: 'Erfahre, was bei uns los war:',
			intro: 'Berichte von unseren Clubabenden.',
			articleType: 'clubabend',
			limit: 8,
			variant: 'section-a',
			anchorId: 'clubleben',
		},
		{
			__component: 'sections.article-list',
			title: 'Rednerclub Bergedorfs Blog',
			articleType: 'blog',
			limit: 8,
			variant: 'section-a',
			anchorId: 'blog',
		},
		{
			__component: 'sections.board-grid',
			title: 'Das RCB-Vorstandsteam',
			variant: 'section-b',
		},
		{
			__component: 'sections.brand-footer',
			clubNumberLabel: 'Toastmasters International Club-Nr. 2933296',
			clubUrl: 'https://www.toastmasters.org/Find-a-Club/02933296-rednerclub-bergedorf',
			metaLine: 'Area 2 · Division A · District 95',
			logoUrl: tmiLogo?.url || '/images/logos/icon-TMI-LogoWebsite-small.png',
			variant: 'section-a',
		},
	]
}

function buildDownloadsFromIntern () {
	const internPath = path.join(GATSBY_DIR, 'src/markdown-pages/intern.md')
	const { body } = parseFrontmatterMarkdown(internPath)
	const downloads = []
	let category = 'Allgemein'
	let ord = 1

	for (const line of body.split('\n')) {
		const heading = line.match(/^##\s+(.+)/)
		if (heading) {
			category = heading[1].trim()
			continue
		}
		const link = line.match(/^\*\s+\[([^\]]+)\]\(([^)]+)\)/)
		if (!link) continue
		const [, title, url] = link
		if (!url || url === '#') continue
		downloads.push({
			title,
			slug: slugify(title),
			category,
			externalUrl: url,
			description: '',
			ord: ord++,
		})
	}
	return downloads
}

async function seedArticles (strapi) {
	const blogs = readJson('blogbeitrags.json')
	for (const blog of blogs) {
		console.log(`  article blog: ${blog.Slug}`)
		const cover = await uploadFromUrl(strapi, blog.Beitragsbild?.url, {
			name: blog.Beitragsbild?.name || `${blog.Slug}-cover`,
			alternativeText: blog.Titel,
		})
		const avatar = await uploadFromUrl(strapi, blog.Avatar?.url, {
			name: blog.Avatar?.name || `${blog.Slug}-avatar`,
			alternativeText: blog.Autor || 'Autor',
		})
		const body = await rewriteCloudinaryUrlsInMarkdown(strapi, blog.Inhalt || '')

		await upsertDocument(
			strapi,
			'api::article.article',
			{ slug: { $eq: blog.Slug } },
			{
				title: blog.Titel,
				slug: blog.Slug,
				type: 'blog',
				teaser: blog.Teaser,
				cover: mediaRef(cover),
				coverUrl: cover?.url || blog.Beitragsbild?.url || null,
				keywords: blog.Keywords || '',
				author: blog.Autor || '',
				authorInfo: blog.AutorInfo || '',
				eventDate: blog.Datum || null,
				readingTime: blog.Lesezeit || null,
				blocks: [
					{
						__component: 'blocks.rich-text',
						body,
					},
					...(avatar
						? [{
							__component: 'blocks.media',
							media: mediaRef(avatar),
							mediaUrl: avatar.url,
							caption: blog.Autor || '',
							alt: blog.Autor || 'Autor',
						}]
						: []),
				],
			},
		)
	}

	const clubabends = readJson('clubabends.json')
	for (const item of clubabends) {
		const slug = slugify(`${item.titel}-${item.datum}`)
		console.log(`  article clubabend: ${slug}`)
		const cover = await uploadFromUrl(strapi, item.beitragsbild?.url, {
			name: item.beitragsbild?.name || `${slug}-cover`,
			alternativeText: item.titel,
		})
		const body = await rewriteCloudinaryUrlsInMarkdown(strapi, item.inhalt || '')

		await upsertDocument(
			strapi,
			'api::article.article',
			{ slug: { $eq: slug } },
			{
				title: item.titel,
				slug,
				type: 'clubabend',
				teaser: teaserFromMarkdown(item.inhalt),
				cover: mediaRef(cover),
				coverUrl: cover?.url || item.beitragsbild?.url || null,
				eventDate: item.datum || null,
				blocks: [
					{
						__component: 'blocks.rich-text',
						body,
					},
				],
			},
		)
	}
}

async function seedBoard (strapi) {
	const members = readJson('vorstandsmitglieds.json')
	for (const member of members) {
		console.log(`  board: ${member.name}`)
		const avatar = await uploadFromUrl(strapi, member.avatar?.url, {
			name: member.avatar?.name || `${slugify(member.name)}.png`,
			alternativeText: member.name,
		})
		await upsertDocument(
			strapi,
			'api::board-member.board-member',
			{ name: { $eq: member.name } },
			{
				name: member.name,
				role: member.Rolle,
				ord: member.ord || 1,
				avatar: mediaRef(avatar),
				avatarUrl: avatar?.url || member.avatar?.url || null,
			},
		)
	}
}

async function seedSingles (strapi) {
	const nextMeeting = readJson('naechster-clubabend.json')
	const nextBody = await rewriteCloudinaryUrlsInMarkdown(
		strapi,
		nextMeeting.inhalt || '',
	)
	await upsertSingle(strapi, 'api::next-meeting.next-meeting', {
		date: nextMeeting.Datum || null,
		body: nextBody,
	})

	const schedule = readJson('termine.json')
	await upsertSingle(strapi, 'api::schedule.schedule', {
		body: schedule.inhalt || '',
	})
}

async function seedDownloads (strapi) {
	const downloads = buildDownloadsFromIntern()
	for (const item of downloads) {
		console.log(`  download: ${item.slug}`)
		const isCloudinary = /cloudinary\.com/i.test(item.externalUrl || '')
		const file = isCloudinary
			? await uploadFromUrl(strapi, item.externalUrl, {
				name: path.basename(new URL(item.externalUrl).pathname) || item.slug,
				alternativeText: item.title,
			})
			: null

		await upsertDocument(
			strapi,
			'api::download.download',
			{ slug: { $eq: item.slug } },
			{
				...item,
				file: mediaRef(file),
				// Keep Dropbox/other remote links; prefer library file when available
				externalUrl: file?.url || item.externalUrl,
			},
		)
	}
}

async function seedPages (strapi) {
	const homeSections = await buildHomeSections(strapi)
	await upsertDocument(
		strapi,
		'api::page.page',
		{ slug: { $eq: 'home' } },
		{
			title: 'Home',
			slug: 'home',
			seo: {
				metaTitle: 'Home | Rednerclub Bergedorf',
				metaDescription: 'Toastmasters Club in Hamburg-Bergedorf. Freies Reden üben, führen lernen, vernetzen.',
				keywords: 'rhetorik,hamburg,bergedorf,toastmasters,reden',
			},
			sections: homeSections,
		},
	)

	const markdownDir = path.join(GATSBY_DIR, 'src/markdown-pages')
	const files = fs.readdirSync(markdownDir).filter((f) => f.endsWith('.md'))

	for (const file of files) {
		const { meta, body: rawBody } = parseFrontmatterMarkdown(path.join(markdownDir, file))
		const routePath = (meta.path || `/${slugify(meta.title || file)}`).replace(/^\//, '')
		const slug = routePath || slugify(meta.title || file)
		const title = meta.title || slug
		const body = await rewriteCloudinaryUrlsInMarkdown(strapi, rawBody)

		const sections = [
			{
				__component: 'sections.rich-text',
				title,
				body,
				variant: 'plain',
			},
		]

		if (slug === 'intern') {
			sections.push({
				__component: 'sections.download-list',
				title: 'Downloads',
				intro: 'Unterlagen und Formulare für den Clubabend.',
				variant: 'section-a',
			})
		}

		if (slug === 'naechster-termin') {
			sections.unshift({
				__component: 'sections.single-content',
				title: 'Nächster Termin',
				source: 'next-meeting',
				variant: 'section-a',
				anchorId: 'naechster-termin',
			})
		}

		if (slug === 'termine') {
			sections.unshift({
				__component: 'sections.single-content',
				title: 'Termine',
				source: 'schedule',
				variant: 'section-a',
			})
		}

		await upsertDocument(
			strapi,
			'api::page.page',
			{ slug: { $eq: slug } },
			{
				title,
				slug,
				seo: {
					metaTitle: `${title} | Rednerclub Bergedorf`,
					metaDescription: teaserFromMarkdown(body, 160),
				},
				sections,
			},
		)
	}

	// Ensure dedicated pages for next meeting / schedule even without markdown
	await upsertDocument(
		strapi,
		'api::page.page',
		{ slug: { $eq: 'naechster-termin' } },
		{
			title: 'Nächster Termin',
			slug: 'naechster-termin',
			seo: {
				metaTitle: 'Nächster Termin | Rednerclub Bergedorf',
				metaDescription: 'Infos zum nächsten Clubabend des Rednerclub Bergedorf.',
			},
			sections: [
				{
					__component: 'sections.single-content',
					title: 'Nächster Termin',
					source: 'next-meeting',
					variant: 'section-a',
					anchorId: 'naechster-termin',
				},
			],
		},
	)

	await upsertDocument(
		strapi,
		'api::page.page',
		{ slug: { $eq: 'termine' } },
		{
			title: 'Termine',
			slug: 'termine',
			seo: {
				metaTitle: 'Termine | Rednerclub Bergedorf',
				metaDescription: 'Termine und Veranstaltungen des Rednerclub Bergedorf.',
			},
			sections: [
				{
					__component: 'sections.single-content',
					title: 'Termine',
					source: 'schedule',
					variant: 'section-a',
				},
			],
		},
	)
}

async function main () {
	process.chdir(ROOT)
	const app = await createStrapi({ distDir: './dist' }).load()

	try {
		console.log('Setting public permissions...')
		await ensurePublicPermissions(app)

		console.log('Seeding board members...')
		await seedBoard(app)

		console.log('Seeding singles...')
		await seedSingles(app)

		console.log('Seeding downloads...')
		await seedDownloads(app)

		console.log('Seeding articles...')
		await seedArticles(app)

		console.log('Seeding pages...')
		await seedPages(app)

		console.log('Seed completed successfully.')
	} finally {
		await app.destroy()
	}
}

main().catch((error) => {
	console.error(error)
	process.exit(1)
})
