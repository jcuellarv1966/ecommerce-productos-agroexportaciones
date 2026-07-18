import { useInView } from '../hooks/useInView';

const ANIMATIONS = {
  'fade-up': { hidden: 'translate-y-6 opacity-0', visible: 'translate-y-0 opacity-100' },
  'fade-in': { hidden: 'opacity-0', visible: 'opacity-100' },
  'scale-in': { hidden: 'scale-95 opacity-0', visible: 'scale-100 opacity-100' },
  'slide-left': { hidden: 'translate-x-6 opacity-0', visible: 'translate-x-0 opacity-100' },
  'slide-right': { hidden: '-translate-x-6 opacity-0', visible: 'translate-x-0 opacity-100' },
};

export default function AnimatedSection({ children, className = '', delay = 0, animation = 'fade-up' }) {
  const [ref, isInView] = useInView({ threshold: 0.1 });
  const anim = ANIMATIONS[animation] || ANIMATIONS['fade-up'];

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${isInView ? anim.visible : anim.hidden} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
