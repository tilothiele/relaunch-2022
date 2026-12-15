import nodemailer from 'nodemailer'

function readEnv (name: string): string {
	const value = (process.env[name] || '').trim()
	const quoted = (
		(value.startsWith('\'') && value.endsWith('\''))
		|| (value.startsWith('"') && value.endsWith('"'))
	)
	return quoted ? value.slice(1, -1).trim() : value
}

type MailConfig = {
	host: string
	port: number
	secure: boolean
	user?: string
	pass?: string
	from: string
	to: string[]
}

function readMailConfig (): MailConfig | null {
	const host = readEnv('SMTP_' + 'HOST')
	const to = readEnv('MAIL_' + 'TO')
	if (!host || !to) return null

	const portText = readEnv('SMTP_' + 'PORT')
	const parsedPort = Number.parseInt(portText, 10)
	const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 587

	const secureFlag = readEnv('SMTP_' + 'SECURE').toLowerCase()
	const secure = secureFlag
		? secureFlag === 'true' || secureFlag === '1'
		: port === 465

	const user = readEnv('SMTP_' + 'USER')
	const pass = readEnv('SMTP_' + 'PASS')
	const from = readEnv('MAIL_' + 'FROM') || user || to.split(',')[0].trim()

	return {
		host,
		port,
		secure,
		user: user || undefined,
		pass: pass || undefined,
		from,
		to: to.split(',').map((entry) => entry.trim()).filter(Boolean),
	}
}

type Transporter = ReturnType<typeof nodemailer.createTransport>

let cachedKey = ''
let cachedTransporter: Transporter | null = null

function getTransporter (config: MailConfig): Transporter {
	const key = `${config.host}:${config.port}:${config.secure}:${config.user}`
	if (key !== cachedKey || !cachedTransporter) {
		cachedKey = key
		cachedTransporter = nodemailer.createTransport({
			host: config.host,
			port: config.port,
			secure: config.secure,
			auth: config.user
				? { user: config.user, pass: config.pass }
				: undefined,
		})
	}
	return cachedTransporter
}

export type ContactMailInput = {
	name: string
	email: string
	message: string
}

export type ContactMailResult = 'sent' | 'not-configured'

export async function sendContactMail (
	input: ContactMailInput,
): Promise<ContactMailResult> {
	const config = readMailConfig()
	if (!config) return 'not-configured'

	const subject = `Neue Kontaktanfrage: ${input.name}`.slice(0, 200)
	const text = [
		'Neue Nachricht über das Kontaktformular der Website.',
		'',
		`Name: ${input.name}`,
		`E-Mail: ${input.email}`,
		'',
		'Nachricht:',
		input.message,
		'',
	].join('\n')

	await getTransporter(config).sendMail({
		from: config.from,
		to: config.to,
		// Reply-To setzt die Adresse der anfragenden Person,
		// damit der Verein direkt antworten kann.
		replyTo: input.email,
		subject,
		text,
	})
	return 'sent'
}
