import { createContext, useContext, useEffect } from 'react'

export type Story = {
  index: number
  count: number
  go: (i: number) => void
  next: () => void
  /** Marks the current chapter as finished, which reveals the Continue button. */
  complete: () => void
}

export const StoryContext = createContext<Story>({
  index: 0,
  count: 1,
  go: () => {},
  next: () => {},
  complete: () => {},
})

export const useStory = () => useContext(StoryContext)

/** Unlocks Continue for this chapter once `done` becomes true. */
export function useChapterDone(done: boolean) {
  const { complete } = useStory()
  useEffect(() => {
    if (done) complete()
    // `complete` is bound to this chapter's index; only `done` should re-run it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])
}
