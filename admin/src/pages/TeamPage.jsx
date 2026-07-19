import { useState, useEffect, useRef } from 'react';
import { Plus, UserCheck, GraduationCap, Briefcase, Wrench, Trophy, Heart, X, PlusCircle, ChevronDown, ChevronUp, Loader2, Camera, ArrowUpDown, MapPin, Filter } from 'lucide-react';
import CRUDModal from '../components/Tables/CRUDModal';
import {
  teamMembersService,
  teamEducationService,
  teamExperienceService,
  teamSkillsService,
  teamAchievementsService,
  teamInterestsService,
} from '../services';
import { uploadAvatar, getAvatarUrl } from '../lib/cloudinary';
import { generateSlug } from '../lib/utils';

const COLOR_OPTIONS = [
  { value: 'bg-primary', label: 'Azul primario' },
  { value: 'bg-primary-700', label: 'Azul oscuro' },
  { value: 'bg-primary-600', label: 'Azul medio' },
  { value: 'bg-secondary', label: 'Verde' },
  { value: 'bg-secondary-700', label: 'Verde oscuro' },
  { value: 'bg-ink', label: 'Negro' },
];

const initialForm = {
  name: '',
  role: '',
  photo_initials: '',
  color_class: 'bg-primary',
  slug: '',
  email: '',
  phone: '',
  location: '',
  birthday: '',
  bio: '',
  avatar_url: '',
  sort_order: 0,
  is_active: true,
};

const SORT_OPTIONS = [
  { value: 'order-asc',  label: 'Nº Orden (ascendente)' },
  { value: 'order-desc', label: 'Nº Orden (descendente)' },
  { value: 'name-asc',  label: 'Nombre (A → Z)' },
  { value: 'name-desc', label: 'Nombre (Z → A)' },
];

function applySort(data, criterion) {
  return [...data].sort((a, b) => {
    switch (criterion) {
      case 'order-asc':  return (a.sort_order ?? 0) - (b.sort_order ?? 0);
      case 'order-desc': return (b.sort_order ?? 0) - (a.sort_order ?? 0);
      case 'name-asc':   return (a.name || '').localeCompare(b.name || '', 'es', { sensitivity: 'base' });
      case 'name-desc':  return (b.name || '').localeCompare(a.name || '', 'es', { sensitivity: 'base' });
      default:           return 0;
    }
  });
}

