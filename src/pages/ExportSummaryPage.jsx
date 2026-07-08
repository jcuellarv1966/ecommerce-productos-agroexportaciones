import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Package, Users, Globe, Award, TrendingUp, ArrowLeft } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import { getAncashExportSummary, getExportProductTotal, getExportCertificationTotal, getExportDestinationTotal } from '../backend/dashboardService';
import { ZONE_LABELS } from '../data/mockData';
import { formatNumber } from '../utils/format';

export default function ExportSummaryPage() {
  const navigate = useNavigate();
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [productTotal, setProductTotal] = useState(0);
  const [certificationTotal, setCertificationTotal] = useState(0);
  const [destinationTotal, setDestinationTotal] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [summary, prodTotal, certTotal, destTotal] = await Promise.all([
          getAncashExportSummary(),
          getExportProductTotal(),
          getExportCertificationTotal(),
          getExportDestinationTotal(),
        ]);
        if (summary.error) throw summary.error;
        if (prodTotal.error) throw prodTotal.error;
        if (certTotal.error) throw certTotal.error;
        if (destTotal.error) throw destTotal.error;
        setZones(summary.data || []);
        setProductTotal(prodTotal.count);
        setCertificationTotal(certTotal.count);
        setDestinationTotal(destTotal.count);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totals = zones.reduce((acc, z) => ({
    producers: acc.producers + (Number(z.producer_count) || 0),
    products: productTotal,
    certifications: certificationTotal,
    destinations: destinationTotal,
  }), { producers: 0, products: 0, certifications: 0, destinations: 0 });

  return (
    <div className="bg-cream animate-fade-in">
      <div className="container-page py-10 md:py-14">
        <button onClick={() => navigate('/', { state: { scrollTo: 'dashboard-ancash' } })} className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Volver
        </button>
        <SectionHeader
          eyebrow="Resumen exportador"
          title="Resumen exportador de Áncash por zona"
          subtitle="Métrica agregada de productores, productos, certificaciones y destinos por cada valle de la región."
        />

        {loading ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card animate-pulse p-6">
                <div className="h-6 bg-stone-200 rounded w-1/3 mb-4" />
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-12 bg-stone-200 rounded" />
                  <div className="h-12 bg-stone-200 rounded" />
                  <div className="h-12 bg-stone-200 rounded" />
                  <div className="h-12 bg-stone-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 card p-6 text-center text-red-600">
            <p>Error al cargar resumen: {error}</p>
            <button onClick={() => window.location.reload()} className="btn-primary mt-4">Reintentar</button>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="card p-5 text-center bg-gradient-to-br from-primary-700 to-primary text-white">
                <div className="font-display font-bold text-3xl">{formatNumber(totals.producers)}</div>
                <div className="text-xs text-primary-100 mt-1 uppercase tracking-wider">Productores</div>
              </div>
              <div className="card p-5 text-center bg-gradient-to-br from-secondary-700 to-secondary text-white">
                <div className="font-display font-bold text-3xl">{formatNumber(totals.products)}</div>
                <div className="text-xs text-secondary-100 mt-1 uppercase tracking-wider">Productos</div>
              </div>
              <div className="card p-5 text-center bg-gradient-to-br from-amber-700 to-amber text-white">
                <div className="font-display font-bold text-3xl">{formatNumber(totals.certifications)}</div>
                <div className="text-xs text-amber-100 mt-1 uppercase tracking-wider">Certificaciones</div>
              </div>
              <div className="card p-5 text-center bg-gradient-to-br from-emerald-700 to-emerald text-white">
                <div className="font-display font-bold text-3xl">{formatNumber(totals.destinations)}</div>
                <div className="text-xs text-emerald-100 mt-1 uppercase tracking-wider">Destinos</div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
              {zones.map(z => (
                <div key={z.zone} className="card p-6">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="bg-primary-100 text-primary w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <h3 className="font-display font-semibold text-lg text-ink">{ZONE_LABELS[z.zone] || z.zone}</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-stone-50 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-2xs uppercase tracking-wider text-ink-soft mb-1">
                        <Users className="h-3 w-3" /> Productores
                      </div>
                      <div className="font-display font-bold text-xl text-ink">{formatNumber(z.producer_count)}</div>
                    </div>
                    <div className="bg-stone-50 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-2xs uppercase tracking-wider text-ink-soft mb-1">
                        <Package className="h-3 w-3" /> Productos
                      </div>
                      <div className="font-display font-bold text-xl text-ink">{formatNumber(z.product_count)}</div>
                    </div>
                    <div className="bg-stone-50 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-2xs uppercase tracking-wider text-ink-soft mb-1">
                        <Award className="h-3 w-3" /> Certificaciones
                      </div>
                      <div className="font-display font-bold text-xl text-ink">{formatNumber(z.certification_count)}</div>
                    </div>
                    <div className="bg-stone-50 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-2xs uppercase tracking-wider text-ink-soft mb-1">
                        <Globe className="h-3 w-3" /> Destinos
                      </div>
                      <div className="font-display font-bold text-xl text-ink">{formatNumber(z.destination_count)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {zones.length === 0 && (
              <div className="card p-12 text-center mt-8">
                <TrendingUp className="h-10 w-10 text-ink-soft mx-auto mb-3" />
                <h3 className="font-display font-semibold text-xl text-ink mb-1">Sin datos</h3>
                <p className="text-ink-muted text-sm">No hay información disponible para las zonas de Áncash.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
