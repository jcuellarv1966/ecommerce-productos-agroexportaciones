import { useState, useEffect } from 'react';
import { Users, TrendingUp, Package, MapPin, Activity, Globe } from 'lucide-react';
import { buyerAnalyticsService } from '../services/buyerAnalyticsService';

export default function PeruBuyersPage() {
  const [loading, setLoading] = useState(true);
  const [summaryData, setSummaryData] = useState([]);
  const [recentProfiles, setRecentProfiles] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Extraemos la información desde la vista y la lista reciente de perfiles
      const summary = await buyerAnalyticsService.getPeruBuyersSummary();
      const profiles = await buyerAnalyticsService.getRecentProfiles();
      
      setSummaryData(summary || []);
      setRecentProfiles(profiles || []);
    } catch (err) {
      console.error(err);
      setError('Hubo un error al cargar la información de los compradores peruanos.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-danger/10 text-danger p-4 rounded-lg">
        {error}
      </div>
    );
  }

  // Agregamos métricas consolidadas
  const totalBuyers = summaryData.reduce((acc, row) => acc + Number(row.buyer_count), 0);
  const avgPotential = summaryData.length > 0
    ? (summaryData.reduce((acc, row) => acc + Number(row.avg_buying_potential), 0) / summaryData.length).toFixed(1)
    : 0;

  // Most Common Products consolidados (tomamos la data agregada del JSONB)
  const allProducts = [];
  summaryData.forEach(row => {
    if (row.most_common_products && Array.isArray(row.most_common_products)) {
      row.most_common_products.forEach(p => {
        if (p.product) {
          const existing = allProducts.find(x => x.product === p.product);
          if (existing) {
            existing.count += Number(p.count);
          } else {
            allProducts.push({ product: p.product, count: Number(p.count) });
          }
        }
      });
    }
  });
  allProducts.sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Globe className="w-4 h-4 text-primary" />
          </div>
          Dashboard de Compradores (Perú)
        </h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-primary/10 text-primary rounded-lg">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-ink-muted">Total Compradores de Perú</p>
            <p className="text-2xl font-bold text-ink">{totalBuyers}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-success/10 text-success rounded-lg">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-ink-muted">Potencial de Compra Promedio</p>
            <p className="text-2xl font-bold text-ink">{avgPotential}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Categorías de Valor */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-bold text-ink flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Categorización y Segmentación
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-ink-muted text-xs uppercase">
                <tr>
                  <th className="px-6 py-3 font-medium">Categoría</th>
                  <th className="px-6 py-3 font-medium">Usuarios</th>
                  <th className="px-6 py-3 font-medium">Potencial Avg</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {summaryData.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-8 text-center text-ink-muted">
                      No hay datos disponibles en la vista resumen.
                    </td>
                  </tr>
                ) : (
                  summaryData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/50">
                      <td className="px-6 py-4 font-medium text-ink capitalize">
                        {row.category.replace('_', ' ')}
                      </td>
                      <td className="px-6 py-4 text-ink-muted">{row.buyer_count}</td>
                      <td className="px-6 py-4">
                        <span className="bg-success/10 text-success px-2 py-1 rounded-full text-xs font-medium">
                          {row.avg_buying_potential}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Productos de Interés */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-bold text-ink flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              Intereses Principales (Agregado)
            </h2>
          </div>
          <div className="p-6 space-y-4">
            {allProducts.length === 0 ? (
              <p className="text-center text-ink-muted py-4">No hay intereses registrados.</p>
            ) : (
              allProducts.slice(0, 5).map((prod, idx) => (
                <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                  <span className="font-medium text-ink capitalize">{prod.product.replace(/_/g, ' ')}</span>
                  <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded-full font-bold">
                    {prod.count} {prod.count === 1 ? 'comprador' : 'compradores'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      
      {/* Lista reciente */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            Directorio Reciente de Compradores
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-ink-muted text-xs uppercase">
              <tr>
                <th className="px-6 py-3 font-medium">Nombre</th>
                <th className="px-6 py-3 font-medium">Empresa</th>
                <th className="px-6 py-3 font-medium">País</th>
                <th className="px-6 py-3 font-medium">Verificado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentProfiles.map(p => (
                <tr key={p.id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4 font-medium text-ink">{p.full_name || 'Desconocido'}</td>
                  <td className="px-6 py-4 text-ink-muted">{p.company_name || '-'}</td>
                  <td className="px-6 py-4 text-ink-muted">{p.country}</td>
                  <td className="px-6 py-4">
                    {p.is_verified ? (
                      <span className="bg-success/10 text-success px-2 py-1 rounded-full text-xs font-medium">
                        Verificado
                      </span>
                    ) : (
                      <span className="bg-gray-100 text-ink-muted px-2 py-1 rounded-full text-xs font-medium">
                        No
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
