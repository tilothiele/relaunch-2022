type SectionShellProps = {
	variant?: string
	anchorId?: string
	wide?: boolean
	children: React.ReactNode
}

export function SectionShell ({
	variant = 'plain',
	anchorId,
	wide = false,
	children,
}: SectionShellProps) {
	const tone =
		variant === 'section-a'
			? 'section-a'
			: variant === 'section-b'
				? 'section-b'
				: 'section-plain'

	return (
		<section id={anchorId} className={tone}>
			<div className={wide ? 'rcb-container-wide' : 'rcb-container'}>{children}</div>
		</section>
	)
}
