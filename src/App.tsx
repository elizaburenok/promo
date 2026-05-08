import { Route, Routes } from 'react-router-dom'
import { LeasingPromoPage } from '../components/LeasingPromoPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LeasingPromoPage />} />
    </Routes>
  )
}

export default App
