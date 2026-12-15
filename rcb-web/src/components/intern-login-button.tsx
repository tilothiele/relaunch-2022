'use client'

import {
	useLayoutEffect,
	useRef,
	useState,
	type MouseEvent,
} from 'react'
import { usePathname } from 'next/navigation'
import { InternLoginForm } from '@/components/intern-login-form'
import { logoutIntern } from '@/lib/intern-actions'

type InternLoginButtonProps = {
	loggedIn: boolean
}

export function InternLoginFallback () {
	return (
		<span
			aria-hidden="true"
			className="inline-flex h-11 w-11 rounded border border-[var(--tmi-loyal-blue)]/40"
		/>
	)
}

function LoginIcon ({ filled }: { filled: boolean }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			width="22"
			height="22"
			aria-hidden="true"
			fill={filled ? 'currentColor' : 'none'}
			stroke="currentColor"
			strokeWidth="1.8"
		>
			<circle cx="12" cy="8" r="3.2" />
			<path d="M5.5 19.2c1.4-3 3.7-4.4 6.5-4.4s5.1 1.4 6.5 4.4" />
		</svg>
	)
}

export function InternLoginButton ({ loggedIn }: InternLoginButtonProps) {
	const pathname = usePathname() || '/'
	const dialogRef = useRef<HTMLDialogElement>(null)
	const titleRef = useRef<HTMLHeadingElement>(null)
	const [isOpen, setIsOpen] = useState(false)
	const wasOpen = useRef(false)

	useLayoutEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return

		if (isOpen) {
			if (!dialog.open) dialog.showModal()
			if (!wasOpen.current) titleRef.current?.focus()
		} else if (dialog.open) {
			dialog.close()
		}

		wasOpen.current = isOpen
	})

	function handleDialogClick (event: MouseEvent<HTMLDialogElement>) {
		if (event.target === event.currentTarget) setIsOpen(false)
	}

	const label = loggedIn ? 'Intern abmelden' : 'Intern anmelden'

	return (
		<>
			<button
				type="button"
				className="inline-flex h-11 w-11 items-center justify-center rounded border border-[var(--tmi-loyal-blue)] text-[var(--tmi-loyal-blue)] hover:bg-white"
				aria-label={label}
				aria-haspopup="dialog"
				aria-expanded={isOpen}
				onClick={() => setIsOpen(true)}
			>
				<LoginIcon filled={loggedIn} />
			</button>
			<dialog
				ref={dialogRef}
				className="rcb-login-dialog"
				aria-labelledby="intern-login-title"
				onClick={handleDialogClick}
				onClose={() => setIsOpen(false)}
			>
				<div className="rcb-login-dialog-body">
					<h2
						id="intern-login-title"
						ref={titleRef}
						tabIndex={-1}
					>
						{loggedIn ? 'Intern' : 'Intern anmelden'}
					</h2>
					{loggedIn ? (
						<>
							<p>Du bist angemeldet und kannst interne Seiten sehen.</p>
							<div className="rcb-login-actions">
								<form action={logoutIntern}>
									<input type="hidden" name="next" value={pathname} />
									<button type="submit" className="rcb-button">
										Abmelden
									</button>
								</form>
								<button
									type="button"
									className="rcb-button-quiet"
									onClick={() => setIsOpen(false)}
								>
									Schließen
								</button>
							</div>
						</>
					) : (
						<>
							<p>Nur das interne Kennwort, kein Benutzername.</p>
							<InternLoginForm
								next={pathname}
								idPrefix="intern-dialog"
								actions={(
									<button
										type="button"
										className="rcb-button-quiet"
										onClick={() => setIsOpen(false)}
									>
										Schließen
									</button>
								)}
							/>
						</>
					)}
				</div>
			</dialog>
		</>
	)
}
