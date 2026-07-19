import { Eye, Edit, Trash2, Search, X, ChevronLeft, ChevronRight, ArrowUp, ArrowDown, ChevronsUpDown } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';

export default function DataTable({ columns, data, onEdit, onDelete, onView, actions = true, pageSize = 10 }) {
  const isMobile = useMediaQuery('(max-width: 639px)');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  
  const filteredData = useMemo(() => {
    if (!search) return data;
    const lower = search.toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const val = col.accessor ? (typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor]) : '';
        return String(val || '').toLowerCase().includes(lower);
      })
    );
  }, [data, search, columns]);
  
  const sortedData = useMemo(() => {
    if (sortConfig.key == null) return filteredData;
    const col = columns[sortConfig.key];
    if (!col) return filteredData;
    const dir = sortConfig.direction === 'asc' ? 1 : -1;
    return [...filteredData].sort((a, b) => {
      const av = col.accessor ? (typeof col.accessor === 'function' ? col.accessor(a) : a[col.accessor]) : '';
      const bv = col.accessor ? (typeof col.accessor === 'function' ? col.accessor(b) : b[col.accessor]) : '';
      return String(av ?? '').localeCompare(String(bv ?? ''), 'es', { sensitivity: 'base' }) * dir;
    });
  }, [filteredData, sortConfig, columns]);
  
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const paginatedData = sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function handleSort(idx) {
    if (!columns[idx]?.sortable) return;
    setCurrentPage(1);
    setSortConfig((prev) =>
      prev.key === idx
        ? { key: idx, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key: idx, direction: 'asc' }
    );
  }
  
  return (
    <div className="space-y-4">
      {/* Search and Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-ink-soft" />
          </div>
          <input
            type="text"
            placeholder="Buscar..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="admin-input pl-10 pr-8 text-sm"
          />
          {search && (
            <button
              onClick={() => { setSearch(''); setCurrentPage(1); }}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-ink-soft hover:text-ink transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="text-sm text-ink-muted whitespace-nowrap">
          {filteredData.length} {filteredData.length === 1 ? 'registro' : 'registros'}
        </div>
      </div>
      
      {/* Table Container */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="admin-table min-w-full text-sm">
            <thead>
              <tr>
                {columns.map((col, idx) => (
                  <th key={idx} className="font-semibold text-xs">
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(idx)}
                        className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                        title="Ordenar"
                      >
                        {col.header}
                        {sortConfig.key === idx ? (
                          sortConfig.direction === 'asc'
                            ? <ArrowUp className="w-3 h-3" />
                            : <ArrowDown className="w-3 h-3" />
                        ) : (
                          <ChevronsUpDown className="w-3 h-3 opacity-40" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                ))}
                {actions && <th className="text-right pr-4">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + (actions ? 1 : 0)} className="text-center py-8">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-10 h-10 rounded-full bg-bg-subtle flex items-center justify-center">
                        <Search className="w-5 h-5 text-ink-soft" />
                      </div>
                      <p className="text-ink-muted text-sm">No se encontraron registros</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, rowIdx) => (
                  <tr key={row.id || rowIdx} className="group hover:bg-primary/5 transition-colors">
                    {columns.map((col, colIdx) => (
                      <td key={colIdx} className="py-3">
                        {col.render ? col.render(row) : (
                          col.accessor ? (typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor]) : ''
                        )}
                      </td>
                    ))}
                    {actions && (
                      <td className="text-right pr-4">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          {onView && (
                            <button 
                              onClick={() => onView(row)} 
                              className="p-1.5 rounded-lg hover:bg-primary/10 text-ink-muted hover:text-primary transition-all"
                              title="Ver"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {onEdit && (
                            <button 
                              onClick={() => onEdit(row)} 
                              className="p-1.5 rounded-lg hover:bg-primary/10 text-ink-muted hover:text-primary transition-all"
                              title="Editar"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {onDelete && (
                            <button 
                              onClick={() => onDelete(row)} 
                              className="p-1.5 rounded-lg hover:bg-danger/10 text-ink-muted hover:text-danger transition-all"
                              title="Eliminar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-ink-muted">
            Página {currentPage} de {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="admin-btn-ghost px-2 py-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="sr-only">Anterior</span>
            </button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
              const page = startPage + i;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${currentPage === page
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-ink-muted hover:bg-bg-subtle hover:text-ink'
                  }`}
                >
                  {page}
                </button>
              );
            })}
            
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="admin-btn-ghost px-2 py-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="sr-only">Siguiente</span>
            </button>
          </div>
        </div>
      )}

      {/* Mobile card view */}
      {isMobile && (
        <div className="space-y-3 sm:hidden">
          {paginatedData.length === 0 ? (
            <div className="admin-card-subtle text-center py-10">
              <p className="text-ink-muted text-sm">No se encontraron registros</p>
            </div>
          ) : (
            paginatedData.map((row, rowIdx) => {
              const titleCol = columns[0];
              const subtitleCol = columns[1];
              const renderCell = (col) =>
                col.render ? col.render(row) : (
                  col.accessor ? (typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor]) : ''
                );
              return (
                <div key={row.id || rowIdx} className="admin-card-subtle animate-slide-up">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink truncate">
                        {titleCol ? renderCell(titleCol) : '—'}
                      </p>
                      {subtitleCol && (
                        <p className="text-xs text-ink-muted mt-0.5 truncate">
                          {renderCell(subtitleCol)}
                        </p>
                      )}
                    </div>
                    {actions && (
                      <div className="flex items-center gap-1 shrink-0">
                        {onView && (
                          <button onClick={() => onView(row)} aria-label="Ver" className="p-1.5 rounded-lg hover:bg-primary/10 text-ink-muted hover:text-primary transition-all">
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        {onEdit && (
                          <button onClick={() => onEdit(row)} aria-label="Editar" className="p-1.5 rounded-lg hover:bg-primary/10 text-ink-muted hover:text-primary transition-all">
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                        {onDelete && (
                          <button onClick={() => onDelete(row)} aria-label="Eliminar" className="p-1.5 rounded-lg hover:bg-danger/10 text-ink-muted hover:text-danger transition-all">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  {columns.slice(2).length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/50 pt-3">
                      {columns.slice(2).map((col, ci) => (
                        <div key={ci}>
                          <p className="text-2xs uppercase tracking-wide text-ink-soft">{col.header}</p>
                          <div className="text-xs text-ink mt-0.5">{renderCell(col)}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}