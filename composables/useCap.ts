import type { CapProgressEvent } from '@cap.js/widget'

type Solver = (onProgress?: (progress: number) => void) => Promise<{ token: string }>

let solver: Solver | null = null

export async function solveCap(onProgress?: (progress: number) => void) {
  if (!solver) {
    const { default: Cap } = await import('@cap.js/widget')
    const cap = new Cap({ apiEndpoint: '/api/cap/' })
    solver = (cb) => {
      if (!cb) {
        return cap.solve()
      }
      const listener = (event: CapProgressEvent) => cb(event.detail.progress)
      cap.addEventListener('progress', listener)
      return cap.solve().finally(() => cap.widget.removeEventListener('progress', listener))
    }
  }

  return (await solver(onProgress)).token
}
