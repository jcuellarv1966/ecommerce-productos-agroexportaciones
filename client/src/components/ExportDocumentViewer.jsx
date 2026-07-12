import { useState } from 'react';
import { FileText, Download, Loader2, Eye, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '../lib/supabase';
import { formatDate } from '../utils/format';

const DOC_TYPE_LABELS = {
  commercial_invoice: 'Factura Comercial',
  packing_list: 'Packing List',
  certificate_of_origin: 'Certificado de Origen',
  phytosanitary: 'Certificado Fitosanitario',
  bill_of_lading: 'Conocimiento de Embarque',
};

export default function ExportDocumentViewer({ orderId, documents = [] }) {
  const [generating, setGenerating] = useState(null);

  const handleGenerate = async (docType) => {
    setGenerating(docType);
    try {
      const functionsUrl = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
      const { data: { session } } = await supabase.auth.getSession();

      const response = await fetch(`${functionsUrl}/generate-document`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ orderId, docType }),
      });

      if (!response.ok) {
        const err = await response.text();
        throw new Error(err);
      }

      const result = await response.json();
      if (result.url) {
        window.open(result.url, '_blank');
      }
    } catch (err) {
        toast.error('Error al generar el documento');
    } finally {
      setGenerating(null);
    }
  };

  if (documents.length === 0 && !generating) {
    return (
      <div className="text-center py-4">
        <FileText className="h-8 w-8 text-ink-muted/30 mx-auto mb-2" />
        <p className="text-xs text-ink-muted">Aún no hay documentos generados.</p>
        <div className="flex gap-2 justify-center mt-3">
          <button
            onClick={() => handleGenerate('commercial_invoice')}
            disabled={generating}
            className="btn-secondary text-xs flex items-center gap-1"
          >
            {generating === 'commercial_invoice' ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileText className="h-3 w-3" />}
            Generar Factura
          </button>
          <button
            onClick={() => handleGenerate('packing_list')}
            disabled={generating}
            className="btn-secondary text-xs flex items-center gap-1"
          >
            {generating === 'packing_list' ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileText className="h-3 w-3" />}
            Generar Packing List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {documents.map(doc => (
        <div key={doc.id} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            <div>
              <p className="text-sm font-medium text-ink">{DOC_TYPE_LABELS[doc.doc_type] || doc.doc_type}</p>
              <p className="text-xs text-ink-muted">
                {doc.status} · {doc.generated_at ? formatDate(doc.generated_at) : ''}
              </p>
            </div>
          </div>
          {doc.file_url && (
            <a
              href={doc.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-xs flex items-center gap-1"
            >
              <Eye className="h-3 w-3" /> Ver
            </a>
          )}
        </div>
      ))}

      <div className="flex gap-2 pt-2">
        {!documents.find(d => d.doc_type === 'commercial_invoice') && (
          <button
            onClick={() => handleGenerate('commercial_invoice')}
            disabled={generating}
            className="btn-secondary text-xs flex items-center gap-1"
          >
            {generating === 'commercial_invoice' ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileText className="h-3 w-3" />}
            Generar Factura
          </button>
        )}
        {!documents.find(d => d.doc_type === 'packing_list') && (
          <button
            onClick={() => handleGenerate('packing_list')}
            disabled={generating}
            className="btn-secondary text-xs flex items-center gap-1"
          >
            {generating === 'packing_list' ? <Loader2 className="h-3 w-3 animate-spin" /> : <FileText className="h-3 w-3" />}
            Generar Packing List
          </button>
        )}
      </div>
    </div>
  );
}
