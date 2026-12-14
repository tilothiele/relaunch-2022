import { draftMode } from 'next/headers'

export async function PreviewBanner () {
	const { isEnabled } = await draftMode()
	if (!isEnabled) return null

	return (
		<div className="rcb-preview flex items-center justify-between gap-4 bg-[var(--tmi-loyal-blue)] px-4 py-3 text-white">
			<p className="m-0 font-semibold">Entwurf — diese Seite ist nicht veröffentlicht</p>
			<a href="/api/preview/exit" className="font-semibold underline">
				Vorschau beenden
			</a>
		</div>
	)
}
