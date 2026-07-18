export default function SectionHeader({ eyebrow, title, subtitle, action, align = 'left', light = false }) {
  const alignClass = align === 'center' ? 'text-center mx-auto' : 'text-left';
  return (
    <div className={`max-w-3xl ${alignClass}`}>
      {eyebrow && (
        <div className={`text-2xs font-semibold uppercase tracking-[0.18em] mb-3 inline-flex items-center gap-1.5 ${light ? 'text-secondary-300' : 'text-secondary'}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot" />
          {eyebrow}
        </div>
      )}
      <h2 className={`text-3xl md:text-4xl font-display font-bold text-balance leading-tight ${light ? 'text-white' : 'text-ink'}`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-3 text-base md:text-lg text-balance ${light ? 'text-white/70' : 'text-ink-muted'}`}>
          {subtitle}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
