import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import AdminLayout from './components/Layout/AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import CategoriesPage from './pages/CategoriesPage';
import ProducersPage from './pages/ProducersPage';
import ProfilesPage from './pages/ProfilesPage';
import InquiriesPage from './pages/InquiriesPage';
import CertificationsPage from './pages/CertificationsPage';
import EventsPage from './pages/EventsPage';
import DocumentsPage from './pages/DocumentsPage';
import NewsPage from './pages/NewsPage';
import PartnershipsPage from './pages/PartnershipsPage';
import TeamPage from './pages/TeamPage';
import PeruBuyersPage from './pages/PeruBuyersPage';
import SetupPage from './pages/SetupPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<AdminLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="producers" element={<ProducersPage />} />
              <Route path="profiles" element={<ProfilesPage />} />
              <Route path="team" element={<TeamPage />} />
              <Route path="inquiries" element={<InquiriesPage />} />
              <Route path="certifications" element={<CertificationsPage />} />
              <Route path="events" element={<EventsPage />} />
              <Route path="documents" element={<DocumentsPage />} />
              <Route path="news" element={<NewsPage />} />
              <Route path="partnerships" element={<PartnershipsPage />} />
              <Route path="peru-buyers" element={<PeruBuyersPage />} />
              <Route path="setup" element={<SetupPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
