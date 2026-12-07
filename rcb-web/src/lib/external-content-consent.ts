const CONSENT_COOKIE = 'rcb-external-content'
const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 30

export const EXTERNAL_CONTENT_CHANGE_EVENT = 'rcb-external-content-change'

function secureSuffix () {
	if (typeof window === 'undefined') return ''
	return window.location.protocol === 'https:' ? '; Secure' : ''
}

function publishConsentChange () {
	window.dispatchEvent(new Event(EXTERNAL_CONTENT_CHANGE_EVENT))
}

export function hasExternalContentConsent () {
	if (typeof document === 'undefined') return false
	return document.cookie.split(';').some((entry) => {
		return entry.trim() === `${CONSENT_COOKIE}=yes`
	})
}

export function rememberExternalContentConsent () {
	document.cookie = [
		`${CONSENT_COOKIE}=yes`,
		`Max-Age=${CONSENT_MAX_AGE_SECONDS}`,
		'Path=/',
		'SameSite=Lax',
	].join('; ') + secureSuffix()
	publishConsentChange()
}

export function forgetExternalContentConsent () {
	document.cookie = [
		`${CONSENT_COOKIE}=`,
		'Max-Age=0',
		'Path=/',
		'SameSite=Lax',
	].join('; ') + secureSuffix()
	publishConsentChange()
}
