import Link from 'next/link'
import { ContactForm } from '@/components/contact-form'
import { Markdown } from '@/components/markdown'
import { SectionShell } from '@/components/sections/section-shell'
import {
	Article,
	BoardMember,
	Download,
	getArticles,
	getBoardMembers,
	getDownloads,
	getNextMeeting,
	getSchedule,
	mediaUrl,
	Section,
} from '@/lib/strapi'

const iconGlyph: Record<string, string> = {
	exclamation: '!',
	comments: '💬',
	'thumbs-up': '👍',
	rocket: '🚀',
	lightbulb: '💡',
	gem: '💎',
	'hands-helping': '🤝',
	'glass-cheers': '🥂',
}

const WEEKDAYS_DE = [
	'Sonntag',
	'Montag',
	'Dienstag',
	'Mittwoch',
	'Donnerstag',
	'Freitag',
	'Samstag',
]
const MONTHS_DE = [
	'Januar',
	'Februar',
	'März',
	'April',
	'Mai',
	'Juni',
	'Juli',
	'August',
	'September',
	'Oktober',
	'November',
	'Dezember',
]

/** Stable date formatting without Date/locale APIs (Next cacheComponents). */
function formatGermanDateTime (iso: string) {
	const match = iso.match(
		/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/,
	)
	if (!match) return iso
	const year = Number(match[1])
	const month = Number(match[2])
	const day = Number(match[3])
	const hour = match[4] || '00'
	const minute = match[5] || '00'
	// Zeller's congruence (UTC), returns 0=Saturday … convert to JS Sunday=0
	const m = month < 3 ? month + 12 : month
	const y = month < 3 ? year - 1 : year
	const k = y % 100
	const j = Math.floor(y / 100)
	const h =
		(day +
			Math.floor((13 * (m + 1)) / 5) +
			k +
			Math.floor(k / 4) +
			Math.floor(j / 4) +
			5 * j) %
		7
	const weekday = WEEKDAYS_DE[(h + 6) % 7]
	return `${weekday}, ${day}. ${MONTHS_DE[month - 1]} ${year} um ${hour}:${minute}`
}

function articleHref (article: Article) {
	return article.type === 'clubabend'
		? `/clubleben/${article.slug}`
		: `/blog/${article.slug}`
}

async function ArticleListSection ({
	section,
}: {
	section: Extract<Section, { __component: 'sections.article-list' }>
}) {
	const type = section.articleType === 'all' ? undefined : section.articleType
	const articles = await getArticles({ type, limit: section.limit || 8 })

	return (
		<SectionShell variant={section.variant} anchorId={section.anchorId} wide>
			<h2 className="section-title">{section.title}</h2>
			{section.intro ? <p className="mb-6 text-center">{section.intro}</p> : null}
			<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
				{articles.map((article) => (
					<article
						key={article.documentId}
						className="overflow-hidden rounded-md bg-white shadow-sm"
					>
						{mediaUrl(article.cover?.url || article.coverUrl) ? (
							<div className="relative aspect-[16/10] bg-[var(--rcb-bg-a)]">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={mediaUrl(article.cover?.url || article.coverUrl)}
									alt=""
									className="h-full w-full object-cover"
								/>
							</div>
						) : null}
						<div className="p-4">
							<p className="m-0 text-xs uppercase tracking-wide text-[var(--rcb-hellblau)]">
								{article.type === 'clubabend' ? 'Clubabend' : 'Blog'}
								{article.eventDate ? ` · ${article.eventDate}` : ''}
							</p>
							<h3 className="mt-2 text-lg">
								<Link href={articleHref(article)} className="no-underline">
									{article.title}
								</Link>
							</h3>
							<p className="mt-2 text-sm">{article.teaser}</p>
						</div>
					</article>
				))}
			</div>
		</SectionShell>
	)
}

