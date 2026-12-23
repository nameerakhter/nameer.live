import FloorSection from './floor-section'

type HeroProps = {
  word: string
  onWord: (word: string) => void
}

export default function Hero({ word, onWord }: HeroProps) {
  return (
    <FloorSection
      id="top"
      floor="bg-floor-sun text-ink"
      className="flex h-[calc(100svh-72px)] min-h-[560px] flex-col gap-6 pt-0 pb-8 md:gap-9 md:pb-9"
    >
      <h1 data-crowd="hero" className="relative flex-1">
        <span className="crowd-text">Nameer</span>
      </h1>
      <div className="flex justify-between gap-5 max-md:flex-col md:items-end">
        <p data-solid className="text-hero font-semibold">
          I build software
          <br />
          that crowds of people use.
        </p>
        <form
          data-solid
          className="grid gap-1 font-semibold crowd-off:hidden"
          onSubmit={(e) => {
            e.preventDefault()
            if (document.activeElement instanceof HTMLElement) {
              document.activeElement.blur()
            }
          }}
        >
          <label htmlFor="word">Type your name</label>
          <input
            id="word"
            type="text"
            value={word}
            maxLength={10}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint="done"
            placeholder="They will spell it"
            className="w-full border-b-4 border-ink bg-transparent pt-1 text-2xl font-bold outline-none placeholder:text-ink/65 focus-visible:bg-paint/45 md:w-72"
            onChange={(e) => onWord(e.target.value)}
          />
        </form>
      </div>
    </FloorSection>
  )
}
