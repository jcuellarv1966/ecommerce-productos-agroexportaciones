import { useInView } from '../hooks/useInView';

export default function StaggerChildren({ children, className = '', stagger = 100 }) {
  const [ref, isInView] = useInView({ threshold: 0.1 });
  const items = Array.isArray(children) ? children : [children];

  return (
    <div ref={ref} className={className}>
      {items.map((child, i) => (
        <div
          key={child?.key || i}
          className="transition-all duration-500 ease-out"
          style={{
            transitionDelay: isInView ? `${i * stagger}ms` : '0ms',
            opacity: isInView ? 1 : 0,
            transform: isInView ? 'translateY(0)' : 'translateY(16px)',
          }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
