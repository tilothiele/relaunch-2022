'use client'

import {
	type ChangeEvent,
	FormEvent,
	useEffect,
	useRef,
	useState,
	useSyncExternalStore,
	type CSSProperties,
} from 'react'
import 'altcha'
import 'altcha/i18n/de'
import 'altcha/types/react'

type Status = 'idle' | 'submitting' | 'sent' | 'error'

type FieldValidity = {
	name: boolean
	email: boolean
	message: boolean
}

const NO_VALID_FIELDS: FieldValidity = {
	name: false,
	email: false,
	message: false,
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Das Altcha-Widget ist ein Custom Element und existiert nur im Browser.
// Während des SSR/Hydration bleibt es ausgeblendet (getServerSnapshot: false).
const subscribeNever = () => () => {}
const isClientSnapshot = () => true
const isServerSnapshot = () => false

export function ContactForm () {
	const [status, setStatus] = useState<Status>('idle')
	const [error, setError] = useState<string | null>(null)
	const ready = useSyncExternalStore(
		subscribeNever,
		isClientSnapshot,
		isServerSnapshot,
	)
	const [fieldsValid, setFieldsValid] = useState<FieldValidity>(NO_VALID_FIELDS)
	const [altchaVerified, setAltchaVerified] = useState(false)
	const widgetRef = useRef<HTMLElement | null>(null)

	// Das Altcha-Widget feuert beim Zustandswechsel ein `statechange`-Event
	// aufs Host-Element – auch bei form.reset() nach erfolgreichem Versand.
	useEffect(() => {
		const widget = widgetRef.current
		if (!widget) return

		function handleStateChange (event: Event) {
			const detail = (event as CustomEvent<{ state?: string }>).detail
			setAltchaVerified(detail?.state === 'verified')
		}

		widget.addEventListener('statechange', handleStateChange)
		return () => widget.removeEventListener('statechange', handleStateChange)
	}, [ready])

	function handleFieldChange (
		event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
	) {
		const form = event.currentTarget.form
		if (!form) return
		const data = new FormData(form)
		setFieldsValid({
			name: String(data.get('name') || '').trim().length > 0,
			email: EMAIL_PATTERN.test(String(data.get('email') || '').trim()),
			message: String(data.get('message') || '').trim().length > 0,
		})
	}

	const canSubmit =
		fieldsValid.name &&
		fieldsValid.email &&
		fieldsValid.message &&
		altchaVerified

	async function handleSubmit (event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		setError(null)
		setStatus('submitting')

		const form = event.currentTarget
		const data = new FormData(form)
		const payload = {
			name: String(data.get('name') || ''),
			email: String(data.get('email') || ''),
			message: String(data.get('message') || ''),
			altcha: String(data.get('altcha') || ''),
		}

		if (!payload.altcha) {
			setStatus('error')
			setError('Bitte die Bot-Prüfung abschließen.')
			return
		}

		try {
			const response = await fetch('/api/contact', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			})
			const result = (await response.json().catch(() => ({}))) as {
				error?: string
			}

			if (!response.ok) {
				setStatus('error')
				setError(result.error || 'Senden fehlgeschlagen.')
				return
			}

			form.reset()
			setFieldsValid(NO_VALID_FIELDS)
			setStatus('sent')
		} catch {
			setStatus('error')
			setError('Netzwerkfehler. Bitte später erneut versuchen.')
		}
	}

	return (
		<form
			onSubmit={handleSubmit}
			className="grid gap-3 rounded-md bg-white/70 p-4 shadow-sm"
		>
			<label className="grid gap-1">
				Name
				<input
					required
					name="name"
					className="rounded border border-black/15 px-3 py-2"
					autoComplete="name"
					onChange={handleFieldChange}
					disabled={status === 'submitting'}
				/>
			</label>
			<label className="grid gap-1">
				E-Mail
				<input
					required
					type="email"
					name="email"
					className="rounded border border-black/15 px-3 py-2"
					autoComplete="email"
					onChange={handleFieldChange}
					disabled={status === 'submitting'}
				/>
			</label>
			<label className="grid gap-1">
				Nachricht
				<textarea
					required
					name="message"
					rows={5}
					className="rounded border border-black/15 px-3 py-2"
					onChange={handleFieldChange}
					disabled={status === 'submitting'}
				/>
			</label>

			{ready ? (
				<altcha-widget
					ref={widgetRef}
					challenge="/api/altcha/challenge"
					language="de"
					name="altcha"
					style={{ '--altcha-max-width': '100%' } as CSSProperties}
				/>
			) : (
				<p className="m-0 text-sm opacity-70">Bot-Prüfung wird geladen…</p>
			)}

			<button
				type="submit"
				className="rcb-button w-fit"
				disabled={status === 'submitting' || !canSubmit}
			>
				{status === 'submitting' ? 'Wird gesendet…' : 'Nachricht senden'}
			</button>

			{status === 'sent' ? (
				<p className="m-0 text-sm text-[var(--rcb-green)]">
					Danke! Deine Nachricht wurde entgegengenommen.
				</p>
			) : null}
			{error ? <p className="m-0 text-sm text-[var(--tmi-maroon)]">{error}</p> : null}
		</form>
	)
}
