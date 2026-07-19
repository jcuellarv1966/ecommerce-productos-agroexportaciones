import { useState, useEffect, useRef } from 'react';
import { Plus, Award, Eye, X, Camera, Loader2, Trash2 } from 'lucide-react';
import DataTable from '../components/Tables/DataTable';
import CRUDModal from '../components/Tables/CRUDModal';
import { certificationsService } from '../services';
import { uploadImage } from '../lib/cloudinary';

const initialForm = { name: '', description: '', logo_url: '' };

// Mapea el nombre de la certificación a su categoría (los mismos conceptos que la vista /certificaciones del cliente).
const CERT_CATEGORY = {
  'FSSC 22000': 'Inocuidad alimentaria',
  'ISO 22000': 'Gestión de inocuidad',
  'ISO 14001': 'Gestión ambiental',
  'Global GAP': 'Buenas prácticas agrícolas',
  'SENASA': 'Sanidad agraria',
  'Orgánico (USDA)': 'Orgánico',
  'Orgánico (EU)': 'Orgánico',
  'Orgánico (JAS)': 'Orgánico',
  'Orgánico': 'Orgánico',
  'Fair Trade': 'Comercio justo',
  'HACCP': 'Inocuidad',
  'BRC': 'Inocuidad alimentaria',
  'GMP': 'Buenas prácticas',
  'GRASP': 'Bienestar social',
  'Grasp': 'Bienestar social',
  'Campo Limpio': 'Buenas prácticas',
  'For Life': 'Responsabilidad social',
  'SMETA': 'Auditoría social',
  'SA8000': 'Responsabilidad social',
  'Halal': 'Requisitos religiosos',
  'Kosher': 'Requisitos religiosos',
  'Rainforest Alliance': 'Sostenibilidad',
  'LEAF Marque': 'Sostenibilidad',
  'Regenerativa (RA)': 'Sostenibilidad',
  'Huella de Carbono': 'Clima',
  'Huella de Carbono (ISO 14064-1)': 'Clima',
  'RTPO Peru': 'Trazabilidad',
  'SPRING': 'Género e inclusión',
  'EUDR Compliance': 'Deforestación',
  'FSMA 204 (Trazabilidad)': 'Trazabilidad',
  'FSMA PSR': 'Inocuidad',
  'Gluten Free': 'Alérgenos',
};

// Mapea el nombre de la certificación (catálogo DB) al slug del PDF en /certifications/.
const CERT_PDF_SLUG = {
  'Global GAP': 'global-gap',
  'SENASA': 'senasa',
  'Orgánico (USDA)': 'organico-usda',
  'Orgánico (EU)': 'organico-eu',
  'Orgánico': 'organico',
  'Fair Trade': 'fair-trade',
  'HACCP': 'haccp',
  'BRC': 'brc',
  'BRCGS': 'brc',
  'Campo Limpio': 'campo-limpio',
  'For Life': 'for-life',
  'GMP': 'gmp',
  'Grasp': 'grasp',
  'GRASP': 'grasp',
  'Huella de Carbono': 'huella-de-carbono',
  'Kosher': 'kosher',
  'LEAF Marque': 'leaf-marque',
  'Rainforest Alliance': 'rainforest-alliance',
  'SMETA': 'smeta',
  'SPRING': 'spring',
  'Orgánico (JAS)': 'organico-jas',
  'FSMA PSR': 'fsma-psr',
  'FSMA 204 (Trazabilidad)': 'fsma-204-trazabilidad',
  'FSSC 22000': 'fssc-22000',
  'ISO 22000': 'iso-22000',
  'ISO 14001': 'iso-14001',
  'Huella de Carbono (ISO 14064-1)': 'huella-de-carbono-iso-14064-1',
  'SA8000': 'sa8000',
  'Regenerativa (RA)': 'regenerativa-ra',
  'RTPO Peru': 'rtpo-peru',
  'Halal': 'halal',
  'Gluten Free': 'gluten-free',
  'EUDR Compliance': 'eudr-compliance',
};

