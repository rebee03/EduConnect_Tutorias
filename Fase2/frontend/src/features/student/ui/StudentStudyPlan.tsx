import { useState, useEffect } from 'react';
import {
  studentApi,
  type PlanEstudioDetalle,
  type PlanEstudioItem,
  type TipoRecurso
} from '../../../shared/api/student.api';
import { Button } from '../../../shared/ui/Button';
import {
  Calendar,
  User,
  GraduationCap,
  BadgeCheck,
  AlertCircle,
  FileText,
  Video,
  Globe,
  BookOpen,
  Download,
  Loader2,
  ExternalLink,
  BookMarked,
  Filter
} from 'lucide-react';
import { toast } from 'sonner';

interface StudentStudyPlanProps {
  initialSesionId?: number | null;
  onExplorarTutores?: () => void;
}

const getTipoRecursoBadge = (tipo: TipoRecurso) => {
  switch (tipo) {
    case 'Video':
      return {
        icon: <Video className="h-4 w-4" />,
        color: 'bg-red-50 text-red-700 border-red-200',
        dotColor: 'bg-red-500'
      };
    case 'PDF':
      return {
        icon: <FileText className="h-4 w-4" />,
        color: 'bg-rose-50 text-rose-700 border-rose-200',
        dotColor: 'bg-rose-500'
      };
    case 'Enlace':
      return {
        icon: <Globe className="h-4 w-4" />,
        color: 'bg-blue-50 text-blue-700 border-blue-200',
        dotColor: 'bg-blue-500'
      };
    case 'Texto':
    default:
      return {
        icon: <BookOpen className="h-4 w-4" />,
        color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotColor: 'bg-emerald-500'
      };
  }
};

