import { Analytics } from '@vercel/analytics/react'
import Game from './pages/Game'

export default function App() {
  return (
    <>
      <Game />
      <Analytics />
    </>
  )
}