async function BoardGridSection ({
	section,
}: {
	section: Extract<Section, { __component: 'sections.board-grid' }>
}) {
	const members: BoardMember[] = await getBoardMembers()
	return (
		<SectionShell variant={section.variant} anchorId={section.anchorId} wide>
			<h2 className="section-title">{section.title}</h2>
			<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
				{members.map((member) => (
					<figure
						key={member.documentId}
						className="m-0 overflow-hidden rounded-md bg-white text-center shadow-sm"
					>
						{mediaUrl(member.avatar?.url || member.avatarUrl) ? (
							// eslint-disable-next-line @next/next/no-img-element
							<img
								src={mediaUrl(member.avatar?.url || member.avatarUrl)}
								alt={member.name}
								className="mx-auto aspect-square w-full max-w-[220px] object-cover"
							/>
						) : null}
						<figcaption className="p-4">
							<strong className="block text-[var(--tmi-maroon)]">{member.name}</strong>
							<span className="text-sm">{member.role}</span>
						</figcaption>
					</figure>
				))}
			</div>
		</SectionShell>
	)
}

async function DownloadListSection ({
	section,
}: {
	section: Extract<Section, { __component: 'sections.download-list' }>
}) {
	const downloads: Download[] = await getDownloads(section.category)
	const grouped = downloads.reduce<Record<string, Download[]>>((acc, item) => {
		acc[item.category] = acc[item.category] || []
		acc[item.category].push(item)
		return acc
	}, {})

	return (
		<SectionShell variant={section.variant} anchorId={section.anchorId}>
			{section.title ? <h2 className="section-title">{section.title}</h2> : null}
			{section.intro ? <p>{section.intro}</p> : null}
			{Object.entries(grouped).map(([category, items]) => (
				<div key={category} className="mb-8">
					<h3 className="mb-3 text-xl">{category}</h3>
					<ul className="m-0 list-disc space-y-2 pl-5">
						{items.map((item) => {
							const href = mediaUrl(item.file?.url) || item.externalUrl
							return (
								<li key={item.documentId}>
									{href ? (
										<a href={href} target="_blank" rel="noreferrer">
											{item.title}
										</a>
									) : (
										item.title
									)}
								</li>
							)
						})}
					</ul>
				</div>
			))}
		</SectionShell>
	)
}

async function SingleContentSection ({
	section,
}: {
	section: Extract<Section, { __component: 'sections.single-content' }>
}) {
	const content =
		section.source === 'next-meeting'
			? await getNextMeeting()
			: await getSchedule()

	return (
		<SectionShell variant={section.variant} anchorId={section.anchorId}>
			{section.title ? <h2 className="section-title">{section.title}</h2> : null}
			{section.source === 'next-meeting' && content && 'date' in content && content.date ? (
				<p className="text-center font-semibold text-[var(--tmi-maroon)]">
					{formatGermanDateTime(content.date)}
				</p>
			) : null}
			{content?.body ? <Markdown content={content.body} /> : <p>Kein Inhalt vorhanden.</p>}
		</SectionShell>
	)
}

