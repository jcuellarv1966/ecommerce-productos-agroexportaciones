import { Eye, Edit, Trash2, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useMemo } from 'react';

export default function DataTable({ columns, data, onEdit, onDelete, onView, actions = true, pageSize = 10 }) {
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  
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
  
  const totalPages = Math.ceil(filteredData.length / pageSize);
  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  
  return (
    <div className="space-y-6">
      {/* Search and Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-ink-soft" />
          </div>
          <input
            type="text"
            placeholder="Buscar en la tabla..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="admin-input pl-10"
          />
        </div>
        <div className="text-sm text-ink-muted whitespace-nowrap">
          {filteredData.length} {filteredData.length === 1 ? 'registro' : 'registros'}
        </div>
      </div>
      
      {/* Table Container */}
      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="admin-table min-w-full">
            <thead>
              <tr>
                {columns.map((col, idx) => (
                  <th key={idx} className="font-semibold">
                    {col.header}
                  </th>
                ))}
                {actions && <th className="text-right pr-6">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + (actions ? 1 : 0)} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-bg-subtle flex items-center justify-center">
                        <Search className="w-6 h-6 text-ink-soft" />
                      </div>
                      <p className="text-ink-muted">No se encontraron registros</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, rowIdx) => (
                  <tr key={row.id || rowIdx} className="group hover:bg-primary/5 transition-colors">
                    {columns.map((col, colIdx) => (
                      <td key={colIdx} className="py-4">
                        {col.render ? col.render(row) : (
                          col.accessor ? (typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor]) : ''
                        )}
                      </td>
                    ))}
                    {actions && (
                      <td className="text-right pr-6">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          {onView && (
                            <button 
                              onClick={() => onView(row)} 
                              className="p-2 rounded-lg hover:bg-primary/10 text-ink-muted hover:text-primary transition-all"
                              title="Ver"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          )}
                          {onEdit && (
                            <button 
                              onClick={() => onEdit(row)} 
                              className="p-2 rounded-lg hover:bg-primary/10 text-ink-muted hover:text-primary transition-all"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                          {onDelete && (
                            <button 
                              onClick={() => onDelete(row)} 
                              className="p-2 rounded-lg hover:bg-danger/10 text-ink-muted hover:text-danger transition-all"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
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
          <p className="text-sm text-ink-muted">
            Página {currentPage} de {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="admin-btn-ghost px-3 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="sr-only">Anterior</span>
            </button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${currentPage === page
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
              className="admin-btn-ghost px-3 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
              <span className="sr-only">Siguiente</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}