import { Link } from 'react-router-dom';
import { Compass, Home, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4 py-20">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-2xl bg-primary-50 text-primary flex items-center justify-center mx-auto mb-6">
          <Compass className="h-10 w-10" />
        </div>
        <div className="font-mono text-7xl font-bold text-primary/20">404</div>
        <h1 className="font-display font-bold text-3xl text-ink mt-2 text-balance">Página no encontrada</h1>
        <p className="text-ink-muted mt-3 text-balance">
          La ruta que busca no existe o fue movida. Explore nuestro catálogo o vuelva al inicio.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary"><Home className="h-4 w-4" /> Ir al inicio</Link>
          <Link to="/catalog" className="btn-outline"><Search className="h-4 w-4" /> Explorar catálogo</Link>
        </div>
      </div>
    </div>
  );
}