function certPdfUrl(name) {
  const slug = CERT_PDF_SLUG[name];
  return slug ? `/certifications/${slug}.pdf` : null;
}

export default function CertificationsPage() {
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [cat, setCat] = useState('Todas');
  const [previewLogo, setPreviewLogo] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoInputRef = useRef(null);

  useEffect(() => { loadCertifications(); }, []);

  async function loadCertifications() {
    setLoading(true);
    const { data } = await certificationsService.getAll();
    setCertifications(data);
    setLoading(false);
  }

  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setPreviewLogo(null);
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ name: row.name || '', description: row.description || '', logo_url: row.logo_url || '' });
    setPreviewLogo(row.logo_url || null);
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const { error } = await certificationsService.update(editing.id, form);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await certificationsService.create(form);
        if (error) throw new Error(error.message);
      }
      setModalOpen(false);
      loadCertifications();
    } catch (err) {
      console.error('[CertificationsPage] handleSubmit error:', err);
      alert(err.message || 'Error al guardar la certificación.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row) {
    if (window.confirm(`¿Eliminar certificación "${row.name}"?`)) {
      await certificationsService.delete(row.id);
      loadCertifications();
    }
  }

  async function handleLogoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('La imagen no debe superar 5MB.');
      return;
    }
    setUploadingLogo(true);
    try {
      const url = await uploadImage(file, 'certifications-logos');
      setPreviewLogo(url);
      setForm((f) => ({ ...f, logo_url: url }));
    } catch (err) {
      alert(err.message || 'Error al subir el logo.');
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  }

  function removeLogo() {
    setPreviewLogo(null);
    setForm((f) => ({ ...f, logo_url: '' }));
  }

  const columns = [
    { header: 'Logo', accessor: 'logo_url', render: (r) => {
      const slug = CERT_PDF_SLUG[r.name];
      const src = r.logo_url || (slug ? `/certifications/logos/${slug}.svg` : null);
      return src ? (
        <button
          type="button"
          onClick={() => setLogoPreview(src)}
          className="inline-flex items-center justify-center rounded-lg ring-1 ring-line hover:ring-primary transition-all"
          title={`Ampliar logo de ${r.name}`}
        >
          <img src={src} alt={r.name} className="w-8 h-8 rounded-lg object-cover" />
        </button>
      ) : '-';
    } },
    { header: 'Nombre', accessor: 'name', sortable: true, render: (r) => <span className="font-medium">{r.name}</span> },
    { header: 'Descripción', accessor: 'description', sortable: true, render: (r) => (
      <span className="text-ink-muted truncate max-w-[300px] block">{r.description || '-'}</span>
    )},
    { header: 'Vista', accessor: 'pdf', render: (r) => {
      const url = certPdfUrl(r.name);
      if (!url) return <span className="text-ink-muted text-xs">—</span>;
      return (
        <button
          type="button"
          onClick={() => setPreviewUrl(url)}
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-primary/10 text-ink-muted hover:text-primary transition-all"
          title={`Visualizar PDF de ${r.name}`}
        >
          <Eye className="w-4 h-4" />
        </button>
      );
    } },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-2">
            <Award className="w-6 h-6 text-primary" />
            Certificaciones
          </h1>
          <p className="text-ink-muted text-sm mt-1">{certifications.length} certificaciones registradas</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary">
          <Plus className="w-4 h-4" /> Nueva Certificación
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {['Todas', ...Array.from(new Set(certifications.map((c) => CERT_CATEGORY[c.name] || 'Sin categoría')))].map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                  cat === c ? 'bg-primary text-white' : 'bg-white border border-line text-ink-soft hover:text-ink'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <DataTable
            columns={columns}
            data={certifications.filter((c) => cat === 'Todas' || (CERT_CATEGORY[c.name] || 'Sin categoría') === cat)}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        </>
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Certificación' : 'Nueva Certificación'}
        onSubmit={handleSubmit}
        loading={saving}
      >
        <div className="space-y-4">
          <div>
            <label className="admin-label">Logo</label>
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-xl overflow-hidden flex items-center justify-center bg-primary-50 text-primary-600 ring-1 ring-line shrink-0">
                  {previewLogo ? (
                    <img
                      src={previewLogo}
                      alt={form.name || 'Logo'}
                      className="block w-full h-full object-contain p-1"
                    />
                  ) : (
                    <Award className="w-6 h-6" />
                  )}
                </div>
                <label
                  htmlFor="cert-logo-upload"
                  className="absolute bottom-0 right-0 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow cursor-pointer hover:bg-bg-subtle transition-colors border border-border"
                  title="Cambiar logo"
                >
                  {uploadingLogo ? (
                    <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5 text-primary" />
                  )}
                  <input
                    ref={logoInputRef}
                    id="cert-logo-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="hidden"
                    disabled={uploadingLogo || saving}
                  />
                </label>
                {previewLogo && (
                  <button
                    type="button"
                    onClick={removeLogo}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow hover:bg-red-600 transition-colors"
                    title="Eliminar logo"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
              <div className="flex-1">
                <p className="text-xs text-ink-muted">Sube el logo desde Cloudinary (máx. 5MB).</p>
                <input
                  className="admin-input mt-2"
                  value={form.logo_url}
                  onChange={(e) => { setForm({ ...form, logo_url: e.target.value }); setPreviewLogo(e.target.value || null); }}
                  placeholder="https://... (o pega una URL manual)"
                />
              </div>
            </div>
          </div>
          {editing && (() => {
            const url = certPdfUrl(editing.name);
            return (
              <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-line bg-primary-50/40">
                <div className="text-sm">
                  <span className="font-medium text-ink">Ficha PDF</span>
                  <p className="text-ink-muted text-xs mt-0.5">
                    {url ? 'Documento informativo de la certificación.' : 'Aún no hay un PDF generado para esta certificación.'}
                  </p>
                </div>
                {url ? (
                  <button
                    type="button"
                    onClick={() => setPreviewUrl(url)}
                    className="admin-btn-primary shrink-0"
                  >
                    <Eye className="w-4 h-4" /> Visualizar PDF
                  </button>
                ) : (
                  <span className="text-ink-muted text-xs shrink-0">Detalle en preparación</span>
                )}
              </div>
            );
          })()}
          <div>
            <label className="admin-label">Nombre *</label>
            <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="admin-label">Descripción</label>
            <textarea className="admin-input min-h-[80px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
      </CRUDModal>

      {previewUrl && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm" onClick={() => setPreviewUrl(null)}>
          <div
            className="relative w-full max-w-4xl h-[85vh] bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-line">
              <span className="text-sm font-semibold text-ink">Vista previa del PDF</span>
              <div className="flex items-center gap-2">
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="admin-btn-ghost text-sm"
                >
                  Abrir en nueva pestaña
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewUrl(null)}
                  className="p-1.5 rounded-lg hover:bg-bg-subtle text-ink-muted hover:text-ink transition-colors"
                  title="Cerrar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe src={previewUrl} title="Vista previa del PDF" className="flex-1 w-full border-0" />
          </div>
        </div>
      )}

      {logoPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm" onClick={() => setLogoPreview(null)}>
          <div
            className="relative bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-line">
              <span className="text-sm font-semibold text-ink">Logo</span>
              <button
                type="button"
                onClick={() => setLogoPreview(null)}
                className="p-1.5 rounded-lg hover:bg-bg-subtle text-ink-muted hover:text-ink transition-colors"
                title="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center justify-center p-6 bg-bg-subtle/40">
              <img src={logoPreview} alt="Logo ampliado" className="max-w-[200px] max-h-[200px] object-contain rounded-lg" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
