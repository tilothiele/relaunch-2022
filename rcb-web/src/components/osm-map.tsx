'use client'

import { useEffect, useId, useRef, useState, type MouseEvent } from 'react'

const CONSENT_COOKIE = 'rcb-external-content'
const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 30

type OsmMapProps = {
	latitude: number
	longitude: number
	label?: string
}

function hasExternalContentConsent () {
	if (typeof document === 'undefined') return false
	return document.cookie.split(';').some((entry) => {
		return entry.trim() === `${CONSENT_COOKIE}=yes`
	})
}

function rememberExternalContentConsent () {
	const secure = window.location.protocol === 'https:' ? '; Secure' : ''
	document.cookie = [
		`${CONSENT_COOKIE}=yes`,
		`Max-Age=${CONSENT_MAX_AGE_SECONDS}`,
		'Path=/',
		'SameSite=Lax',
	].join('; ') + secure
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
	const dialogRef = useRef<HTMLDialogElement>(null)
	const titleRef = useRef<HTMLHeadingElement>(null)
	const titleId = useId()
	const descriptionId = useId()

	useEffect(() => {
		if (hasExternalContentConsent()) setAllowed(true)
	}, [])

	function openDialog () {
		const dialog = dialogRef.current
		if (!dialog || dialog.open) return
		dialog.showModal()
		titleRef.current?.focus()
	}

	function closeDialog () {
		dialogRef.current?.close()
	}

	function handleAllow () {
		rememberExternalContentConsent()
		setAllowed(true)
		closeDialog()
	}

	function handleDialogClick (event: MouseEvent<HTMLDialogElement>) {
		if (event.target === event.currentTarget) closeDialog()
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
				aria-describedby={descriptionId}
				onClick={handleDialogClick}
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
					<div className="rcb-consent-actions">
						<button
							type="button"
							className="rcb-button-quiet"
							onClick={closeDialog}
						>
							Nein
						</button>
						<button
							type="button"
							className="rcb-button"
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
