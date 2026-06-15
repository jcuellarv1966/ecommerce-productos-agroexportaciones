import { Link } from 'react-router-dom';
import { Clock, ArrowUpRight } from 'lucide-react';
import { formatDate } from '../utils/format';
import SafeImage from './SafeImage';

export default function NewsCard({ news, variant = 'default' }) {
  if (variant === 'compact') {
    return (
      <Link to={`/news/${news.slug}`} className="flex gap-3 group">
        <SafeImage
          src={news.image}
          fallback={news.fallback}
          variant="news"
          alt={news.title}
          loading="lazy"
          className="w-20 h-20 rounded-md object-cover bg-stone-100 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="text-2xs uppercase tracking-wider text-secondary font-semibold mb-0.5">{news.category}</div>
          <h4 className="text-sm font-medium text-ink line-clamp-2 group-hover:text-primary leading-snug">{news.title}</h4>
          <div className="text-2xs text-ink-soft mt-1 flex items-center gap-2">
            <span>{formatDate(news.date)}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-0.5"><Clock className="h-3 w-3" /> {news.readTime} min</span>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'featured') {
    return (
      <Link to={`/news/${news.slug}`} className="group block relative overflow-hidden rounded-2xl">
        <div className="aspect-[16/9] md:aspect-[21/9] bg-stone-800">
          <SafeImage
            src={news.image}
            fallback={news.fallback}
            variant="news"
            alt={news.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/50 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 md:p-10 text-white">
          <div className="flex items-center gap-3 mb-3 text-xs">
            <span className="badge-secondary">{news.category}</span>
            <span className="text-white/70">{formatDate(news.date)}</span>
            <span className="text-white/70 inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {news.readTime} min</span>
          </div>
          <h3 className="font-display font-bold text-2xl md:text-4xl text-balance leading-tight group-hover:text-secondary-300 transition">
            {news.title}
          </h3>
          <p className="text-white/80 mt-3 max-w-2xl text-sm md:text-base line-clamp-2">{news.summary}</p>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/news/${news.slug}`} className="card group block overflow-hidden">
      <div className="aspect-[16/10] overflow-hidden bg-stone-100">
        <SafeImage
          src={news.image}
          fallback={news.fallback}
          variant="news"
          alt={news.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-5">
        <div className="flex items-center gap-3 mb-3 text-2xs">
          <span className="badge-primary">{news.category}</span>
          <span className="text-ink-soft">{formatDate(news.date)}</span>
        </div>
        <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary leading-snug line-clamp-2 text-balance">
          {news.title}
        </h3>
        <p className="text-sm text-ink-muted mt-2 line-clamp-2 leading-relaxed">{news.summary}</p>
        <div className="mt-4 pt-4 border-t border-line/70 flex items-center justify-between text-xs">
          <span className="text-ink-soft inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {news.readTime} min lectura</span>
          <span className="text-primary font-medium inline-flex items-center gap-0.5 group-hover:gap-1.5 transition-all">
            Leer más <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
