import { createContext, useContext } from 'react'

export type Story = {
  index: number
  count: number
  go: (i: number) => void
  next: () => void
}

export const StoryContext = createContext<Story>({ index: 0, count: 1, go: () => {}, next: () => {} })

export const useStory = () => useContext(StoryContext)