export default function TeamPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [sortBy, setSortBy] = useState('order-asc');
  const [filterLocation, setFilterLocation] = useState('');

  const [educationList, setEducationList] = useState([]);
  const [experienceList, setExperienceList] = useState([]);
  const [skillsList, setSkillsList] = useState([]);
  const [achievementsList, setAchievementsList] = useState([]);
  const [interestsList, setInterestsList] = useState([]);

  const [showNewEducation, setShowNewEducation] = useState(false);
  const [showNewExperience, setShowNewExperience] = useState(false);
  const [showNewSkill, setShowNewSkill] = useState(false);
  const [showNewAchievement, setShowNewAchievement] = useState(false);
  const [showNewInterest, setShowNewInterest] = useState(false);

  const [newEducation, setNewEducation] = useState({ degree: '', institution: '', year: '' });
  const [newExperience, setNewExperience] = useState({ position: '', company: '', period: '', description: '' });
  const [newSkill, setNewSkill] = useState('');
  const [newAchievement, setNewAchievement] = useState('');
  const [newInterest, setNewInterest] = useState('');

  const [previewAvatar, setPreviewAvatar] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);
  const tempIdCounterRef = useRef(0);

  const [expandedSub, setExpandedSub] = useState('');

  // Ubicaciones únicas extraídas de los datos reales
  const locationOptions = [...new Set(
    members.map((m) => m.location).filter(Boolean)
  )].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));

  // Filtro + ordenamiento combinados
  const filteredMembers = filterLocation
    ? members.filter((m) => m.location === filterLocation)
    : members;
  const displayedMembers = applySort(filteredMembers, sortBy);

  useEffect(() => { loadMembers(); }, []);

  async function loadMembers() {
    setLoading(true);
    const { data } = await teamMembersService.getAll();
    setMembers(data);
    setLoading(false);
  }

  async function loadRelated(memberId) {
    const [edu, exp, skills, ach, int] = await Promise.all([
      teamEducationService.getByMember(memberId),
      teamExperienceService.getByMember(memberId),
      teamSkillsService.getByMember(memberId),
      teamAchievementsService.getByMember(memberId),
      teamInterestsService.getByMember(memberId),
    ]);
    setEducationList(edu.data || []);
    setExperienceList(exp.data || []);
    setSkillsList(skills.data || []);
    setAchievementsList(ach.data || []);
    setInterestsList(int.data || []);
  }

  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setPreviewAvatar(null);
    setEducationList([]);
    setExperienceList([]);
    setSkillsList([]);
    setAchievementsList([]);
    setInterestsList([]);
    setExpandedSub('');
    resetSubForms();
    setModalOpen(true);
  }

  async function openEdit(row) {
    setEditing(row);
    setForm({
      name: row.name || '',
      role: row.role || '',
      photo_initials: row.photo_initials || '',
      color_class: row.color_class || 'bg-primary',
      slug: row.slug || '',
      email: row.email || '',
      phone: row.phone || '',
      location: row.location || '',
      birthday: row.birthday || '',
      bio: row.bio || '',
      avatar_url: row.avatar_url || '',
      sort_order: row.sort_order ?? 0,
      is_active: row.is_active ?? true,
    });
    setPreviewAvatar(row.avatar_url || null);
    await loadRelated(row.id);
    setExpandedSub('');
    resetSubForms();
    setModalOpen(true);
  }

  function resetSubForms() {
    setShowNewEducation(false);
    setShowNewExperience(false);
    setShowNewSkill(false);
    setShowNewAchievement(false);
    setShowNewInterest(false);
    setNewEducation({ degree: '', institution: '', year: '' });
    setNewExperience({ position: '', company: '', period: '', description: '' });
    setNewSkill('');
    setNewAchievement('');
    setNewInterest('');
  }

  function toggleSubSection(key) {
    setExpandedSub(prev => prev === key ? '' : key);
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('El archivo debe ser una imagen.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('La imagen no debe superar 5MB.');
      return;
    }

    setUploadingAvatar(true);
    try {
      const url = await uploadAvatar(file);
      setPreviewAvatar(url);
      setForm((f) => ({ ...f, avatar_url: url }));
    } catch (err) {
      alert(err.message || 'Error al subir la imagen.');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAvatar = () => {
    setPreviewAvatar(null);
    setForm((f) => ({ ...f, avatar_url: '' }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        slug: form.slug.trim() || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      };
      if (editing) {
        const { data: updated, error } = await teamMembersService.update(editing.id, payload);
        if (error) throw new Error(error.message);
        if (updated) {
          await saveRelated(editing.id);
        }
      } else {
        const { data: created, error } = await teamMembersService.create(payload);
        if (error) throw new Error(error.message);
        if (created) {
          await saveRelated(created.id);
        }
      }
      setModalOpen(false);
      loadMembers();
    } catch (err) {
      console.error('[TeamPage] handleSubmit error:', err);
      alert(err.message || 'Error al guardar el miembro del equipo.');
    } finally {
      setSaving(false);
    }
  }

  async function saveRelated(memberId) {
    const deletes = [
      teamEducationService.getByMember(memberId).then(({ data }) =>
        Promise.all((data || []).map((r) => teamEducationService.delete(r.id)))
      ),
      teamExperienceService.getByMember(memberId).then(({ data }) =>
        Promise.all((data || []).map((r) => teamExperienceService.delete(r.id)))
      ),
      teamSkillsService.getByMember(memberId).then(({ data }) =>
        Promise.all((data || []).map((r) => teamSkillsService.delete(r.id)))
      ),
      teamAchievementsService.getByMember(memberId).then(({ data }) =>
        Promise.all((data || []).map((r) => teamAchievementsService.delete(r.id)))
      ),
      teamInterestsService.getByMember(memberId).then(({ data }) =>
        Promise.all((data || []).map((r) => teamInterestsService.delete(r.id)))
      ),
    ];
    await Promise.all(deletes);

    const inserts = [
      ...educationList.map((item, i) => teamEducationService.create({ member_id: memberId, degree: item.degree, institution: item.institution, year: item.year, sort_order: i })),
      ...experienceList.map((item, i) => teamExperienceService.create({ member_id: memberId, position: item.position, company: item.company, period: item.period, description: item.description, sort_order: i })),
      ...skillsList.map((item, i) => teamSkillsService.create({ member_id: memberId, skill: item.skill, sort_order: i })),
      ...achievementsList.map((item, i) => teamAchievementsService.create({ member_id: memberId, achievement: item.achievement, sort_order: i })),
      ...interestsList.map((item, i) => teamInterestsService.create({ member_id: memberId, interest: item.interest, sort_order: i })),
    ];
    await Promise.all(inserts);
  }

  async function handleDelete(row) {
    if (window.confirm(`Eliminar a "${row.name}" del equipo?`)) {
      await teamMembersService.delete(row.id);
      loadMembers();
    }
  }

  function addEducation() {
    if (!newEducation.degree || !newEducation.institution) return;
    setEducationList([...educationList, { ...newEducation, _tempId: tempIdCounterRef.current++ }]);
    setNewEducation({ degree: '', institution: '', year: '' });
  }

  function removeEducation(id) {
    setEducationList(educationList.filter((item) => (item.id || item._tempId) !== id));
  }

  function addExperience() {
    if (!newExperience.position || !newExperience.company) return;
    setExperienceList([...experienceList, { ...newExperience, _tempId: tempIdCounterRef.current++ }]);
    setNewExperience({ position: '', company: '', period: '', description: '' });
  }

  function removeExperience(id) {
    setExperienceList(experienceList.filter((item) => (item.id || item._tempId) !== id));
  }

  function addSkill() {
    if (!newSkill.trim()) return;
    setSkillsList([...skillsList, { skill: newSkill.trim(), _tempId: tempIdCounterRef.current++ }]);
    setNewSkill('');
  }

  function removeSkill(id) {
    setSkillsList(skillsList.filter((item) => (item.id || item._tempId) !== id));
  }

  function addAchievement() {
    if (!newAchievement.trim()) return;
    setAchievementsList([...achievementsList, { achievement: newAchievement.trim(), _tempId: tempIdCounterRef.current++ }]);
    setNewAchievement('');
  }

  function removeAchievement(id) {
    setAchievementsList(achievementsList.filter((item) => (item.id || item._tempId) !== id));
  }

  function addInterest() {
    if (!newInterest.trim()) return;
    setInterestsList([...interestsList, { interest: newInterest.trim(), _tempId: tempIdCounterRef.current++ }]);
    setNewInterest('');
  }

  function removeInterest(id) {
    setInterestsList(interestsList.filter((item) => (item.id || item._tempId) !== id));
  }

  function renderSubItems(items, labelSingular, onRemove) {
    if (items.length === 0) return <p className="text-xs text-ink-muted italic">Sin {labelSingular.toLowerCase()}s registrados</p>;
    return (
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <div key={item.id || item._tempId} className="flex items-center gap-2 bg-bg-subtle rounded-full px-3 py-1.5 text-sm group">
            <span>{item.degree || item.position || item.skill || item.achievement || item.interest}</span>
            <button
              type="button"
              onClick={() => onRemove(item.id || item._tempId)}
              className="text-ink-muted hover:text-danger transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-primary" />
            Equipo
          </h1>
          <p className="text-ink-muted text-sm mt-1">
            {filterLocation
              ? <>{filteredMembers.length} de {members.length} miembros · ubicación <span className="font-semibold text-primary">{filterLocation}</span></>
              : <>{members.length} miembros registrados</>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Combobox de filtro por ubicación */}
          <div className={`flex items-center gap-2 px-3 py-2 bg-white border rounded-xl shadow-sm transition-colors ${
            filterLocation ? 'border-primary/50 ring-1 ring-primary/20' : 'border-border'
          }`}>
            <MapPin className={`w-4 h-4 flex-shrink-0 ${filterLocation ? 'text-primary' : 'text-ink-muted'}`} />
            <label htmlFor="team-filter-location" className="text-sm text-ink-muted font-medium whitespace-nowrap">
              Ubicación:
            </label>
            <select
              id="team-filter-location"
              value={filterLocation}
              onChange={(e) => setFilterLocation(e.target.value)}
              className="text-sm text-ink bg-transparent border-none outline-none cursor-pointer font-medium pr-1"
            >
              <option value="">Todas las ubicaciones</option>
              {locationOptions.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {/* Limpiar filtro */}
          {filterLocation && (
            <button
              onClick={() => setFilterLocation('')}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary bg-primary/5 border border-primary/20 rounded-xl hover:bg-primary/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Limpiar filtro
            </button>
          )}

          {/* Combobox de ordenamiento */}
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-border rounded-xl shadow-sm">
            <ArrowUpDown className="w-4 h-4 text-ink-muted flex-shrink-0" />
            <label htmlFor="team-sort" className="text-sm text-ink-muted font-medium whitespace-nowrap">
              Ordenar por:
            </label>
            <select
              id="team-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-sm text-ink bg-transparent border-none outline-none cursor-pointer font-medium pr-1"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          <button onClick={openCreate} className="admin-btn-primary">
            <Plus className="w-4 h-4" /> Nuevo Miembro
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : displayedMembers.length === 0 ? (
        <div className="text-center py-12 text-ink-muted text-sm">No hay miembros registrados.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedMembers.map((r) => (
            <div key={r.id} className="admin-card-hover bg-white border border-border rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className={`w-12 h-12 rounded-full overflow-hidden flex items-center justify-center text-white font-bold text-lg shadow-sm flex-shrink-0 ${r.color_class || 'bg-primary'}`}>
                  {r.avatar_url ? (
                    <img src={getAvatarUrl(r.avatar_url)} alt={r.name} className="block w-full h-full object-cover" />
                  ) : (
                    r.photo_initials || r.name?.charAt(0) || '?'
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink truncate">{r.name}</p>
                  <p className="text-xs text-ink-muted truncate">{r.role}</p>
                  <p className="text-xs text-ink-muted mt-0.5">Orden: {r.sort_order}</p>
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                <p className="flex items-center gap-2"><span className="text-ink-muted">Email:</span> <span className="truncate">{r.email || '-'}</span></p>
                <p className="flex items-center gap-2"><span className="text-ink-muted">Teléfono:</span> <span>{r.phone || '-'}</span></p>
                <p className="flex items-center gap-2"><span className="text-ink-muted">Ubicación:</span> <span>{r.location || '-'}</span></p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 mt-auto border-t border-border">
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${r.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {r.is_active ? 'Activo' : 'Inactivo'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEdit(r)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
                  >
                    <UserCheck className="w-3.5 h-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => handleDelete(r)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CRUDModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Miembro del Equipo' : 'Nuevo Miembro del Equipo'}
        onSubmit={handleSubmit}
        loading={saving}
        submitLabel={saving ? 'Guardando...' : 'Guardar'}
      >
        <div className="space-y-5">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-2">
            <div className="relative">
              <div className={`w-20 h-20 rounded-full overflow-hidden flex items-center justify-center text-white font-bold text-2xl shadow-sm shrink-0 ${form.color_class || 'bg-primary'}`}>
                {previewAvatar ? (
                  <img
                    src={getAvatarUrl(previewAvatar)}
                    alt={form.name || 'Avatar'}
                    className="block w-full h-full object-cover"
                  />
                ) : (
                  form.photo_initials || form.name?.charAt(0) || '?'
                )}
              </div>
              <label
                htmlFor="team-avatar-upload"
                className="absolute bottom-0 right-0 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow cursor-pointer hover:bg-bg-subtle transition-colors border border-border"
                title="Cambiar foto"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5 text-primary" />
                )}
                <input
                  ref={fileInputRef}
                  id="team-avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                  disabled={uploadingAvatar || saving}
                />
              </label>
              {previewAvatar && (
                <button
                  type="button"
                  onClick={removeAvatar}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow hover:bg-red-600 transition-colors"
                  title="Eliminar foto"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-ink">{form.name || 'Sin nombre'}</p>
              <p className="text-xs text-ink-muted">{form.role || 'Sin cargo'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="admin-label">Nombre completo *</label>
              <input
                className="admin-input"
                value={form.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({ ...prev, name: val, photo_initials: val ? val.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() : '', slug: generateSlug(val) }));
                }}
                required
              />
            </div>
            <div>
              <label className="admin-label">Cargo *</label>
              <input className="admin-input" value={form.role} onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))} required />
            </div>
            <div>
              <label className="admin-label">Slug</label>
              <input className="admin-input bg-bg-subtle cursor-not-allowed" value={form.slug} readOnly tabIndex={-1} placeholder="nombre-apellido" />
            </div>
            <div>
              <label className="admin-label">Iniciales</label>
              <input className="admin-input" value={form.photo_initials} onChange={(e) => setForm((prev) => ({ ...prev, photo_initials: e.target.value }))} />
            </div>
            <div>
              <label className="admin-label">Color</label>
              <select className="admin-input" value={form.color_class} onChange={(e) => setForm((prev) => ({ ...prev, color_class: e.target.value }))}>
                {COLOR_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Email</label>
              <input className="admin-input" type="email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} />
            </div>
            <div>
              <label className="admin-label">Teléfono</label>
              <input className="admin-input" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} />
            </div>
            <div>
              <label className="admin-label">Ubicación</label>
              <input className="admin-input" value={form.location} onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))} />
            </div>
            <div>
              <label className="admin-label">Cumpleaños</label>
              <input className="admin-input" value={form.birthday} onChange={(e) => setForm((prev) => ({ ...prev, birthday: e.target.value }))} placeholder="15 de marzo" />
            </div>
            <div>
              <label className="admin-label">Orden</label>
              <input className="admin-input" type="number" value={form.sort_order} onChange={(e) => setForm((prev) => ({ ...prev, sort_order: Number(e.target.value) }))} />
            </div>
            <div className="col-span-2">
              <label className="admin-label">Biografía</label>
              <textarea className="admin-input min-h-[80px]" value={form.bio} onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))} />
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <input type="checkbox" id="is_active" checked={form.is_active} onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))} className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary/20" />
              <label htmlFor="is_active" className="text-sm font-medium text-ink cursor-pointer">Activo</label>
            </div>
          </div>

          <hr className="border-border" />

          {/* Education Section */}
          <div className="border border-border rounded-xl overflow-hidden">
            <button type="button" onClick={() => toggleSubSection('education')} className="w-full flex items-center justify-between px-4 py-3 bg-bg-subtle hover:bg-bg-subtle/80 transition-colors">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary" />
                <span className="font-medium text-sm">Formación Académica ({educationList.length})</span>
              </div>
              {expandedSub === 'education' ? <ChevronUp className="w-4 h-4 text-ink-muted" /> : <ChevronDown className="w-4 h-4 text-ink-muted" />}
            </button>
            {expandedSub === 'education' && (
              <div className="p-4 space-y-3">
                {renderSubItems(educationList, 'Formación', removeEducation)}
                {!showNewEducation ? (
                  <button type="button" onClick={() => setShowNewEducation(true)} className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors">
                    <PlusCircle className="w-4 h-4" /> Agregar formación
                  </button>
                ) : (
                  <div className="grid grid-cols-3 gap-2 p-3 bg-bg-subtle rounded-lg">
                    <input className="admin-input text-sm col-span-3" placeholder="Título" value={newEducation.degree} onChange={(e) => setNewEducation({ ...newEducation, degree: e.target.value })} />
                    <input className="admin-input text-sm col-span-2" placeholder="Institución" value={newEducation.institution} onChange={(e) => setNewEducation({ ...newEducation, institution: e.target.value })} />
                    <input className="admin-input text-sm" placeholder="Año" value={newEducation.year} onChange={(e) => setNewEducation({ ...newEducation, year: e.target.value })} />
                    <div className="col-span-3 flex justify-end gap-2">
                      <button type="button" onClick={() => setShowNewEducation(false)} className="text-xs text-ink-muted hover:text-ink px-2 py-1">Cancelar</button>
                      <button type="button" onClick={addEducation} className="text-xs bg-primary text-white px-3 py-1 rounded-lg hover:bg-primary/90">Agregar</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Experience Section */}
          <div className="border border-border rounded-xl overflow-hidden">
            <button type="button" onClick={() => toggleSubSection('experience')} className="w-full flex items-center justify-between px-4 py-3 bg-bg-subtle hover:bg-bg-subtle/80 transition-colors">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary" />
                <span className="font-medium text-sm">Experiencia ({experienceList.length})</span>
              </div>
              {expandedSub === 'experience' ? <ChevronUp className="w-4 h-4 text-ink-muted" /> : <ChevronDown className="w-4 h-4 text-ink-muted" />}
            </button>
            {expandedSub === 'experience' && (
              <div className="p-4 space-y-3">
                {experienceList.length === 0 ? (
                  <p className="text-xs text-ink-muted italic">Sin experiencia registrada</p>
                ) : (
                  <div className="space-y-2">
                    {experienceList.map((item) => (
                      <div key={item.id || item._tempId} className="flex items-start justify-between gap-2 bg-bg-subtle rounded-lg p-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{item.position}</p>
                          <p className="text-xs text-ink-muted">{item.company}{item.period ? ` · ${item.period}` : ''}</p>
                          {item.description && <p className="text-xs text-ink-muted mt-1">{item.description}</p>}
                        </div>
                        <button type="button" onClick={() => removeExperience(item.id || item._tempId)} className="text-ink-muted hover:text-danger flex-shrink-0">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {!showNewExperience ? (
                  <button type="button" onClick={() => setShowNewExperience(true)} className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors">
                    <PlusCircle className="w-4 h-4" /> Agregar experiencia
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2 p-3 bg-bg-subtle rounded-lg">
                    <input className="admin-input text-sm" placeholder="Cargo *" value={newExperience.position} onChange={(e) => setNewExperience({ ...newExperience, position: e.target.value })} />
                    <input className="admin-input text-sm" placeholder="Empresa *" value={newExperience.company} onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })} />
                    <input className="admin-input text-sm" placeholder="Período (ej: 2020 - 2023)" value={newExperience.period} onChange={(e) => setNewExperience({ ...newExperience, period: e.target.value })} />
                    <input className="admin-input text-sm" placeholder="Descripción" value={newExperience.description} onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })} />
                    <div className="col-span-2 flex justify-end gap-2">
                      <button type="button" onClick={() => setShowNewExperience(false)} className="text-xs text-ink-muted hover:text-ink px-2 py-1">Cancelar</button>
                      <button type="button" onClick={addExperience} className="text-xs bg-primary text-white px-3 py-1 rounded-lg hover:bg-primary/90">Agregar</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Skills Section */}
          <div className="border border-border rounded-xl overflow-hidden">
            <button type="button" onClick={() => toggleSubSection('skills')} className="w-full flex items-center justify-between px-4 py-3 bg-bg-subtle hover:bg-bg-subtle/80 transition-colors">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-primary" />
                <span className="font-medium text-sm">Habilidades ({skillsList.length})</span>
              </div>
              {expandedSub === 'skills' ? <ChevronUp className="w-4 h-4 text-ink-muted" /> : <ChevronDown className="w-4 h-4 text-ink-muted" />}
            </button>
            {expandedSub === 'skills' && (
              <div className="p-4 space-y-3">
                {renderSubItems(skillsList, 'Habilidad', removeSkill)}
                {!showNewSkill ? (
                  <button type="button" onClick={() => setShowNewSkill(true)} className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors">
                    <PlusCircle className="w-4 h-4" /> Agregar habilidad
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <input className="admin-input text-sm flex-1" placeholder="Nombre de la habilidad" value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} />
                    <button type="button" onClick={addSkill} className="text-xs bg-primary text-white px-3 py-2 rounded-lg hover:bg-primary/90">Agregar</button>
                    <button type="button" onClick={() => setShowNewSkill(false)} className="text-xs text-ink-muted hover:text-ink px-2 py-2">Cancelar</button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Achievements Section */}
          <div className="border border-border rounded-xl overflow-hidden">
            <button type="button" onClick={() => toggleSubSection('achievements')} className="w-full flex items-center justify-between px-4 py-3 bg-bg-subtle hover:bg-bg-subtle/80 transition-colors">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-primary" />
                <span className="font-medium text-sm">Logros ({achievementsList.length})</span>
              </div>
              {expandedSub === 'achievements' ? <ChevronUp className="w-4 h-4 text-ink-muted" /> : <ChevronDown className="w-4 h-4 text-ink-muted" />}
            </button>
            {expandedSub === 'achievements' && (
              <div className="p-4 space-y-3">
                {achievementsList.length === 0 ? (
                  <p className="text-xs text-ink-muted italic">Sin logros registrados</p>
                ) : (
                  <div className="space-y-1">
                    {achievementsList.map((item) => (
                      <div key={item.id || item._tempId} className="flex items-center justify-between gap-2 bg-bg-subtle rounded-lg px-3 py-2">
                        <span className="text-sm">{item.achievement}</span>
                        <button type="button" onClick={() => removeAchievement(item.id || item._tempId)} className="text-ink-muted hover:text-danger flex-shrink-0">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {!showNewAchievement ? (
                  <button type="button" onClick={() => setShowNewAchievement(true)} className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors">
                    <PlusCircle className="w-4 h-4" /> Agregar logro
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <input className="admin-input text-sm flex-1" placeholder="Descripción del logro" value={newAchievement} onChange={(e) => setNewAchievement(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addAchievement(); } }} />
                    <button type="button" onClick={addAchievement} className="text-xs bg-primary text-white px-3 py-2 rounded-lg hover:bg-primary/90">Agregar</button>
                    <button type="button" onClick={() => setShowNewAchievement(false)} className="text-xs text-ink-muted hover:text-ink px-2 py-2">Cancelar</button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Interests Section */}
          <div className="border border-border rounded-xl overflow-hidden">
            <button type="button" onClick={() => toggleSubSection('interests')} className="w-full flex items-center justify-between px-4 py-3 bg-bg-subtle hover:bg-bg-subtle/80 transition-colors">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-primary" />
                <span className="font-medium text-sm">Intereses ({interestsList.length})</span>
              </div>
              {expandedSub === 'interests' ? <ChevronUp className="w-4 h-4 text-ink-muted" /> : <ChevronDown className="w-4 h-4 text-ink-muted" />}
            </button>
            {expandedSub === 'interests' && (
              <div className="p-4 space-y-3">
                {renderSubItems(interestsList, 'Interés', removeInterest)}
                {!showNewInterest ? (
                  <button type="button" onClick={() => setShowNewInterest(true)} className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors">
                    <PlusCircle className="w-4 h-4" /> Agregar interés
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <input className="admin-input text-sm flex-1" placeholder="Nombre del interés" value={newInterest} onChange={(e) => setNewInterest(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addInterest(); } }} />
                    <button type="button" onClick={addInterest} className="text-xs bg-primary text-white px-3 py-2 rounded-lg hover:bg-primary/90">Agregar</button>
                    <button type="button" onClick={() => setShowNewInterest(false)} className="text-xs text-ink-muted hover:text-ink px-2 py-2">Cancelar</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </CRUDModal>
    </div>
  );
}