function HeroMediaSection ({
	section,
}: {
	section: Extract<Section, { __component: 'sections.hero-media' }>
}) {
	return (
		<section className="relative isolate min-h-[70vh] overflow-hidden bg-[var(--tmi-loyal-blue)] text-white">
			{mediaUrl(section.videoUrl) ? (
				<video
					className="absolute inset-0 h-full w-full object-cover opacity-70"
					autoPlay
					muted
					playsInline
					loop
					poster={mediaUrl(section.poster?.url || section.posterUrl)}
				>
					<source src={mediaUrl(section.videoUrl)} type="video/mp4" />
				</video>
			) : null}
			<div className="absolute inset-0 bg-gradient-to-r from-[rgba(0,65,101,0.75)] to-[rgba(119,36,50,0.35)]" />
			<div className="rcb-container-wide relative z-10 flex min-h-[70vh] flex-col justify-end gap-6 py-16 md:justify-center">
				<p className="rcb-reveal m-0 text-sm uppercase tracking-[0.2em] text-[var(--tmi-happy-yellow)]">
					{section.eyebrow || 'Toastmasters International'}
				</p>
				<h1 className="rcb-reveal rcb-reveal-delay m-0 max-w-3xl text-4xl text-white md:text-6xl">
					{section.headline || 'Rednerclub Bergedorf'}
				</h1>
				{section.subline ? (
					<p className="rcb-reveal m-0 max-w-xl text-lg text-white/90">{section.subline}</p>
				) : null}
				{section.cta ? (
					<div className="rcb-reveal flex flex-wrap gap-3">
						<Link href={section.cta.url} className="rcb-button">
							{section.cta.label}
						</Link>
						<Link
							href="#was-wir-machen"
							className="rcb-button bg-transparent ring-2 ring-white/80"
						>
							Wer wir sind und was wir machen...
						</Link>
					</div>
				) : null}
			</div>
		</section>
	)
}

