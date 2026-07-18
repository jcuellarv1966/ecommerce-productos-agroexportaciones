import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import NotFoundPage from './pages/NotFoundPage';

const HomePage = lazy(() => import('./pages/HomePage'));
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const ProducersPage = lazy(() => import('./pages/ProducersPage'));
const ProducerDetailPage = lazy(() => import('./pages/ProducerDetailPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const NewsDetailPage = lazy(() => import('./pages/NewsDetailPage'));
const QuotesPage = lazy(() => import('./pages/QuotesPage'));
const AlianzaDetailPage = lazy(() => import('./pages/AlianzaDetailPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const CertificationsPage = lazy(() => import('./pages/CertificationsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const EventDetailPage = lazy(() => import('./pages/EventDetailPage'));
const TeamMemberDetailPage = lazy(() => import('./pages/TeamMemberDetailPage'));
const DocumentDetailPage = lazy(() => import('./pages/DocumentDetailPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const OpportunitiesPage = lazy(() => import('./pages/OpportunitiesPage'));
const BuyerRegistrationPage = lazy(() => import('./pages/BuyerRegistrationPage'));
const ProducerRegistrationPage = lazy(() => import('./pages/ProducerRegistrationPage'));
const InternationalBuyersPage = lazy(() => import('./pages/InternationalBuyersPage'));
const InternationalBuyerDetailPage = lazy(() => import('./pages/InternationalBuyerDetailPage'));
const NationalBuyersPage = lazy(() => import('./pages/NationalBuyersPage'));
const NationalBuyerDetailPage = lazy(() => import('./pages/NationalBuyerDetailPage'));
const ExportSummaryPage = lazy(() => import('./pages/ExportSummaryPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const PaymentPage = lazy(() => import('./pages/PaymentPage'));
const MyOrdersPage = lazy(() => import('./pages/MyOrdersPage'));
const OrderDetailPage = lazy(() => import('./pages/OrderDetailPage'));
const ProducerOrdersPage = lazy(() => import('./pages/ProducerOrdersPage'));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent" />
        <p className="mt-3 text-sm text-ink-muted">Cargando...</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<HomePage />} />
            <Route path="catalog" element={<CatalogPage />} />
            <Route path="product/:slug" element={<ProductDetailPage />} />
            <Route path="producers" element={<ProducersPage />} />
            <Route path="producers/:id" element={<ProducerDetailPage />} />
            <Route path="news" element={<NewsPage />} />
            <Route path="news/:slug" element={<NewsDetailPage />} />
            <Route path="quotes" element={<QuotesPage />} />
            <Route path="alianzas/:slug" element={<AlianzaDetailPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="certificaciones" element={<CertificationsPage />} />
            <Route path="team/:slug" element={<TeamMemberDetailPage />} />
            <Route path="documents/:id" element={<DocumentDetailPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="oportunidades" element={<OpportunitiesPage />} />
            <Route path="registro-comprador" element={<BuyerRegistrationPage />} />
            <Route path="registro-productor" element={<ProducerRegistrationPage />} />
            <Route path="events/:slug" element={<EventDetailPage />} />
            <Route path="compradores-nacionales" element={<NationalBuyersPage />} />
            <Route path="compradores-nacionales/:id" element={<NationalBuyerDetailPage />} />
            <Route path="compradores-internacionales" element={<InternationalBuyersPage />} />
            <Route path="compradores-internacionales/:id" element={<InternationalBuyerDetailPage />} />
            <Route path="resumen-exportador" element={<ExportSummaryPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="payment/:orderId" element={<PaymentPage />} />
            <Route path="my-orders" element={<MyOrdersPage />} />
            <Route path="orders/:orderId" element={<OrderDetailPage />} />
            <Route path="producer/orders" element={<ProducerOrdersPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
