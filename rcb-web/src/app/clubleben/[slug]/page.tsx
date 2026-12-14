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
	if (!article || article.type !== 'clubabend') return {}
	return {
		title: article.title,
		description: article.teaser,
	}
}

export default async function ClubabendArticlePage ({ params }: PageProps) {
	const { slug } = await params
	const article = await getArticleBySlug(slug)
	if (!article || article.type !== 'clubabend') notFound()
	const neighbors = await getArticleNeighbors(article)

	return (
		<article className="rcb-container py-10">
			<p className="mb-3">
				<Link href="/#clubleben">← Zum Clubleben</Link>
			</p>
			<h1 className="mb-3 text-4xl text-[var(--tmi-maroon)]">{article.title}</h1>
			{article.eventDate ? (
				<p className="mb-8">{article.eventDate}</p>
			) : null}
			{mediaUrl(article.cover?.url || article.coverUrl) ? (
				// eslint-disable-next-line @next/next/no-img-element
				<img
					src={mediaUrl(article.cover?.url || article.coverUrl)}
					alt=""
					className="mb-8 w-full rounded-md object-cover"
				/>
			) : null}
			{(article.blocks || []).map((block) =>
				block.__component === 'blocks.rich-text' && block.body ? (
					<Markdown key={block.id} content={block.body} />
				) : null,
			)}
			<ArticleNav back={neighbors.back} forward={neighbors.forward} />
		</article>
	)
}
