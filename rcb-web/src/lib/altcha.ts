import {
	CappedMap,
	create,
	deriveHmacKeySecret,
	randomInt,
} from 'altcha-lib/frameworks/nextjs'
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2'

const HMAC_SECRET =
	process.env.ALTCHA_HMAC_SECRET || 'dev-only-change-me-rcb-altcha'

const hmacKeySignatureSecret = await deriveHmacKeySecret(HMAC_SECRET)

const store = new CappedMap<string, boolean>({
	maxSize: 1_000,
})

export const altcha = create({
	hmacSignatureSecret: HMAC_SECRET,
	hmacKeySignatureSecret,
	createChallengeParameters: () => ({
		algorithm: 'PBKDF2/SHA-256',
		cost: 5_000,
		counter: randomInt(5_000, 10_000),
		expiresAt: new Date(Date.now() + 600_000),
	}),
	deriveKey,
	store,
})

export async function verifyAltchaPayload (payload: unknown) {
	return altcha.verify(
		payload as string,
		deriveKey,
		HMAC_SECRET,
		hmacKeySignatureSecret,
		store,
	)
}
