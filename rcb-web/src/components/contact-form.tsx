'use client'

import {
	FormEvent,
	useEffect,
	useState,
	type CSSProperties,
} from 'react'
import 'altcha'
import 'altcha/i18n/de'
import 'altcha/types/react'

type Status = 'idle' | 'submitting' | 'sent' | 'error'

export function ContactForm () {
	const [status, setStatus] = useState<Status>('idle')
	const [error, setError] = useState<string | null>(null)
	const [ready, setReady] = useState(false)

	useEffect(() => {
		setReady(true)
	}, [])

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
			<label className="grid gap-1 text-sm">
				Name
				<input
					required
					name="name"
					className="rounded border border-black/15 px-3 py-2"
					autoComplete="name"
					disabled={status === 'submitting'}
				/>
			</label>
			<label className="grid gap-1 text-sm">
				E-Mail
				<input
					required
					type="email"
					name="email"
					className="rounded border border-black/15 px-3 py-2"
					autoComplete="email"
					disabled={status === 'submitting'}
				/>
			</label>
			<label className="grid gap-1 text-sm">
				Nachricht
				<textarea
					required
					name="message"
					rows={5}
					className="rounded border border-black/15 px-3 py-2"
					disabled={status === 'submitting'}
				/>
			</label>

			{ready ? (
				<altcha-widget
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
				disabled={status === 'submitting'}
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
