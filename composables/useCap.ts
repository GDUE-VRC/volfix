import type { CapProgressEvent, Cap as CapWidget } from '@cap.js/widget'

let cap: CapWidget | null = null

export async function solveCap(onProgress?: (progress: number) => void) {
  if (!cap) {
    const { default: Cap } = await import('@cap.js/widget')
    cap = new Cap({ apiEndpoint: '/api/cap/' })
  }

  const listener = (event: CapProgressEvent) => onProgress?.(event.detail.progress)
  cap!.addEventListener('progress', listener)
  const solved = await cap!.solve().finally(() => cap!.widget.removeEventListener('progress', listener))
  return solved.token
}
