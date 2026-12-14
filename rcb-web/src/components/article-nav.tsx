import Link from 'next/link'
import type { Article } from '@/lib/strapi'

type ArticleNavProps = {
	back: Article | null
	forward: Article | null
}

function articleHref (article: Article) {
	return article.type === 'clubabend'
		? `/clubleben/${article.slug}`
		: `/blog/${article.slug}`
}

export function ArticleNav ({ back, forward }: ArticleNavProps) {
	if (!back && !forward) return null

	return (
		<nav
			aria-label="Weitere Artikel"
			className="mt-12 grid gap-6 border-t border-black/10 pt-8 sm:grid-cols-2"
		>
			{back ? (
				<Link href={articleHref(back)} className="no-underline">
					<span className="block font-semibold text-[var(--tmi-maroon)]">
						Ein Artikel zurück
					</span>
					<span className="mt-1 block text-lg text-[var(--tmi-loyal-blue)]">
						{back.title}
					</span>
				</Link>
			) : (
				<span />
			)}
			{forward ? (
				<Link
					href={articleHref(forward)}
					className="no-underline sm:text-right"
				>
					<span className="block font-semibold text-[var(--tmi-maroon)]">
						Ein Artikel vor
					</span>
					<span className="mt-1 block text-lg text-[var(--tmi-loyal-blue)]">
						{forward.title}
					</span>
				</Link>
			) : null}
		</nav>
	)
}
