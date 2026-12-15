'use client'

import { useActionState, type ReactNode } from 'react'
import { loginIntern, type InternLoginState } from '@/lib/intern-actions'

const initialState: InternLoginState = {}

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
	const inputId = `${idPrefix}-password`
	const errorId = `${idPrefix}-error`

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
			{state.error ? (
				<p id={errorId} role="alert" className="m-0 text-[var(--tmi-maroon)]">
					{state.error}
				</p>
			) : null}
			{actions ? (
				<div className="rcb-login-actions">
					<button type="submit" className="rcb-button" disabled={pending}>
						{pending ? 'Prüfen…' : 'Einloggen'}
					</button>
					{actions}
				</div>
			) : (
				<button type="submit" className="rcb-button" disabled={pending}>
					{pending ? 'Prüfen…' : 'Einloggen'}
				</button>
			)}
		</form>
	)
}
