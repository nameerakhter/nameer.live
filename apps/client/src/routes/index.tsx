import { createFileRoute } from '@tanstack/react-router'

import { DeskPage } from './-components/desk-page'
import { parseSpot } from './-components/sheets'

export const Route = createFileRoute('/')({
  validateSearch: parseSpot,
  component: PortfolioPage,
})

function PortfolioPage() {
  return <DeskPage spot={Route.useSearch()} />
}
