type LiveWarningProps = {
  text: string
  poster: string
  onContinue: () => void
}

export function LiveWarning({ text, poster, onContinue }: LiveWarningProps) {
  return (
    <div className="viewer-body grid place-items-center overflow-hidden p-4">
      <img
        src={poster}
        alt=""
        className="absolute inset-0 size-full object-cover object-top opacity-25"
      />
      <div className="viewer-status relative">
        <p>{text}</p>
        <button
          type="button"
          className="plate-button mt-3"
          onClick={onContinue}
        >
          Show the live site
        </button>
      </div>
    </div>
  )
}
