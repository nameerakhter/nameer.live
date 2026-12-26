import { MAIL } from './mail-data'
import { MailPiece } from './mail-piece'
import { table, twine } from './table-marks'

type MailTableProps = {
  away: string | undefined
  onTouch: () => void
}

const TWINE = twine()
const BOARDS = `url("${table()}")`

export function MailTable({ away, onTouch }: MailTableProps) {
  return (
    <div className="mail-table relative" style={{ backgroundImage: BOARDS }}>
      <ul className="mail-area relative mx-auto">
        {MAIL.map((mail) => (
          <MailPiece
            key={mail.id}
            mail={mail}
            away={away === mail.id}
            onTouch={onTouch}
          />
        ))}
        <li className="mail-corner">
          <div className="mail-slip bg-paper-cream text-ink">
            <p className="font-display text-xl">E-Office</p>
            <p className="mt-1 text-[15px]/snug">
              At Prodios Labs I also built dashboards and APIs for more than 4
              government departments. Their reporting got 20 to 30% more
              efficient.
            </p>
          </div>
          <img src={TWINE} alt="" className="mail-twine" />
        </li>
      </ul>
    </div>
  )
}
