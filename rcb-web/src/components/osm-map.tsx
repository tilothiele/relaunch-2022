'use client'

import { useEffect, useId, useState } from 'react'
import {
	EXTERNAL_CONTENT_CHANGE_EVENT,
	hasExternalContentConsent,
	rememberExternalContentConsent,
} from '@/lib/external-content-consent'
import { useConsentDialog } from '@/components/use-consent-dialog'

type OsmMapProps = {
	latitude: number
	longitude: number
	label?: string
}

function mapSrc (latitude: number, longitude: number) {
	const lat = Number(latitude)
	const lon = Number(longitude)
	const west = lon - 0.01
	const south = lat - 0.008
	const east = lon + 0.01
	const north = lat + 0.008
	const bbox = `${west}%2C${south}%2C${east}%2C${north}`
	return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`
}

export function OsmMap ({ latitude, longitude, label }: OsmMapProps) {
	const [allowed, setAllowed] = useState(false)
	const titleId = useId()
	const descriptionId = useId()
	const noteId = useId()
	const {
		dialogRef,
		titleRef,
		openDialog,
		closeDialog,
		handleDialogClick,
		handleDialogClose,
	} = useConsentDialog()

	useEffect(() => {
		function syncConsent () {
			setAllowed(hasExternalContentConsent())
		}

		syncConsent()
		window.addEventListener(EXTERNAL_CONTENT_CHANGE_EVENT, syncConsent)
		return () => {
			window.removeEventListener(
				EXTERNAL_CONTENT_CHANGE_EVENT,
				syncConsent,
			)
		}
	}, [])

	function handleAllow () {
		rememberExternalContentConsent()
		setAllowed(true)
		closeDialog()
	}

	if (!Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude))) {
		return null
	}

	if (allowed) {
		return (
			<iframe
				title={label || 'Karte'}
				className="h-[360px] w-full border-0"
				loading="lazy"
				referrerPolicy="no-referrer-when-downgrade"
				src={mapSrc(latitude, longitude)}
			/>
		)
	}

	return (
		<>
			<button
				type="button"
				className="rcb-map-placeholder"
				onClick={openDialog}
				aria-haspopup="dialog"
			>
				<img
					src="/images/osm-placeholder.svg"
					alt=""
					className="h-full w-full object-cover"
				/>
				<span>Erlauben Sie das Anzeigen externer Inhalte…</span>
			</button>
			<dialog
				ref={dialogRef}
				className="rcb-consent-dialog"
				aria-labelledby={titleId}
				aria-describedby={`${descriptionId} ${noteId}`}
				onClick={handleDialogClick}
				onClose={handleDialogClose}
			>
				<div className="rcb-consent-dialog-body">
					<h2 id={titleId} ref={titleRef} tabIndex={-1}>
						Externe Inhalte laden
					</h2>
					<p id={descriptionId}>
						Die Karte wird von OpenStreetMap geladen. Dabei kann Ihre
						IP-Adresse an OpenStreetMap übermittelt werden. Mit Ja
						merkt sich dieser Browser die Erlaubnis für 30 Tage.
					</p>
					<p id={noteId} className="rcb-consent-note">
						Diese Einstellung kann über die Datenschutzeinstellungen
						(siehe Fußbereich) jederzeit geändert werden.
					</p>
					<div className="rcb-consent-actions">
						<button
							type="button"
							className="rcb-consent-choice"
							onClick={closeDialog}
						>
							Nein
						</button>
						<button
							type="button"
							className="rcb-consent-choice"
							onClick={handleAllow}
						>
							Ja
						</button>
					</div>
				</div>
			</dialog>
		</>
	)
}
