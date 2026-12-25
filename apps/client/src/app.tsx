import { RouterProvider, createRouter } from '@tanstack/react-router'
import { Analytics } from '@vercel/analytics/react'

import { describePage, pageAt } from './pages'
import { routeTree } from './routeTree.gen'

const router = createRouter({ routeTree })

router.subscribe('onResolved', ({ toLocation }) =>
  describePage(pageAt(toLocation.pathname)),
)

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Analytics />
    </>
  )
}
