import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, FileText, Calendar, User, Building2, Tag, Download, FileCheck, ExternalLink } from 'lucide-react';
import { getDocumentById } from '../backend';

export default function DocumentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchDocument() {
      try {
        setLoading(true);
        const result = await getDocumentById(id);

        if (result.data) {
          setDocument(result.data);
        } else {
          setError('Documento no encontrado');
        }
      } catch (err) {
        console.error('Error al cargar el documento:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchDocument();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="container-page py-20 text-center flex flex-col items-center justify-center min-h-[50vh]">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
        <p className="mt-4 text-ink-muted">Cargando detalles del documento...</p>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="container-page py-20 text-center min-h-[50vh] flex flex-col items-center justify-center">
        <AlertCircle className="h-12 w-12 text-danger mb-4 opacity-80" />
        <h1 className="text-2xl font-display font-bold text-ink mb-2">Documento no encontrado</h1>
        <p className="text-ink-muted mb-6">No pudimos encontrar la información de este documento.</p>
        <Link to="/about#documentos" className="btn-primary">Volver a Documentos</Link>
      </div>
    );
  }

  return (
    <div className="bg-cream animate-fade-in pb-16">
      <article className="container-page py-8 md:py-12 max-w-4xl">
        <button onClick={() => navigate('/about#documentos')} className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Volver a Documentos
        </button>

        <div className="bg-white rounded-2xl border border-line p-8 md:p-10 shadow-soft">
          <div className="flex items-start gap-4 mb-8">
            <div className="w-14 h-14 rounded-xl bg-primary-50 text-primary flex items-center justify-center shrink-0">
              <FileText className="h-7 w-7" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="badge-primary inline-flex items-center gap-1.5">
                  <Tag className="h-3 w-3" /> {document.type}
                </span>
                <span className="text-xs text-ink-soft font-mono bg-stone-100 px-2 py-0.5 rounded">
                  {document.code}
                </span>
              </div>
              <h1 className="font-display font-bold text-3xl md:text-4xl text-ink leading-tight mb-3">
                {document.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-ink-muted">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" /> Publicado: <span className="font-medium text-ink">{document.date}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <User className="h-4 w-4" /> Autor: <span className="font-medium text-ink">SENASA - Dirección de Sanidad Vegetal</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 className="h-4 w-4" /> Categoría: <span className="font-medium text-ink">{document.type}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="prose prose-stone max-w-none text-ink leading-relaxed mb-8">
            <h2 className="font-display font-bold text-2xl text-ink mb-4">Descripción y alcance</h2>
            <p className="text-base leading-relaxed mb-4">
              Este documento forma parte de la <strong>Campaña Fitosanitaria SENASA 2026</strong> y establece los requisitos y procedimientos obligatorios para la exportación de productos vegetales peruanos. La campaña implementa medidas fitosanitarias actualizadas en coordinación con el Ministerio de Desarrollo Agrario y Riego (MIDAGRI) para garantizar el acceso a mercados internacionales.
            </p>
            <p className="text-base leading-relaxed mb-4">
              El {document.type.toLowerCase()} <strong>{document.code}</strong> regula aspectos específicos del proceso de exportación, desde la certificación de lugares de producción hasta el empaque y almacenamiento, con el objetivo de prevenir la entrada de plagas y enfermedades cuarentenarias en los mercados de destino.
            </p>
            <p className="text-base leading-relaxed mb-4">
              Este documento es de cumplimiento obligatorio para todos los productores, empacadoras y exportadores de productos agrícolas peruanos que deseen acceder a mercados regulados, especialmente en América del Norte, Europa y Asia-Pacífico. Su implementación está alineada con los estándares internacionales del Instituto Internacional de Medidas Fitosanitarias (ISPM).
            </p>

            <h2 className="font-display font-bold text-2xl text-ink mb-4 mt-8">Contenido principal</h2>
            {document.type === 'Protocolo MIP' && (
              <div>
                <p className="text-base leading-relaxed mb-3">
                  <strong>Enfoque principal:</strong> Establece los lineamientos generales para el Manejo Integrado de Plagas (MIP) en lugares de producción, transporte y centros de empaque. Incluye procedimientos para la evaluación de riesgos, monitoreo y control de plagas.
                </p>
                <p className="text-base leading-relaxed mb-3">
                  <strong>Ámbito de aplicación:</strong> Aplica a todos los productos vegetales frescos destinados a la exportación, incluyendo frutas, hortalizas y hierbas aromáticas.
                </p>
                <p className="text-base leading-relaxed mb-3">
                  <strong>Procedimientos clave:</strong>
                </p>
                <ul className="list-disc pl-5 space-y-2 text-sm">
                  <li>Evaluación de plagas reguladas y no reguladas en lugares de producción</li>
                  <li>Implementación de medidas de control cultural, biológico y químico</li>
                  <li>Monitoreo continuo de plagas y enfermedades</li>
                  <li>Documentación de todas las actividades de manejo de plagas</li>
                  <li>Inspecciones periódicas por personal autorizado</li>
                </ul>
              </div>
            )}

            {document.type === 'Formato SENASA' && (
              <div>
                <p className="text-base leading-relaxed mb-3">
                  <strong>Propósito:</strong> Proporciona formatos estandarizados para la declaración jurada de cumplimiento de medidas fitosanitarias por parte de los productores y exportadores.
                </p>
                <p className="text-base leading-relaxed mb-3">
                  <strong>Formatos incluidos:</strong>
                </p>
                <ul className="list-disc pl-5 space-y-2 text-sm">
                  <li>Declaración Jurada de cumplimiento MIP por el productor</li>
                  <li>Registro de Manejo Fitosanitario del lugar de producción</li>
                  <li>Formato de evaluación de plagas para certificación de lugar de producción</li>
                  <li>Formato de supervisión de procesos de certificación fitosanitaria</li>
                </ul>
              </div>
            )}

            {document.type === 'Reglamento' && (
              <div>
                <p className="text-base leading-relaxed mb-3">
                  <strong>Marco regulatorio:</strong> Establece las normas y procedimientos generales para la aplicación de medidas fitosanitarias en la exportación de productos vegetales.
                </p>
                <p className="text-base leading-relaxed mb-3">
                  <strong>Disposiciones clave:</strong>
                </p>
                <ul className="list-disc pl-5 space-y-2 text-sm">
                  <li>Autoridad competente para la aplicación de medidas fitosanitarias</li>
                  <li>Procedimientos para la suspensión y cancelación de certificaciones</li>
                  <li>Reglas para la inspección fitosanitaria de envíos de exportación</li>
                  <li>Normas para el tratamiento hidrotérmico y de frío</li>
                  <li>Procedimientos para la calificación de personas naturales y jurídicas</li>
                </ul>
              </div>
            )}

            {document.type === 'Procedimiento' && (
              <div>
                <p className="text-base leading-relaxed mb-3">
                  <strong>Enfoque integral:</strong> Proporciona un procedimiento unificado que cubre todos los aspectos del proceso de exportación de productos vegetales, desde la certificación hasta la entrega final en el mercado de destino.
                </p>
                <p className="text-base leading-relaxed mb-3">
                  <strong>Componentes principales:</strong>
                </p>
                <ul className="list-disc pl-5 space-y-2 text-sm">
                  <li>Certificación de lugares de producción y empacadoras</li>
                  <li>Tratamientos fitosanitarios (frío, hidrotérmico, fumigación, irradiación)</li>
                  <li>Inspección y verificación de plagas</li>
                  <li>Empaque y almacenamiento adecuado</li>
                  <li>Supervisión de procesos de certificación</li>
                  <li>Evaluación de perfiles de riesgo para exportación</li>
                </ul>
              </div>
            )}

            <h2 className="font-display font-bold text-2xl text-ink mb-4 mt-8">Impacto y beneficios</h2>
            <p className="text-base leading-relaxed mb-4">
              La implementación efectiva de este documento permite a los exportadores peruanos:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm mb-6">
              <li>Acceder a mercados internacionales con mayores garantías de calidad fitosanitaria</li>
              <li>Reducir barreras técnicas al comercio mediante el cumplimiento de estándares reconocidos</li>
              <li>Mejorar la competitividad de los productos agrícolas peruanos en el exterior</li>
              <li>Facilitar la trazabilidad y transparencia en toda la cadena de exportación</li>
              <li>Evitar sanciones y restricciones impuestas por países de destino</li>
            </ul>

            <h2 className="font-display font-bold text-2xl text-ink mb-4 mt-8">Recursos adicionales</h2>
            <p className="text-base leading-relaxed mb-4">
              Para la implementación completa de este documento, están disponibles los siguientes recursos de apoyo:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm mb-6">
              <li><strong>Guías operativas:</strong> Manuales detallados con procedimientos paso a paso</li>
              <li><strong>Formularios:</strong> Documentos descargables para completar y presentar</li>
              <li><strong>Listas de verificación:</strong> Checklists para autoevaluación de cumplimiento</li>
              <li><strong>Capacitaciones:</strong> Cursos y talleres sobre aplicación de medidas fitosanitarias</li>
              <li><strong>Consultas técnicas:</strong> Soporte especializado para casos específicos</li>
            </ul>
          </div>

          <div className="border-t border-line pt-8 mt-8">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
              <div className="flex items-center gap-2 text-sm text-ink-muted">
                <FileCheck className="h-4 w-4" /> Última actualización: <span className="font-medium text-ink">12 de mayo de 2026</span>
              </div>
              {document.file_url ? (
                <a
                  href={document.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center gap-2"
                >
                  <Download className="h-4 w-4" /> Descargar documento
                </a>
              ) : (
                <span className="text-sm text-ink-muted italic">Documento no disponible para descarga</span>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
