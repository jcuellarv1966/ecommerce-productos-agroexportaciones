import { useEffect, useState } from 'react';
import { useInView } from '../hooks/useInView';

export default function AnimatedCounter({ value, suffix = '', prefix = '', duration = 1500, className = '' }) {
  const [ref, isInView] = useInView({ threshold: 0.5 });
  const [display, setDisplay] = useState('0');

  useEffect(() => {
    if (!isInView) return;

    const numericStr = String(value).replace(/[^0-9.]/g, '');
    const target = parseFloat(numericStr);
    if (isNaN(target)) { setDisplay(String(value)); return; }

    const startTime = performance.now();
    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;

      if (target >= 1000) {
        setDisplay(Math.round(current).toLocaleString('en-US'));
      } else if (target >= 1) {
        setDisplay(current.toFixed(1));
      } else {
        setDisplay(current.toFixed(2));
      }

      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [isInView, value, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}{display}{suffix}
    </span>
  );
}
