import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { mediaUrl } from '@/lib/strapi'

type MarkdownProps = {
	content: string
	className?: string
}

export function Markdown ({ content, className = 'prose-rcb' }: MarkdownProps) {
	return (
		<div className={className}>
			<ReactMarkdown
				remarkPlugins={[remarkGfm]}
				components={{
					img: ({ src, alt }) => (
						// eslint-disable-next-line @next/next/no-img-element
						<img
							src={mediaUrl(typeof src === 'string' ? src : undefined)}
							alt={alt || ''}
							className="max-w-full rounded-md"
						/>
					),
					a: ({ href, children }) => (
						<a
							href={mediaUrl(href) || href}
							target={href?.startsWith('http') ? '_blank' : undefined}
							rel={href?.startsWith('http') ? 'noreferrer' : undefined}
						>
							{children}
						</a>
					),
				}}
			>
				{content}
			</ReactMarkdown>
		</div>
	)
}
