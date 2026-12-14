'use client'

import { useEffect, useState } from 'react'

type Slide = {
	title: string
	text: string
	imageUrl?: string
	alt: string
}

function ArrowIcon ({ direction }: { direction: 'back' | 'forward' }) {
	const path =
		direction === 'back' ? 'M15 5 L8 12 L15 19' : 'M9 5 L16 12 L9 19'
	return (
		<svg
			viewBox="0 0 24 24"
			aria-hidden
			className="h-8 w-8"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={path} />
		</svg>
	)
}

export function MediaCarousel ({ slides = [] }: { slides?: Slide[] }) {
	const [index, setIndex] = useState(0)
	const count = slides.length

	useEffect(() => {
		if (count < 2) return
		const media = window.matchMedia('(prefers-reduced-motion: reduce)')
		if (media.matches) return
		const timer = window.setInterval(() => {
			setIndex((current) => (current + 1) % count)
		}, 3000)
		return () => window.clearInterval(timer)
	}, [count, index])

	if (!count) return null

	const slide = slides[index]
	const image = slide.imageUrl

	function show (next: number) {
		setIndex((next + count) % count)
	}

	return (
		<div className="grid grid-cols-[3rem_minmax(0,1fr)_3rem] items-center gap-2 sm:gap-4">
			<button
				type="button"
				aria-label="Vorheriges Bild"
				className="flex h-12 w-12 items-center justify-center rounded-full text-[var(--tmi-loyal-blue)]"
				onClick={() => show(index - 1)}
				disabled={count < 2}
			>
				<ArrowIcon direction="back" />
			</button>
			<figure className="m-0 overflow-hidden rounded-md bg-white shadow-sm">
				{image ? (
					<div className="relative aspect-[4/3] bg-[var(--rcb-bg-a)]">
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={image}
							alt={slide.alt}
							className="h-full w-full object-cover"
						/>
					</div>
				) : null}
				<figcaption className="p-4 text-center">
					<strong className="block text-[var(--tmi-maroon)]">
						{slide.title}
					</strong>
					<p className="mt-2 mb-0">{slide.text}</p>
				</figcaption>
			</figure>
			<button
				type="button"
				aria-label="Nächstes Bild"
				className="flex h-12 w-12 items-center justify-center rounded-full text-[var(--tmi-loyal-blue)]"
				onClick={() => show(index + 1)}
				disabled={count < 2}
			>
				<ArrowIcon direction="forward" />
			</button>
		</div>
	)
}
