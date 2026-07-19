import { useState, useRef } from 'react';
import { Database, Download, Upload, AlertTriangle, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';

const ADMIN_TABLES = [
  'producers', 'products', 'product_producers',
  'certifications', 'product_certifications', 'producer_certifications',
  'inquiries', 'events', 'documents', 'news',
  'sector_partnerships', 'team_members',
  'profiles', 'categories', 'market_indicators', 'market_transactions',
  'weekly_quotes', 'product_images',
];

const SCHEMA_ONLY_TABLES = ['profiles'];

export default function SetupPage() {
  const { dark } = useTheme();
  const [tab, setTab] = useState('backup');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  function clearResult() {
    setResult(null);
    setError(null);
  }

  async function handleBackup() {
    setLoading(true);
    clearResult();
    try {
      const backup = {};
      for (const table of ADMIN_TABLES) {
        const { data, error: err } = await supabase.from(table).select('*');
        if (err && err.code !== 'PGRST116') {
          if (err.code === '42P01') continue;
          console.warn(`Skip ${table}:`, err.message);
          continue;
        }
        backup[table] = data || [];
      }
      backup._meta = {
        exportedAt: new Date().toISOString(),
        version: '1.0',
        source: 'admin-agroancash',
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-agroancash-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setResult(`Backup exportado exitosamente (${Object.keys(backup).length - 1} tablas respaldadas).`);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.name.endsWith('.json')) {
      setError('El archivo debe tener extensión .json');
      e.target.value = '';
      return;
    }

    setLoading(true);
    clearResult();
    try {
      const text = await file.text();
      const backup = JSON.parse(text);
      if (!backup._meta) {
        setError('Formato inválido: no se encontró metadato _meta en el JSON.');
        return;
      }

      let count = 0;
      for (const table of ADMIN_TABLES) {
        const rows = backup[table];
        if (!Array.isArray(rows) || rows.length === 0) continue;

        if (table === 'profiles') {
          for (const row of rows) {
            const { error: upsertErr } = await supabase.from(table).upsert(row, { onConflict: 'id' });
            if (upsertErr) console.warn(`Upsert ${table} ${row.id}:`, upsertErr.message);
            else count++;
          }
        } else {
          const { error: insErr } = await supabase.from(table).insert(rows, { onConflict: 'id', ignoreDuplicates: true });
          if (insErr) {
            if (insErr.code === '23505') {
              for (const row of rows) {
                const { error: uErr } = await supabase.from(table).upsert(row, { onConflict: 'id' });
                if (!uErr) count++;
              }
            } else {
              console.warn(`Insert ${table}:`, insErr.message);
            }
          } else {
            count += rows.length;
          }
        }
      }
      setResult(`Importación completada: ${count} registros restaurados.`);
      e.target.value = '';
    } catch (e) {
      setError(e.message || 'Error al procesar el archivo JSON');
      e.target.value = '';
    } finally {
      setLoading(false);
    }
  }

  async function handleReset() {
    const confirmed = window.confirm(
      '⚠️ ¿ESTÁS SEGURO?\n\nEsta acción eliminará TODOS los registros de todas las tablas de la base de datos y las dejará vacías.\n\nLos esquemas, tipos, políticas y funciones NO se verán afectados. Solo se eliminarán los datos.\n\nEsta operación NO se puede deshacer.'
    );
    if (!confirmed) return;

    const secondConfirm = window.prompt(
      'ESCRIBE "CONFIRMAR" para eliminar todos los datos:'
    );
    if (secondConfirm !== 'CONFIRMAR') {
      setError('Operación cancelada: no se escribió "CONFIRMAR" correctamente.');
      return;
    }

    setLoading(true);
    clearResult();
    try {
      const deleteOrder = ADMIN_TABLES.toReversed();
      let deleted = 0;
      for (const table of deleteOrder) {
        const { error: err, count } = await supabase.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
        if (err) {
          if (err.code === '42P01') continue;
          console.warn(`Delete ${table}:`, err.message);
        }
      }

      for (const table of deleteOrder) {
        const { count, error: err } = await supabase.from(table).select('*', { count: 'exact', head: true });
        if (!err) deleted += count || 0;
      }

      setResult(`Base de datos reinicializada. Registros restantes: ${deleted} (debería ser 0).`);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const tabs = [
    { id: 'backup', label: 'Respaldo / Exportar', icon: Download },
    { id: 'import', label: 'Importar JSON', icon: Upload },
    { id: 'reset', label: 'Resetear BD', icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-ink flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Database className="w-4 h-4 text-primary" />
            </div>
            Configuración
          </h1>
          <p className="text-ink-muted text-sm mt-1">Gestión de base de datos y respaldos</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); clearResult(); }}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all ${
                tab === t.id
                  ? 'text-primary border-b-2 border-primary bg-primary/5'
                  : 'text-ink-muted hover:text-ink hover:bg-bg-subtle'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Result / Error */}
      {result && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-success/5 border border-success/20 text-success text-sm">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          {result}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-danger/5 border border-danger/20 text-danger text-sm">
          <XCircle className="w-5 h-5 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Tab: Backup */}
      {tab === 'backup' && (
        <div className="admin-card">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Database className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-ink">Respaldo de Base de Datos</h2>
              <p className="text-sm text-ink-muted">Exporta todas las tablas del sistema a un archivo JSON descargable.</p>
            </div>
          </div>

          <div className="bg-bg-subtle rounded-xl p-4 mb-6">
            <p className="text-sm text-ink-muted font-medium mb-2">Tablas incluidas en el respaldo:</p>
            <div className="flex flex-wrap gap-1.5">
              {ADMIN_TABLES.map((t) => (
                <span key={t} className="text-xs bg-white dark:bg-gray-800 text-ink dark:text-gray-100 px-2.5 py-1 rounded-lg border border-border dark:border-gray-700 font-medium">{t}</span>
              ))}
            </div>
          </div>

          <button
            onClick={handleBackup}
            disabled={loading}
            className="admin-btn-primary"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Exportando...</>
            ) : (
              <><Download className="w-4 h-4" /> Descargar Backup JSON</>
            )}
          </button>
        </div>
      )}

      {/* Tab: Import */}
      {tab === 'import' && (
        <div className="admin-card">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center">
              <Upload className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-ink">Importar / Restaurar</h2>
              <p className="text-sm text-ink-muted">Selecciona un archivo JSON de backup para restaurar los datos en la base de datos.</p>
            </div>
          </div>

          <div className="bg-warning/5 border border-warning/20 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-warning mt-0.5 flex-shrink-0" />
              <div className="text-sm text-ink-muted">
                <p className="font-medium text-warning mb-1">Precaución</p>
                <p>La importación insertará o actualizará registros existentes. Si ya hay datos pueden duplicarse si los IDs no coinciden.</p>
              </div>
            </div>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
              disabled={loading}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="admin-btn-primary"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Importando...</>
              ) : (
                <><Upload className="w-4 h-4" /> Seleccionar archivo JSON</>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Tab: Reset */}
      {tab === 'reset' && (
        <div className="admin-card border-danger/30">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-danger/10 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-danger" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-ink">Reinicializar Base de Datos</h2>
              <p className="text-sm text-ink-muted">Elimina todos los registros de todas las tablas y las deja vacías.</p>
            </div>
          </div>

          <div className="bg-danger/5 border border-danger/20 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-danger mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-danger mb-1">⚠️ Operación irreversible</p>
                <ul className="list-disc list-inside text-ink-muted space-y-1">
                  <li>Se eliminarán <strong>TODOS</strong> los registros de todas las tablas</li>
                  <li>Los esquemas, tipos ENUM, políticas RLS y funciones se conservan</li>
                  <li>Los usuarios de autenticación (auth.users) NO se eliminan</li>
                  <li>Después del reset puedes importar un backup para restaurar los datos</li>
                </ul>
              </div>
            </div>
          </div>

          <button
            onClick={handleReset}
            disabled={loading}
            className="admin-btn-danger !bg-danger/10 !text-danger !border-danger/30 hover:!bg-danger/20"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Eliminando datos...</>
            ) : (
              <><AlertTriangle className="w-4 h-4" /> Reinicializar Base de Datos</>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
