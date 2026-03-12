import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import DiseaseDetection from './pages/DiseaseDetection'
import DiseaseRisk from './pages/DiseaseRisk'
import PestRisk from './pages/PestRisk'
import Fertilizer from './pages/Fertilizer'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="disease-detection" element={<DiseaseDetection />} />
        <Route path="disease-risk" element={<DiseaseRisk />} />
        <Route path="pest-risk" element={<PestRisk />} />
        <Route path="fertilizer" element={<Fertilizer />} />
      </Route>
    </Routes>
  )
}

export default App
