import { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Search, MapPin, Package, Target, DollarSign, Building2, UserCircle } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import { useAuth } from '../context/AuthContext';
import { opportunitiesService } from '../backend/opportunitiesService';
import { formatNumber } from '../utils/format';

export default function OpportunitiesPage() {
  const { user, loading: authLoading } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (user) {
      fetchOpportunities();
    }
  }, [user]);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      const data = await opportunitiesService.getOpportunities();
      setOpportunities(data || []);
    } catch (err) {
      setError('Error al cargar las oportunidades comerciales.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[50vh] flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Protección de ruta: Solo usuarios logueados
  if (!user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-warning/10 text-warning p-4 rounded-full mb-4">
          <UserCircle className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold text-ink mb-2">Acceso Restringido</h2>
        <p className="text-ink-muted max-w-md mb-6">
          La bolsa de oportunidades comerciales es exclusiva para usuarios registrados en la plataforma.
        </p>
        <Link 
          to="/login"
          className="bg-primary hover:bg-primary-dark text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          Iniciar Sesión
        </Link>
      </div>
    );
  }

  const filtered = opportunities.filter(op => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const productMatch = op.product_category?.toLowerCase().includes(term);
    const countryMatch = op.profiles?.country?.toLowerCase().includes(term);
    const nameMatch = op.profiles?.full_name?.toLowerCase().includes(term);
    return productMatch || countryMatch || nameMatch;
  });

  return (
    <div className="animate-fade-in pb-20 max-w-7xl mx-auto px-4 sm:px-6">
      <SectionHeader 
        title="Oportunidades Comerciales" 
        subtitle="Descubre requerimientos de compra y contacta con compradores internacionales."
      />

      <div className="mb-8">
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-ink-muted" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors sm:text-sm"
            placeholder="Buscar por producto, país o empresa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : error ? (
        <div className="bg-danger/10 text-danger p-4 rounded-lg">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-gray-100 text-center shadow-sm">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-ink">No se encontraron oportunidades</h3>
          <p className="text-ink-muted mt-1">Intenta con otros términos de búsqueda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((op) => (
            <div key={op.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
              <div className="p-6 border-b border-gray-50 flex-grow">
                <div className="flex justify-between items-start mb-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
                    {op.product_category?.replace(/_/g, ' ')}
                  </span>
                  {op.profiles?.buying_potential > 70 && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-warning/10 text-warning">
                      Alto Potencial
                    </span>
                  )}
                </div>
                
                <h3 className="text-lg font-bold text-ink mb-2">Requerimiento de {op.product_category?.replace(/_/g, ' ')}</h3>
                
                <div className="space-y-3 mt-4">
                  <div className="flex items-center text-sm text-ink-muted">
                    <Target className="w-4 h-4 mr-2 text-primary" />
                    <span>Volumen estimado: <strong className="text-ink">{op.estimated_quantity}</strong></span>
                  </div>
                  <div className="flex items-center text-sm text-ink-muted">
                    <DollarSign className="w-4 h-4 mr-2 text-success" />
                    <span>Presupuesto: <strong className="text-ink">{op.budget_range}</strong></span>
                  </div>
                  {op.notes && (
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg mt-3 border border-gray-100">
                      "{op.notes}"
                    </p>
                  )}
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-primary font-bold shadow-sm">
                    {op.profiles?.full_name?.charAt(0) || 'C'}
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-ink">{op.profiles?.full_name || 'Comprador Anónimo'}</p>
                    <div className="flex items-center text-xs text-ink-muted">
                      <MapPin className="w-3 h-3 mr-1" />
                      {op.profiles?.country || 'Desconocido'}
                    </div>
                  </div>
                </div>
                <Link to={`/contact?product=${encodeURIComponent(op.product_name || '')}`} className="text-primary hover:text-primary-dark font-medium text-sm transition-colors">
                  Contactar
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
