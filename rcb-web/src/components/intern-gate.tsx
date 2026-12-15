import { InternLoginForm } from '@/components/intern-login-form'

type InternGateProps = {
	next: string
}

export function InternGate ({ next }: InternGateProps) {
	return (
		<section className="rcb-gate">
			<div className="rcb-container">
				<h1>Nur für Mitglieder</h1>
				<p>
					Diese Seite ist nur intern sichtbar. Gib das Kennwort ein.
					Wenn es stimmt, gelangst du auf die Seite.
				</p>
				<InternLoginForm next={next} idPrefix="intern-gate" />
			</div>
		</section>
	)
}