export const StudentStudyPlan = ({ initialSesionId, onExplorarTutores }: StudentStudyPlanProps) => {
  const [planesLista, setPlanesLista] = useState<PlanEstudioItem[]>([]);
  const [planActivo, setPlanActivo] = useState<PlanEstudioDetalle | null>(null);
  const [sesionSeleccionadaId, setSesionSeleccionadaId] = useState<number | null>(initialSesionId || null);
  const [loading, setLoading] = useState(true);
  const [loadingDetalle, setLoadingDetalle] = useState(false);
  const [descargandoPdf, setDescargandoPdf] = useState(false);
  const [filtroTipo, setFiltroTipo] = useState<string>('todos');

  // Cargar lista general de planes del estudiante
  useEffect(() => {
    cargarPlanes();
  }, []);

  // Si cambia el initialSesionId desde props
  useEffect(() => {
    if (initialSesionId) {
      setSesionSeleccionadaId(initialSesionId);
    }
  }, [initialSesionId]);

  // Cargar el detalle cuando cambia la sesión seleccionada
  useEffect(() => {
    if (sesionSeleccionadaId) {
      cargarDetallePlan(sesionSeleccionadaId);
    }
  }, [sesionSeleccionadaId]);

  const cargarPlanes = async () => {
    try {
      setLoading(true);
      const planes = await studentApi.obtenerPlanesEstudio();
      setPlanesLista(planes);

      if (planes.length > 0) {
        // Si no hay sesión seleccionada o la que había no existe, usar la última activa (primera en la lista ordenada desc)
        const idACargar = initialSesionId && planes.some(p => p.sesion_id === initialSesionId)
          ? initialSesionId
          : planes[0].sesion_id;
        setSesionSeleccionadaId(idACargar);
      } else {
        setPlanActivo(null);
      }
    } catch (error) {
      toast.error('Error al cargar tus planes de estudio');
    } finally {
      setLoading(false);
    }
  };

  const cargarDetallePlan = async (sesionId: number) => {
    try {
      setLoadingDetalle(true);
      const data = await studentApi.obtenerPlanEstudioSesion(sesionId);
      setPlanActivo(data);
    } catch (error: any) {
      const mensaje = error?.response?.data?.error || 'No se pudo obtener el detalle del plan de estudio';
      toast.error(mensaje);
    } finally {
      setLoadingDetalle(false);
    }
  };

  const handleDescargarPdf = async () => {
    if (!planActivo) return;
    try {
      setDescargandoPdf(true);
      await studentApi.descargarPlanEstudioPdf(planActivo.sesion_id);
      toast.success('Constancia PDF descargada exitosamente');
    } catch (error) {
      toast.error('Error al descargar la constancia en PDF');
    } finally {
      setDescargandoPdf(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-12 flex flex-col items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[#2fa582] mb-4" />
        <h3 className="text-base font-semibold text-gray-800">Cargando tu plan de estudio...</h3>
        <p className="text-sm text-gray-500 mt-1">Consultando diagnósticos y recomendaciones de tus tutores</p>
      </div>
    );
  }

  // Estado vacío: el estudiante aún no cuenta con ningún plan de estudio registrado
  if (planesLista.length === 0 || !planActivo) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-10 text-center max-w-3xl mx-auto">
        <div className="w-16 h-16 bg-[#2fa582]/10 text-[#2fa582] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#2fa582]/20">
          <BookMarked className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No tienes planes de estudio aún</h2>
        <p className="text-gray-600 max-w-lg mx-auto mb-6 text-sm leading-relaxed">
          Tus planes de estudio estructurados se generarán automáticamente una vez que tus tutores
          completen tus sesiones de tutoría e identifiquen tus dificultades académicas y recursos sugeridos.
        </p>
        {onExplorarTutores && (
          <Button
            onClick={onExplorarTutores}
            className="!bg-[#2fa582] hover:!bg-[#217d62] text-white font-medium px-6 py-2.5 rounded-lg shadow-sm transition-all border-transparent"
          >
            Explorar Tutores Disponibles
          </Button>
        )}
      </div>
    );
  }

  // Filtrado de recursos por tipo
  const recursosFiltrados = planActivo.recursos.filter((r) => {
    if (filtroTipo === 'todos') return true;
    return r.tipo.toLowerCase() === filtroTipo.toLowerCase();
  });

  const conteoTipos = {
    todos: planActivo.recursos.length,
    Texto: planActivo.recursos.filter(r => r.tipo === 'Texto').length,
    Video: planActivo.recursos.filter(r => r.tipo === 'Video').length,
    PDF: planActivo.recursos.filter(r => r.tipo === 'PDF').length,
    Enlace: planActivo.recursos.filter(r => r.tipo === 'Enlace').length,
  };

  return (
    <div className="space-y-6">
      {/* Selector de Sesiones con Plan de Estudio (si hay más de 1 o para ver el historial de planes) */}
      {planesLista.length > 1 && (
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#2fa582]" />
              Sesiones con Plan de Estudio ({planesLista.length})
            </span>
            <span className="text-xs text-gray-400">Selecciona una tutoría para ver su diagnóstico</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {planesLista.map((item, index) => {
              const isSelected = item.sesion_id === sesionSeleccionadaId;
              const isUltima = index === 0;
              return (
                <button
                  key={item.plan_id}
                  onClick={() => setSesionSeleccionadaId(item.sesion_id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-2 whitespace-nowrap border ${isSelected
                    ? 'bg-[#2fa582] text-white border-[#2fa582] shadow-xs'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                    }`}
                >
                  <span>{item.fecha} — {item.materia}</span>
                  {isUltima && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-tight ${isSelected ? 'bg-white/20 text-white' : 'bg-[#2fa582]/15 text-[#1b634e]'
                      }`}>
                      Última Activa
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {loadingDetalle ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#2fa582] mx-auto mb-2" />
          <p className="text-sm text-gray-500">Cargando detalles de la sesión...</p>
        </div>
      ) : (
        <>
          {/* CRITERIO 1: Fecha de última sesión activa, Nombre completo del tutor, Especialidad y No. Identificación */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            {/* Banner Verde sólido sin gradiente (#2fa582) */}
            <div className="bg-[#2fa582] text-white p-6 sm:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 bg-black/15 text-white backdrop-blur-xs text-xs font-semibold px-3 py-1 rounded-full border border-white/20">
                      Plan de Estudio Personalizado
                    </span>
                    {planesLista.length > 0 && planesLista[0].sesion_id === planActivo.sesion_id && (
                      <span className="inline-flex items-center gap-1 bg-[#133e32] text-emerald-100 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-emerald-300/30">
                        Última Sesión Activa
                      </span>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Detalle del Plan de Estudio
                  </h1>
                  <p className="text-white/90 text-sm max-w-xl">
                    Diagnóstico académico estructurado por tu tutor para superar dificultades y potenciar tu aprendizaje.
                  </p>
                </div>

                <div className="shrink-0">
                  <Button
                    onClick={handleDescargarPdf}
                    disabled={descargandoPdf}
                    className="!bg-[#1c4477] hover:!bg-[#132f53] text-white font-semibold px-5 py-2.5 rounded-xl shadow-md border-0 transition-all flex items-center gap-2 text-sm w-full sm:w-auto justify-center"
                  >
                    {descargandoPdf ? (
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                    ) : (
                      <Download className="h-4 w-4 text-white" />
                    )}
                    <span>Descargar Constancia PDF</span>
                  </Button>
                </div>

              </div>
            </div>

            {/* Metadatos Estructurados del Tutor y la Sesión */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-200 bg-gray-50/70 border-b border-gray-200">

              {/* 1. Fecha de la sesión activa */}
              <div className="p-5 flex items-start gap-3.5">
                <div className="p-2.5 bg-emerald-100 text-[#1b634e] rounded-xl">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-gray-500 block">
                    Fecha de la Sesión
                  </span>
                  <p className="text-base font-bold text-gray-900 mt-0.5">
                    {planActivo.fecha}
                  </p>
                  <span className="text-[11px] text-gray-500">Sesión #{planActivo.sesion_id}</span>
                </div>
              </div>

              {/* 2. Nombre Completo del Tutor */}
              <div className="p-5 flex items-start gap-3.5">
                <div className="p-2.5 bg-teal-100 text-[#175241] rounded-xl">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-gray-500 block">
                    Tutor Asignado
                  </span>
                  <p className="text-base font-bold text-gray-900 mt-0.5">
                    {planActivo.tutor.nombre_completo}
                  </p>
                  <span className="text-[11px] text-gray-500">Docente / Tutor Certificado</span>
                </div>
              </div>

              {/* 3. Especialidad del Tutor */}
              <div className="p-5 flex items-start gap-3.5">
                <div className="p-2.5 bg-green-100 text-[#1f6b55] rounded-xl">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-gray-500 block">
                    Especialidad
                  </span>
                  <p className="text-base font-bold text-gray-900 mt-0.5">
                    {planActivo.tutor.especialidad}
                  </p>
                  <span className="text-[11px] text-[#217d62] font-medium">Área de Conocimiento</span>
                </div>
              </div>

              {/* 4. Número de Identificación del Tutor */}
              <div className="p-5 flex items-start gap-3.5">
                <div className="p-2.5 bg-[#2fa582]/20 text-[#175241] rounded-xl">
                  <BadgeCheck className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs font-medium uppercase tracking-wider text-gray-500 block">
                    No. Identificación
                  </span>
                  <p className="text-base font-bold text-gray-900 mt-0.5 font-mono">
                    {planActivo.tutor.numero_identificacion}
                  </p>
                  <span className="text-[11px] text-[#217d62] font-medium">Registro Acreditado</span>
                </div>
              </div>

            </div>
          </div>

          {/* CRITERIO 2: Descripción detallada de las dificultades identificadas en las tutorías */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-7 shadow-sm">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
              <div className="p-2 bg-amber-100 text-amber-800 rounded-lg">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Dificultades Identificadas en la Tutoría
                </h2>
                <p className="text-xs text-gray-500">
                  Temas complejos, vacíos conceptuales y aspectos a reforzar detectados por el tutor
                </p>
              </div>
            </div>

            <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-5 relative overflow-hidden">
              <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-amber-500"></div>
              <p className="text-sm sm:text-base text-gray-800 leading-relaxed font-normal whitespace-pre-wrap pl-2">
                {planActivo.dificultades}
              </p>
            </div>
          </div>

          {/* CRITERIO 3: Listado estructurado de recursos recomendados indicando nombre, tipo y descripción de uso */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-7 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-gray-900">
                    Recursos Recomendados
                  </h2>
                  <span className="bg-[#2fa582]/15 text-[#175241] text-xs font-semibold px-2.5 py-0.5 rounded-full">
                    {planActivo.recursos.length} {planActivo.recursos.length === 1 ? 'recurso' : 'recursos'}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Material de apoyo estructurado por tipo con orientaciones pedagógicas de estudio
                </p>
              </div>

              {/* Filtro por tipo de recurso */}
              <div className="flex items-center gap-1.5 overflow-x-auto bg-gray-100 p-1 rounded-lg">
                <span className="text-xs text-gray-400 px-2 flex items-center gap-1">
                  <Filter className="h-3 w-3" />
                </span>
                {(['todos', 'Texto', 'Video', 'PDF', 'Enlace'] as const).map((t) => {
                  const label = t === 'todos' ? 'Todos' : t;
                  const count = conteoTipos[t as keyof typeof conteoTipos] ?? 0;
                  const isActivo = filtroTipo === t;
                  return (
                    <button
                      key={t}
                      onClick={() => setFiltroTipo(t)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 ${isActivo
                        ? 'bg-white text-[#175241] shadow-xs font-semibold'
                        : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                      {label}
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isActivo ? 'bg-[#2fa582]/20 text-[#175241]' : 'bg-gray-200 text-gray-600'
                        }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Listado Estructurado */}
            {recursosFiltrados.length === 0 ? (
              <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-700">No hay recursos de tipo "{filtroTipo}"</p>
                <p className="text-xs text-gray-400 mt-1">Selecciona otro filtro para visualizar otros recursos recomendados.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recursosFiltrados.map((recurso, index) => {
                  const badge = getTipoRecursoBadge(recurso.tipo);
                  const isUrl = recurso.nombre.startsWith('http://') || recurso.nombre.startsWith('https://') ||
                    recurso.descripcion.includes('http://') || recurso.descripcion.includes('https://');

                  return (
                    <div
                      key={index}
                      className="border border-gray-200 rounded-xl p-5 hover:border-[#2fa582]/50 hover:shadow-xs transition-all bg-white flex flex-col justify-between group"
                    >
                      <div className="space-y-3">
                        {/* Cabecera del recurso: Tipo Badge & Orden */}
                        <div className="flex items-center justify-between gap-2">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${badge.color}`}>
                            {badge.icon}
                            <span>{recurso.tipo}</span>
                          </span>
                          <span className="text-[11px] font-mono text-gray-400">
                            Recurso #{index + 1}
                          </span>
                        </div>

                        {/* Nombre del Recurso */}
                        <h3 className="text-base font-bold text-gray-900 group-hover:text-[#217d62] transition-colors">
                          {recurso.nombre}
                        </h3>

                        {/* Descripción de Uso Específica */}
                        <div className="bg-gray-50/80 rounded-lg p-3 border border-gray-100">
                          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                            Instrucciones y Modo de Uso:
                          </span>
                          <p className="text-sm text-gray-700 leading-relaxed">
                            {recurso.descripcion}
                          </p>
                        </div>
                      </div>

                      {/* Footer interactivo para links o lectura */}
                      <div className="pt-3 mt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <span className={`w-2 h-2 rounded-full ${badge.dotColor}`}></span>
                          Tipo: {recurso.tipo}
                        </span>

                        {recurso.tipo === 'Enlace' && isUrl && (
                          <a
                            href={
                              recurso.nombre.startsWith('http')
                                ? recurso.nombre
                                : recurso.descripcion.match(/https?:\/\/[^\s]+/)?.[0] || '#'
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#2fa582] hover:text-[#217d62] font-semibold"
                          >
                            <span>Abrir enlace</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
