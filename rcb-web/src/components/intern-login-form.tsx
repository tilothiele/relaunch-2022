'use client'

import {
	useActionState,
	useEffect,
	useRef,
	useState,
	type CSSProperties,
	type ReactNode,
} from 'react'
import 'altcha'
import 'altcha/i18n/de'
import 'altcha/types/react'
import { loginIntern, type InternLoginState } from '@/lib/intern-actions'

const initialState: InternLoginState = {}

type AltchaWidgetElement = HTMLElement & {
	reset: (newState?: string, err?: string | null) => void
}

type InternLoginFormProps = {
	next: string
	idPrefix: string
	actions?: ReactNode
}

export function InternLoginForm ({
	next,
	idPrefix,
	actions,
}: InternLoginFormProps) {
	const [state, action, pending] = useActionState(loginIntern, initialState)
	const [ready, setReady] = useState(false)
	const [verified, setVerified] = useState(false)
	const widgetRef = useRef<AltchaWidgetElement>(null)
	const wasPending = useRef(false)
	const inputId = `${idPrefix}-password`
	const errorId = `${idPrefix}-error`
	const canSubmit = verified && !pending

	useEffect(() => {
		setReady(true)
	}, [])

	useEffect(() => {
		const widget = widgetRef.current
		if (!widget) return

		function handleState (event: Event) {
			const detail = (event as CustomEvent<{ state?: string }>).detail
			setVerified(detail?.state === 'verified')
		}

		widget.addEventListener('statechange', handleState)
		return () => widget.removeEventListener('statechange', handleState)
	}, [ready])

	useEffect(() => {
		if (wasPending.current && !pending) {
			setVerified(false)
			widgetRef.current?.reset()
		}
		wasPending.current = pending
	}, [pending])

	const submitButton = (
		<button type="submit" className="rcb-button" disabled={!canSubmit}>
			{pending ? 'Prüfen…' : 'Einloggen'}
		</button>
	)

	return (
		<form action={action} className="grid gap-3">
			<input type="hidden" name="next" value={next} />
			<label
				htmlFor={inputId}
				className="grid gap-1 font-semibold text-[var(--tmi-loyal-blue)]"
			>
				Kennwort
				<input
					id={inputId}
					type="password"
					name="password"
					required
					autoComplete="current-password"
					autoCapitalize="off"
					spellCheck={false}
					disabled={pending}
					aria-invalid={state.error ? true : undefined}
					aria-describedby={state.error ? errorId : undefined}
					className="rounded border border-black/15 px-3 py-2 font-normal text-[var(--rcb-text)]"
				/>
			</label>
			{ready ? (
				<altcha-widget
					ref={widgetRef}
					challenge="/api/altcha/challenge"
					language="de"
					name="altcha"
					auto="off"
					style={{ '--altcha-max-width': '100%' } as CSSProperties}
				/>
			) : (
				<p className="m-0 text-sm opacity-70">Bot-Prüfung wird geladen…</p>
			)}
			{state.error ? (
				<p id={errorId} role="alert" className="m-0 text-[var(--tmi-maroon)]">
					{state.error}
				</p>
			) : null}
			{actions ? (
				<div className="rcb-login-actions">
					{submitButton}
					{actions}
				</div>
			) : (
				submitButton
			)}
		</form>
	)
}
