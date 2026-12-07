'use client'

import { useId } from 'react'
import {
	forgetExternalContentConsent,
	rememberExternalContentConsent,
} from '@/lib/external-content-consent'
import { useConsentDialog } from '@/components/use-consent-dialog'

export function PrivacySettings () {
	const titleId = useId()
	const descriptionId = useId()
	const {
		dialogRef,
		titleRef,
		openDialog,
		closeDialog,
		handleDialogClick,
		handleDialogClose,
	} = useConsentDialog()

	function handleAllow () {
		rememberExternalContentConsent()
		closeDialog()
	}

	function handleDeny () {
		forgetExternalContentConsent()
		closeDialog()
	}

	return (
		<>
			<button
				type="button"
				className="rcb-footer-action"
				onClick={openDialog}
				aria-haspopup="dialog"
			>
				Datenschutzeinstellungen
			</button>
			<dialog
				ref={dialogRef}
				className="rcb-consent-dialog"
				aria-labelledby={titleId}
				aria-describedby={descriptionId}
				onClick={handleDialogClick}
				onClose={handleDialogClose}
			>
				<div className="rcb-consent-dialog-body">
					<h2 id={titleId} ref={titleRef} tabIndex={-1}>
						Datenschutzeinstellungen
					</h2>
					<p id={descriptionId}>
						Externe Inhalte (z.B. Lageplan) dürfen abgerufen
						werden (ansonsten wird z.B. ein Ersatzbild gezeigt)
					</p>
					<div className="rcb-consent-actions">
						<button
							type="button"
							className="rcb-consent-choice"
							onClick={handleDeny}
						>
							Nein
						</button>
						<button
							type="button"
							className="rcb-consent-choice"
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
