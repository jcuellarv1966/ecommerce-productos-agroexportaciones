export function formatNumber(value) {
  if (value === undefined || value === null) return '0';
  return new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(dateString) {
  if (!dateString) return 'Fecha por definir';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Fecha inválida';
    return new Intl.DateTimeFormat('es-PE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch (err) {
    return 'Fecha inválida';
  }
}

export function formatCurrency(value, currency = 'USD') {
  if (value === undefined || value === null) return '$0.00';
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPrice(value, currency = 'USD') {
  if (value === undefined || value === null) return '$0.00';
  
  let rate = 1;
  let styleCurrency = 'USD';
  
  if (currency === 'EUR') {
    rate = 0.92;
    styleCurrency = 'EUR';
  } else if (currency === 'PEN') {
    rate = 3.80;
    styleCurrency = 'PEN';
  }

  const convertedValue = value * rate;

  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: styleCurrency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(convertedValue);
}