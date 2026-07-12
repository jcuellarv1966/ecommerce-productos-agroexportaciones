export function getColorForZone(zone) {
  const colors = {
    callejon_de_huaylas: 'bg-primary-600',
    santa: 'bg-primary-700',
    casma: 'bg-secondary-600',
    huarmey: 'bg-primary',
    recuay: 'bg-emerald-600',
    sihuas: 'bg-amber-600',
    corongo: 'bg-violet-600',
    marañon: 'bg-ink',
  };
  return colors[zone] || 'bg-primary-600';
}

export function getInitials(name) {
  if (!name) return 'PR';
  return String(name)
    .split(' ')
    .filter(Boolean)
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function getPortForZone(zone) {
  const coastZones = ['santa', 'casma', 'huarmey'];
  return coastZones.includes(zone?.toLowerCase()) ? 'Paita' : 'Callao';
}

export function getSeasonText(start, end) {
  if (!start || !end) return 'Todo el año';
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const s = Math.max(1, Math.min(12, parseInt(start, 10) || 1));
  const e = Math.max(1, Math.min(12, parseInt(end, 10) || 12));
  if (s <= e) {
    return `${months[s - 1]} - ${months[e - 1]}`;
  }
  return `${months[s - 1]} - ${months[e - 1]} (año siguiente)`;
}