export async function SectionsRenderer ({ sections }: { sections?: Section[] }) {
	if (!sections?.length) return null

	const nodes = []
	for (const [index, section] of sections.entries()) {
		const key = `${section.__component}-${section.id}-${index}`
		switch (section.__component) {
			case 'sections.hero-media':
				nodes.push(<HeroMediaSection key={key} section={section} />)
				break
			case 'sections.icon-list':
				nodes.push(
					<SectionShell
						key={key}
						variant={section.variant}
						anchorId={section.anchorId}
					>
						<h2 className="section-title">{section.title}</h2>
						<ul className="m-0 grid list-none gap-4 p-0">
							{(section.items || []).map((item, index) => (
								<li
									key={`${item.icon}-${index}`}
									className="grid grid-cols-[2.5rem_1fr] gap-3 rounded-md bg-white/70 p-4"
								>
									<span
										aria-hidden
										className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--tmi-maroon)] text-sm text-white"
									>
										{iconGlyph[item.icon] || item.icon.slice(0, 1).toUpperCase()}
									</span>
									<p className="m-0">{item.text}</p>
								</li>
							))}
						</ul>
					</SectionShell>,
				)
				break
			case 'sections.text-block':
				nodes.push(
					<SectionShell
						key={key}
						variant={section.variant}
						anchorId={section.anchorId}
					>
						{section.title ? <h2 className="section-title">{section.title}</h2> : null}
						<Markdown content={section.body} />
					</SectionShell>,
				)
				break
			case 'sections.media-carousel':
				nodes.push(
					<SectionShell
						key={key}
						variant={section.variant}
						anchorId={section.anchorId}
					>
						{section.title ? <h2 className="section-title">{section.title}</h2> : null}
						<div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
							{(section.slides || []).map((slide, index) => (
								<figure
									key={`${slide.title}-${index}`}
									className="m-0 min-w-[85%] snap-center overflow-hidden rounded-md bg-white shadow-sm sm:min-w-[70%]"
								>
									{mediaUrl(slide.image?.url || slide.imageUrl) ? (
										<div className="relative aspect-[16/10]">
											{/* eslint-disable-next-line @next/next/no-img-element */}
											<img
												src={mediaUrl(slide.image?.url || slide.imageUrl)}
												alt={slide.title}
												className="h-full w-full object-cover"
											/>
										</div>
									) : null}
									<figcaption className="p-4">
										<strong className="block text-[var(--tmi-maroon)]">
											{slide.title}
										</strong>
										<p className="mt-2 mb-0 text-sm">{slide.text}</p>
									</figcaption>
								</figure>
							))}
						</div>
					</SectionShell>,
				)
				break
			case 'sections.info-grid':
				nodes.push(
					<SectionShell
						key={key}
						variant={section.variant}
						anchorId={section.anchorId}
					>
						<h2 className="section-title">{section.title}</h2>
						<div className="grid gap-4 md:grid-cols-3">
							{(section.cards || []).map((card) => (
								<article
									key={card.title}
									className="rounded-md bg-white p-5 text-center shadow-sm"
								>
									<div className="mb-3 text-2xl" aria-hidden>
										{card.icon ? iconGlyph[card.icon] || '★' : '★'}
									</div>
									<h3 className="m-0 text-lg text-[var(--tmi-maroon)]">{card.title}</h3>
									<p className="mt-3 mb-0 text-sm">{card.text}</p>
								</article>
							))}
						</div>
					</SectionShell>,
				)
				break
			case 'sections.visit-contact':
				nodes.push(
					<SectionShell
						key={key}
						variant={section.variant}
						anchorId={section.anchorId}
					>
						<h2 className="section-title">{section.title}</h2>
						<div className="grid gap-8 md:grid-cols-2">
							<div>
								<Markdown content={section.body} />
								{section.addressHtml ? <Markdown content={section.addressHtml} /> : null}
								{(section.socialLinks || []).length ? (
									<p className="mt-4 flex flex-wrap gap-3">
										{(section.socialLinks || []).map((link) => (
											<a
												key={link.url}
												href={link.url}
												target={link.openInNewTab ? '_blank' : undefined}
												rel={link.openInNewTab ? 'noreferrer' : undefined}
											>
												{link.label}
											</a>
										))}
									</p>
								) : null}
							</div>
							{section.showContactForm !== false ? (
								<div>
									<p className="mb-3 font-semibold">Hast du eine Frage? Schick&apos; uns eine Nachricht:</p>
									<ContactForm />
								</div>
							) : null}
						</div>
					</SectionShell>,
				)
				break
			case 'sections.map':
				nodes.push(
					<section key={key} id={section.anchorId} className="section-plain p-0">
						<iframe
							title={section.label || section.title || 'Karte'}
							className="h-[360px] w-full border-0"
							loading="lazy"
							referrerPolicy="no-referrer-when-downgrade"
							src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(section.longitude) - 0.01}%2C${Number(section.latitude) - 0.008}%2C${Number(section.longitude) + 0.01}%2C${Number(section.latitude) + 0.008}&layer=mapnik&marker=${section.latitude}%2C${section.longitude}`}
						/>
					</section>,
				)
				break
			case 'sections.article-list':
				nodes.push(<ArticleListSection key={key} section={section} />)
				break
			case 'sections.board-grid':
				nodes.push(<BoardGridSection key={key} section={section} />)
				break
			case 'sections.brand-footer':
				nodes.push(
					<SectionShell key={key} variant={section.variant}>
						<div className="flex flex-col items-center gap-3 text-center">
							{mediaUrl(section.logoUrl) ? (
								// eslint-disable-next-line @next/next/no-img-element
								<img
									src={mediaUrl(section.logoUrl)}
									alt="Toastmasters International"
									width={200}
									height={151}
								/>
							) : null}
							{section.clubUrl ? (
								<a href={section.clubUrl} target="_blank" rel="noreferrer">
									{section.clubNumberLabel}
								</a>
							) : (
								<p className="m-0">{section.clubNumberLabel}</p>
							)}
							<p className="m-0 text-sm">{section.metaLine}</p>
						</div>
					</SectionShell>,
				)
				break
			case 'sections.rich-text':
				nodes.push(
					<SectionShell
						key={key}
						variant={section.variant}
						anchorId={section.anchorId}
					>
						{section.title ? <h1 className="section-title">{section.title}</h1> : null}
						<Markdown content={section.body} />
					</SectionShell>,
				)
				break
			case 'sections.download-list':
				nodes.push(<DownloadListSection key={key} section={section} />)
				break
			case 'sections.single-content':
				nodes.push(<SingleContentSection key={key} section={section} />)
				break
			default:
				break
		}
	}

	return <>{nodes}</>
}
