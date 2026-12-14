import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleNav } from '@/components/article-nav'
import { Markdown } from '@/components/markdown'
import {
	getArticleBySlug,
	getArticleNeighbors,
	mediaUrl,
} from '@/lib/strapi'

export const instant = false

type PageProps = {
	params: Promise<{ slug: string }>
}

export async function generateMetadata ({ params }: PageProps): Promise<Metadata> {
	const { slug } = await params
	const article = await getArticleBySlug(slug)
	if (!article || article.type !== 'blog') return {}
	return {
		title: article.title,
		description: article.teaser,
		keywords: article.keywords,
	}
}

export default async function BlogArticlePage ({ params }: PageProps) {
	const { slug } = await params
	const article = await getArticleBySlug(slug)
	if (!article || article.type !== 'blog') notFound()
	const neighbors = await getArticleNeighbors(article)

	return (
		<article className="rcb-container py-10">
			<p className="mb-3">
				<Link href="/#blog">← Zum Blog</Link>
			</p>
			<h1 className="mb-3 text-4xl text-[var(--tmi-maroon)]">{article.title}</h1>
			<p className="mb-8">
				{[article.author, article.eventDate, article.readingTime ? `${article.readingTime} Min.` : null]
					.filter(Boolean)
					.join(' · ')}
			</p>
			{mediaUrl(article.cover?.url || article.coverUrl) ? (
				// eslint-disable-next-line @next/next/no-img-element
				<img
					src={mediaUrl(article.cover?.url || article.coverUrl)}
					alt=""
					className="mb-8 w-full rounded-md object-cover"
				/>
			) : null}
			<div className="space-y-6">
				{(article.blocks || []).map((block) => {
					if (block.__component === 'blocks.rich-text' && block.body) {
						return <Markdown key={block.id} content={block.body} />
					}
					if (block.__component === 'blocks.quote' && block.quote) {
						return (
							<blockquote
								key={block.id}
								className="border-l-4 border-[var(--tmi-maroon)] pl-4 italic"
							>
								<p className="m-0">{block.quote}</p>
								{block.attribution ? (
									<footer className="mt-2 text-sm not-italic">
										— {block.attribution}
									</footer>
								) : null}
							</blockquote>
						)
					}
					const blockMedia = mediaUrl(block.media?.url || block.mediaUrl)
					if (block.__component === 'blocks.media' && (blockMedia || block.caption)) {
						return (
							<figure key={block.id} className="m-0">
								{blockMedia ? (
									// eslint-disable-next-line @next/next/no-img-element
									<img
										src={blockMedia}
										alt={block.alt || ''}
										className="w-full rounded-md"
									/>
								) : null}
								{block.caption ? (
									<figcaption className="mt-2 text-sm opacity-80">
										{block.caption}
									</figcaption>
								) : null}
							</figure>
						)
					}
					return null
				})}
			</div>
			<ArticleNav back={neighbors.back} forward={neighbors.forward} />
		</article>
	)
}
