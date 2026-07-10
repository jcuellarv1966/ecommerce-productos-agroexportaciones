import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProducersPage from './pages/ProducersPage';
import ProducerDetailPage from './pages/ProducerDetailPage';
import NewsPage from './pages/NewsPage';
import NewsDetailPage from './pages/NewsDetailPage';
import QuotesPage from './pages/QuotesPage';
import AlianzaDetailPage from './pages/AlianzaDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import EventDetailPage from './pages/EventDetailPage';
import TeamMemberDetailPage from './pages/TeamMemberDetailPage';
import DocumentDetailPage from './pages/DocumentDetailPage';
import ProfilePage from './pages/ProfilePage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import BuyerRegistrationPage from './pages/BuyerRegistrationPage';
import InternationalBuyersPage from './pages/InternationalBuyersPage';
import InternationalBuyerDetailPage from './pages/InternationalBuyerDetailPage';
import NationalBuyersPage from './pages/NationalBuyersPage';
import NationalBuyerDetailPage from './pages/NationalBuyerDetailPage';
import ExportSummaryPage from './pages/ExportSummaryPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentPage from './pages/PaymentPage';
import MyOrdersPage from './pages/MyOrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import ProducerOrdersPage from './pages/ProducerOrdersPage';

function App() {
  return (
    <Router>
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
          <Route path="team/:slug" element={<TeamMemberDetailPage />} />
          <Route path="documents/:id" element={<DocumentDetailPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="oportunidades" element={<OpportunitiesPage />} />
          <Route path="registro-comprador" element={<BuyerRegistrationPage />} />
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
    </Router>
  );
}

export default App;
