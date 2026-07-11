import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowLeft, Calendar, Clock, User, Share2, Tag } from 'lucide-react';
import SocialIcon from '../components/SocialIcon';
import SafeImage from '../components/SafeImage';
import { formatDate } from '../utils/format';
import NewsCard from '../components/NewsCard';
import SectionHeader from '../components/SectionHeader';
import { getNewsBySlug, getNews } from '../backend';

export default function NewsDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [news, setNews] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const { data, error } = await getNewsBySlug(slug);
        if (error) throw error;
        
        if (!data) {
          setError('Artículo no encontrado');
          return;
        }
        
        setNews(data);
        
        // Obtener noticias relacionadas
        const { data: allNews, error: relatedError } = await getNews();
        if (!relatedError && allNews) {
          const relatedNews = allNews.filter(n => n.id !== data.id && n.category === data.category).slice(0, 3);
          setRelated(relatedNews);
        }
        
      } catch (err) {
        console.error('Error fetching news:', err);
        setError(err.message || 'Error al cargar el artículo');
      } finally {
        setLoading(false);
      }
    };
    
    fetchNews();
  }, [slug]);

  if (loading) {
    return (
      <div className="container-page py-20 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent align-[-4px]"></div>
        <p className="mt-4 text-ink-muted">Cargando artículo...</p>
      </div>
    );
  }

  if (error || !news) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-display font-bold text-ink mb-2">Artículo no encontrado</h1>
        <p className="text-ink-muted mb-4">{error || 'El artículo que buscas no existe o ha sido eliminado.'}</p>
        <Link to="/news" className="btn-primary">Volver a noticias</Link>
      </div>
    );
  }

  return (
    <div className="bg-cream animate-fade-in">
      <article className="container-page py-8 md:py-12 max-w-4xl">
        <nav className="flex items-center gap-1.5 text-xs text-ink-soft mb-6">
          <Link to="/" className="hover:text-primary">Inicio</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/news" className="hover:text-primary">Noticias</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-ink line-clamp-1">{news.title}</span>
        </nav>

        <button onClick={() => navigate('/', { state: { scrollTo: 'before-news' } })} className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Volver
        </button>

        <div className="flex flex-wrap items-center gap-3 text-sm text-ink-muted mb-4">
          <span className="badge-primary">{news.category}</span>
          <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {formatDate(news.date)}</span>
          <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {news.readTime} min lectura</span>
          <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> {news.author}</span>
        </div>

        <h1 className="font-display font-bold text-3xl md:text-5xl text-ink text-balance leading-tight">
          {news.title}
        </h1>
        <p className="mt-5 text-lg md:text-xl text-ink-muted text-balance leading-relaxed">
          {news.summary}
        </p>

        <div className="aspect-[16/9] rounded-2xl overflow-hidden mt-8 bg-stone-100">
          <SafeImage
            src={news.image}
            fallback={news.fallback}
            variant="news"
            alt={news.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="prose prose-stone max-w-none mt-10 text-ink leading-relaxed space-y-5">
          {news.body
            ? news.body.split('\n\n').map((p, i) => (
                <p key={i} className="text-ink leading-relaxed whitespace-pre-line">{p}</p>
              ))
            : (
              <>
                <p>
                  La región Ancash continúa consolidándose como uno de los principales polos de exportación agrícola del Perú, impulsada por la calidad de sus valles, la inversión en infraestructura de riego tecnificado y la profesionalización de las organizaciones de productores. En este contexto, las cifras de la última temporada reflejan un crecimiento sostenido en los principales destinos de exportación.
                </p>
                <p>
                  De acuerdo con los datos publicados por la Superintendencia Nacional de Aduanas y de Administración Tributaria (SUNAT), el volumen exportado durante el período analizado alcanzó las cifras históricas con un valor FOB significativo hacia Países Bajos, Estados Unidos, Reino Unido y Japón.
                </p>
                <h2 className="font-display font-bold text-2xl text-ink pt-4">Implicancias para el sector</h2>
                <p>
                  El comportamiento del mercado confirma la tendencia creciente de la demanda internacional por productos peruanos con valor agregado, especialmente aquellos que cuentan con certificaciones orgánicas, Fair Trade y de comercio directo.
                </p>
              </>
            )}
          <h2 className="font-display font-bold text-2xl text-ink pt-4">Próximos pasos</h2>
          <p>
            De cara a la próxima temporada, las organizaciones de productores tienen previsto ampliar las áreas certificadas, fortalecer las capacidades de post-cosecha y explorar nuevos mercados en Asia y Medio Oriente. La plataforma AgroAncash seguirá acompañando este proceso con herramientas de cotización, contacto comercial y trazabilidad en tiempo real.
          </p>
        </div>

        <div className="mt-10 pt-8 border-t border-line flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-ink">Compartir:</span>
          {['twitter', 'linkedin', 'facebook'].map((net) => (
            <button key={net} className="p-2 rounded-md hover:bg-primary-50 text-ink-muted hover:text-primary" aria-label={net}>
              <SocialIcon name={net} className="h-4 w-4" />
            </button>
          ))}
          <button className="p-2 rounded-md hover:bg-primary-50 text-ink-muted hover:text-primary">
            <Share2 className="h-4 w-4" />
          </button>
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-ink-soft">
            <Tag className="h-3 w-3" /> {news.category} · AgroAncash · Ancash
          </span>
        </div>
      </article>

      {related.length > 0 && (
        <div className="container-page pb-16">
          <SectionHeader eyebrow="También te puede interesar" title="Artículos relacionados" />
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {related.map(n => <NewsCard key={n.id} news={n} />)}
          </div>
        </div>
      )}
    </div>
  );
}
