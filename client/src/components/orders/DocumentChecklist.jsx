import { FileText, CheckCircle2, Circle } from 'lucide-react';
import { INCOTERM_DOCS, DOC_LABELS } from '../../services/cartService';

export default function DocumentChecklist({ incoterm, generatedDocs = [] }) {
  const requiredDocs = INCOTERM_DOCS[incoterm] || INCOTERM_DOCS['FOB'] || [];
  const generatedTypes = generatedDocs.map(d => d.doc_type);

  return (
    <div className="card p-4">
      <h3 className="text-sm font-semibold text-ink mb-3 flex items-center gap-2">
        <FileText className="h-4 w-4 text-primary" />
        Documentos requeridos ({incoterm})
      </h3>
      <div className="space-y-2">
        {requiredDocs.map(docType => {
          const isGenerated = generatedTypes.includes(docType);
          return (
            <div key={docType} className="flex items-center gap-2 text-sm">
              {isGenerated ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              ) : (
                <Circle className="h-4 w-4 text-ink-muted/40 shrink-0" />
              )}
              <span className={isGenerated ? 'text-ink' : 'text-ink-muted'}>
                {DOC_LABELS[docType] || docType}
              </span>
              {isGenerated && (
                <span className="text-xs text-emerald-600 font-medium">Generado</span>
              )}
            </div>
          );
        })}
      </div>
      {requiredDocs.length === 0 && (
        <p className="text-xs text-ink-muted">No hay documentos específicos para este Incoterm.</p>
      )}
    </div>
  );
}
