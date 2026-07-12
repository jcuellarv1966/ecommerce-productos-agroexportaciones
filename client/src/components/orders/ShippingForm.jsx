import { useState } from 'react';
import { MapPin, Ship, FileText, Globe } from 'lucide-react';

export default function ShippingForm({ onSubmit, initialValues, loading }) {
  const [form, setForm] = useState({
    destination_country: initialValues?.destination_country || '',
    destination_port: initialValues?.destination_port || '',
    incoterm: initialValues?.incoterm || 'FOB',
    shipping_notes: initialValues?.shipping_notes || '',
    ...initialValues,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(form);
  };

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-ink mb-1">País destino *</label>
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={form.destination_country}
              onChange={e => update('destination_country', e.target.value)}
              placeholder="Ej: Estados Unidos"
              required
              className="input pl-10 w-full"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Puerto destino *</label>
          <div className="relative">
            <Ship className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={form.destination_port}
              onChange={e => update('destination_port', e.target.value)}
              placeholder="Ej: Port of Los Angeles"
              required
              className="input pl-10 w-full"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-ink mb-1">Término Incoterm *</label>
        <select
          value={form.incoterm}
          onChange={e => update('incoterm', e.target.value)}
          className="input w-full"
        >
          <option value="EXW">EXW - Ex Works</option>
          <option value="FCA">FCA - Free Carrier</option>
          <option value="FOB">FOB - Free On Board</option>
          <option value="CFR">CFR - Cost and Freight</option>
          <option value="CIF">CIF - Cost Insurance Freight</option>
          <option value="CPT">CPT - Carriage Paid To</option>
          <option value="CIP">CIP - Carriage Insurance Paid</option>
          <option value="DAP">DAP - Delivered At Place</option>
          <option value="DPU">DPU - Delivered at Place Unloaded</option>
          <option value="DDP">DDP - Delivered Duty Paid</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-ink mb-1">Notas de envío</label>
        <div className="relative">
          <FileText className="absolute left-3 top-3 h-4 w-4 text-ink-muted" />
          <textarea
            value={form.shipping_notes}
            onChange={e => update('shipping_notes', e.target.value)}
            placeholder="Instrucciones especiales, documentos adicionales, etc."
            rows={3}
            className="input pl-10 w-full resize-none"
          />
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
        {loading ? 'Guardando...' : <>
          <MapPin className="h-4 w-4" /> Guardar información de envío
        </>}
      </button>
    </form>
  );
}
