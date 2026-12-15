import Link from 'next/link'
import { ContactForm } from '@/components/contact-form'
import { Markdown } from '@/components/markdown'
import { OsmMap } from '@/components/osm-map'
import { MediaCarousel } from '@/components/sections/media-carousel'
import { SectionShell } from '@/components/sections/section-shell'
import {
	Article,
	BoardMember,
	getArticles,
	getBoardMembers,
	getClubAlignment,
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
							<div className="relative aspect-square bg-[var(--rcb-bg-a)]">
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={mediaUrl(article.cover?.url || article.coverUrl)}
									alt=""
									className="h-full w-full object-cover"
								/>
							</div>
						) : null}
						<div className="p-4">
							<p className="m-0 text-sm text-[var(--tmi-loyal-blue)]">
								{article.type === 'clubabend' ? 'Clubabend' : 'Blog'}
								{article.eventDate ? ` · ${article.eventDate}` : ''}
							</p>
							<h3 className="mt-2 text-xl">
								<Link href={articleHref(article)} className="no-underline">
									{article.title}
								</Link>
							</h3>
							<p className="mt-2">{article.teaser}</p>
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

function DownloadListSection ({
	section,
}: {
	section: Extract<Section, { __component: 'sections.download-list' }>
}) {
	const downloads = (section.downloads ?? []).slice(0, 100)
	const hasVersion = downloads.some((item) => item.version?.trim())

	return (
		<SectionShell variant={section.variant} anchorId={section.anchorId}>
			{section.title ? <h2 className="section-title">{section.title}</h2> : null}
			{section.intro ? <p className="rcb-download-intro">{section.intro}</p> : null}
			{downloads.length > 0 ? (
				<ul className={hasVersion ? 'rcb-downloads rcb-downloads-versioned' : 'rcb-downloads'}>
					{downloads.map((item) => {
						const href = mediaUrl(item.file?.url)
						const version = item.version?.trim()
						return (
							<li key={item.documentId || item.id}>
								{href ? (
									<a href={href} target="_blank" rel="noreferrer">
										{item.title}
									</a>
								) : (
									<span>{item.title}</span>
								)}
								{hasVersion ? (
									<span className="rcb-download-version">{version}</span>
								) : null}
								{item.description ? (
									<span className="rcb-download-description">
										{item.description}
									</span>
								) : null}
							</li>
						)
					})}
				</ul>
			) : null}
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
					className="absolute inset-0 h-full w-full object-cover opacity-50"
					autoPlay
					muted
					playsInline
					loop
					poster={mediaUrl(section.poster?.url || section.posterUrl)}
				>
					<source src={mediaUrl(section.videoUrl)} type="video/mp4" />
				</video>
			) : null}
			<div className="absolute inset-0 bg-[rgba(0,22,38,0.55)]" />
			<div className="absolute inset-0 bg-gradient-to-r from-[rgba(0,16,28,0.82)] via-[rgba(0,16,28,0.62)] to-[rgba(0,16,28,0.45)]" />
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

	const clubAlignment = sections.some(
		(section) => section.__component === 'sections.brand-footer',
	)
		? await getClubAlignment()
		: null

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
									className="grid grid-cols-[3.2rem_1fr] items-center gap-4 rounded-md bg-white/70 p-4"
								>
									<span
										aria-hidden
										className="flex h-[3.2rem] w-[3.2rem] items-center justify-center text-[2.8rem] leading-none"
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
						<MediaCarousel
							slides={(section.slides || []).map((slide) => ({
								title: slide.title,
								text: slide.text,
								imageUrl: mediaUrl(slide.image?.url || slide.imageUrl),
								alt: slide.image?.alternativeText || slide.title,
							}))}
						/>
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
									<div className="mb-3 text-[3rem] leading-none" aria-hidden>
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
					<section key={key} id={section.anchorId} className="section-plain section-map">
						<OsmMap
							latitude={section.latitude}
							longitude={section.longitude}
							label={section.label || section.title}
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
							{clubAlignment ? (
								<p className="m-0 text-sm">{clubAlignment}</p>
							) : null}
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
			default:
				break
		}
	}

	return <>{nodes}</>
}
