import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AppShell } from "@/components/app-shell"
import { DashboardPage } from "@/pages/dashboard"
import { PortfoliosPage } from "@/pages/portfolios"
import { PortfolioDetailPage } from "./pages/portfolio-detail"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/rm/RM2003/dashboard" replace />} />

        <Route path="/rm/:rmId" element={<AppShell />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="portfolios" element={<PortfoliosPage />} />
          <Route path="portfolio/:portfolioId" element={<PortfolioDetailPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}