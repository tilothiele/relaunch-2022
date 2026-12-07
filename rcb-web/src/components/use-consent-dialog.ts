'use client'

import {
	useLayoutEffect,
	useRef,
	useState,
	type MouseEvent,
} from 'react'

export function useConsentDialog () {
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

	function openDialog () {
		setIsOpen(true)
	}

	function closeDialog () {
		setIsOpen(false)
	}

	function handleDialogClick (event: MouseEvent<HTMLDialogElement>) {
		if (event.target === event.currentTarget) setIsOpen(false)
	}

	function handleDialogClose () {
		setIsOpen(false)
	}

	return {
		dialogRef,
		titleRef,
		openDialog,
		closeDialog,
		handleDialogClick,
		handleDialogClose,
	}
}
