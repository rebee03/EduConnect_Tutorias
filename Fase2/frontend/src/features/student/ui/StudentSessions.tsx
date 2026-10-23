import { useState, useEffect } from 'react';
import { studentApi, type SesionEstudiante } from '../../../shared/api/student.api';
import { Button } from '../../../shared/ui/Button';
import { StarRating } from '../../../shared/ui/StarRating';
import { ModalCalificarSesion } from './ModalCalificarSesion';
import { ModalReportarTutor } from './ModalReportarTutor';
import { Calendar, Clock, BookOpen, Loader2, XCircle, AlertTriangle, FileText, Star, MapPin, CheckCircle2, MessageSquare, Video, Flag, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';

const formatearFechaSesion = (fechaStr: string) => {
  if (!fechaStr) return '';
  const fechaLimpia = fechaStr.split('T')[0];
  const [year, month, day] = fechaLimpia.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const getEtiquetaRelativa = (fechaStr: string, estado: string) => {
  if (!fechaStr || estado !== 'pendiente') return null;
  const fechaLimpia = fechaStr.split('T')[0];
  const [year, month, day] = fechaLimpia.split('-').map(Number);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const sesionDate = new Date(year, month - 1, day);
  sesionDate.setHours(0, 0, 0, 0);

  const diffDias = Math.round((sesionDate.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDias === 0) return { texto: '¡Hoy!', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold' };
  if (diffDias === 1) return { texto: 'Mañana', badgeClass: 'bg-blue-100 text-blue-800 border-blue-300 font-semibold' };
  if (diffDias > 1 && diffDias <= 7) return { texto: `En ${diffDias} días`, badgeClass: 'bg-amber-100 text-amber-800 border-amber-300 font-medium' };
  if (diffDias < 0) return { texto: 'Fecha pasada', badgeClass: 'bg-gray-100 text-gray-600 border-gray-200' };
  return null;
};

const esModalidadOnline = (direccion: string) => {
  if (!direccion) return false;
  const lower = direccion.toLowerCase();
  return lower.includes('online') || lower.includes('virtual') || lower.includes('zoom') || lower.includes('meet') || lower.includes('teams');
};

const getEstadoBadge = (estado: string) => {
  switch (estado) {
    case 'pendiente':
      return {
        texto: 'Activa / Pendiente',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
        dotClass: 'bg-amber-500 animate-pulse'
      };
    case 'atendida':
      return {
        texto: 'Atendida',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dotClass: 'bg-emerald-500'
      };
    case 'cancelada_estudiante':
      return {
        texto: 'Cancelada por ti',
        badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
        dotClass: 'bg-rose-500'
      };
    case 'cancelada_tutor':
      return {
        texto: 'Cancelada por el tutor',
        badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
        dotClass: 'bg-rose-500'
      };
    default:
      return {
        texto: estado.replace('_', ' ').toUpperCase(),
        badgeClass: 'bg-gray-50 text-gray-800 border-gray-200',
        dotClass: 'bg-gray-500'
      };
  }
};

interface StudentSessionsProps {
  onVerPlan?: (sesionId: number) => void;
  onCalificacionRealizada?: () => void;
}

export const StudentSessions = ({ onVerPlan, onCalificacionRealizada }: StudentSessionsProps) => {
  const [sesiones, setSesiones] = useState<SesionEstudiante[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'activas' | 'historial'>('activas');

  const [sesionActiva, setSesionActiva] = useState<SesionEstudiante | null>(null);
  const [modalCancelar, setModalCancelar] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Estados para modal de calificación (Fase 2)
  const [sesionACalificar, setSesionACalificar] = useState<SesionEstudiante | null>(null);
  const [modalCalificar, setModalCalificar] = useState(false);

  // Estados para modal de reporte de tutor (Fase 2)
  const [sesionAReportar, setSesionAReportar] = useState<SesionEstudiante | null>(null);
  const [modalReportar, setModalReportar] = useState(false);

  useEffect(() => {
    cargarSesiones();
  }, []);

  const cargarSesiones = async () => {
    try {
      setLoading(true);
      const data = await studentApi.obtenerMisSesiones();
      setSesiones(data || []);
    } catch (error: any) {
      toast.error('Error al cargar tus sesiones');
    } finally {
      setLoading(false);
    }
  };

  const confirmarCancelacion = async () => {
    if (!sesionActiva) return;
    try {
      setIsProcessing(true);
      await studentApi.cancelarSesion(sesionActiva.id);
      toast.success('Sesión cancelada exitosamente');
      setModalCancelar(false);
      cargarSesiones();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al cancelar la sesión');
    } finally {
      setIsProcessing(false);
    }
  };

  const sesionesFiltradas = sesiones.filter(s =>
    tab === 'activas' ? s.estado === 'pendiente' : s.estado !== 'pendiente'
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
        <p className="text-sm text-gray-600">Cargando tus sesiones...</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200/80 rounded-2xl shadow-sm p-5 md:p-8">

      {/* Pestañas de Navegación con Badges de Conteo */}
      <div className="flex border-b border-gray-200 mb-6 gap-2">
        <button
          onClick={() => setTab('activas')}
          className={`pb-3.5 px-4 text-sm font-semibold transition-all flex items-center gap-2 border-b-2 ${tab === 'activas'
            ? 'border-[#2fa582] text-[#217d62]'
            : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
        >
          <Clock className="h-4 w-4" />
          <span>Sesiones Activas</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${tab === 'activas' ? 'bg-[#2fa582]/15 text-[#1b634e] font-bold' : 'bg-gray-100 text-gray-600'
            }`}>
            {sesiones.filter(s => s.estado === 'pendiente').length}
          </span>
        </button>
        <button
          data-cy="btn-historial-sesiones"
          onClick={() => setTab('historial')}
          className={`pb-3.5 px-4 text-sm font-semibold transition-all flex items-center gap-2 border-b-2 ${tab === 'historial'
            ? 'border-[#2fa582] text-[#217d62]'
            : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
        >
          <Calendar className="h-4 w-4" />
          <span>Historial de Sesiones</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${tab === 'historial' ? 'bg-[#2fa582]/15 text-[#1b634e] font-bold' : 'bg-gray-100 text-gray-600'
            }`}>
            {sesiones.filter(s => s.estado !== 'pendiente').length}
          </span>
        </button>
      </div>

      {sesionesFiltradas.length === 0 ? (
        <div className="text-center py-12 px-4 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3.5 text-gray-400">
            <Calendar className="h-7 w-7" />
          </div>
          <h3 className="text-base font-bold text-gray-800 mb-1">
            No hay sesiones {tab === 'activas' ? 'activas' : 'en el historial'}
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            {tab === 'activas'
              ? 'Las tutorías que programes aparecerán aquí hasta que sean atendidas.'
              : 'Aquí verás el historial de tus tutorías completadas y podrás valorar la atención recibida.'}
          </p>
        </div>
      ) : (
        <div data-cy="historial-sesiones" className="space-y-5 md:space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {sesionesFiltradas.map((sesion) => {
            const isAtendida = sesion.estado === 'atendida';
            const isPendiente = sesion.estado === 'pendiente';
            const isCancelada = sesion.estado.startsWith('cancelada');
            const estadoInfo = getEstadoBadge(sesion.estado);
            const etiquetaRelativa = getEtiquetaRelativa(sesion.fecha, sesion.estado);
            const esOnline = esModalidadOnline(sesion.tutor.direccion_tutoria);

            return (
              <div
                key={sesion.id}
                className="group relative bg-white rounded-2xl border border-gray-200 hover:border-[#2fa582] hover:shadow-xs transition-all duration-200 p-5 md:p-6 animate-in fade-in duration-200"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">

                  {/* Bloque Izquierdo / Central: Información de la Sesión */}
                  <div className="flex-1 space-y-3.5">

                    {/* Header de la tarjeta */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {/* Foto real del tutor o avatar con iniciales con estilo del login (#1c4477) */}
                        {sesion.tutor.foto_url ? (
                          <img
                            src={`http://3.147.239.181:4000/${sesion.tutor.foto_url}`}
                            alt={`${sesion.tutor.nombre} ${sesion.tutor.apellido}`}
                            className="w-12 h-12 rounded-full object-cover border-2 border-[#1c4477] shadow-xs shrink-0 ring-2 ring-[#1c4477]/20"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-linear-to-br from-[#1c4477] to-[#122e51] text-white flex items-center justify-center font-bold text-base shadow-xs shrink-0 ring-2 ring-[#1c4477]/20">
                            {sesion.tutor.nombre.charAt(0)}{sesion.tutor.apellido.charAt(0)}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-base md:text-lg font-bold text-gray-900 tracking-tight leading-snug">
                              Tutor {sesion.tutor.nombre} {sesion.tutor.apellido}
                            </h4>
                            {sesion.tutor.especialidad && (
                              <span className="hidden sm:inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#1c4477]/10 text-[#1c4477] border border-[#1c4477]/20">
                                {sesion.tutor.especialidad}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                            <BookOpen className="h-3.5 w-3.5 text-[#1c4477]" />
                            <span>Materia: <strong className="text-gray-800 font-semibold">{sesion.materia}</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* Badges de Estado, Countdown y Calificación */}
                      <div className="flex items-center gap-2 flex-wrap justify-end">
                        {etiquetaRelativa && (
                          <span className={`inline-flex items-center text-xs px-2.5 py-0.5 rounded-full border shadow-2xs ${etiquetaRelativa.badgeClass}`}>
                            {etiquetaRelativa.texto}
                          </span>
                        )}
                        {sesion.calificacion && (
                          <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200/80 shadow-2xs">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            <span>{sesion.calificacion.estrellas} / 5</span>
                          </div>
                        )}
                        <span className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full font-semibold border ${estadoInfo.badgeClass}`}>
                          <span className={`w-2 h-2 rounded-full ${estadoInfo.dotClass}`} />
                          {estadoInfo.texto}
                        </span>
                      </div>
                    </div>

                    {/* Pills de Metadatos (Fecha humanizada, Horario, Ubicación / Modalidad inteligente) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-600 pt-1">
                      <div className="flex items-center gap-2 bg-gray-50/80 p-2.5 rounded-xl border border-gray-100">
                        <Calendar className="h-4 w-4 text-blue-600 shrink-0" />
                        <span>
                          Fecha: <strong className="text-gray-800 font-semibold capitalize">{formatearFechaSesion(sesion.fecha)}</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2 bg-gray-50/80 p-2.5 rounded-xl border border-gray-100">
                        <Clock className="h-4 w-4 text-indigo-600 shrink-0" />
                        <span>
                          Horario: <strong className="text-gray-800 font-semibold">{sesion.hora ? sesion.hora.substring(0, 5) : ''} hrs</strong>
                        </span>
                      </div>
                      {esOnline ? (
                        <div className="flex items-center gap-2 bg-blue-50/70 p-2.5 rounded-xl border border-blue-100/90 sm:col-span-2 text-blue-900">
                          <Video className="h-4 w-4 text-blue-600 shrink-0" />
                          <span className="truncate">
                            Modalidad: <strong className="font-semibold text-blue-950">Online / Virtual</strong>
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 bg-gray-50/80 p-2.5 rounded-xl border border-gray-100 sm:col-span-2">
                          <MapPin className="h-4 w-4 text-rose-500 shrink-0" />
                          <span className="truncate">
                            Lugar: <strong className="text-gray-800 font-semibold">{sesion.tutor.direccion_tutoria}</strong>
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Motivo de la sesión */}
                    <div className="text-xs bg-gray-50/60 p-3 rounded-xl border border-gray-100 text-gray-700">
                      <span className="font-semibold text-gray-900 block mb-0.5">Motivo de consulta:</span>
                      <p className="text-gray-600 italic">"{sesion.motivo}"</p>
                    </div>

                    {/* Resumen del tutor si ya fue atendida */}
                    {sesion.resumen && (
                      <div className="text-xs bg-linear-to-r from-emerald-50/60 to-teal-50/40 p-3.5 rounded-xl border border-emerald-100/90 text-gray-800">
                        <div className="flex items-center gap-1.5 font-semibold text-emerald-900 mb-1">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          <span>Resumen del tutor:</span>
                        </div>
                        <p className="text-gray-700 leading-relaxed pl-5">{sesion.resumen}</p>
                      </div>
                    )}

                    {/* Visualización de Calificación otorgada (Criterio 1 & Criterio 2) */}
                    {sesion.calificacion && (
                      <div className="bg-linear-to-br from-amber-50/80 via-orange-50/40 to-amber-50/60 border border-amber-200/80 rounded-xl p-3.5 text-xs shadow-2xs space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <StarRating value={sesion.calificacion.estrellas} readonly size="sm" />
                            <span className="font-bold text-amber-950">
                              Tu Valoración: {sesion.calificacion.estrellas} de 5 estrellas
                            </span>
                          </div>
                          {sesion.calificacion.fecha_creacion && (
                            <span className="text-[11px] font-medium text-amber-800">
                              Calificado el {new Date(sesion.calificacion.fecha_creacion).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        {sesion.calificacion.comentario && (
                          <div className="bg-white/95 p-2.5 rounded-lg border border-amber-200/60 text-gray-700 italic flex items-start gap-2">
                            <MessageSquare className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                            <span className="leading-snug">"{sesion.calificacion.comentario}"</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Visualización de Reporte Registrado (Fase 2) */}
                    {sesion.reporte && (
                      <div className="bg-rose-50/70 border border-rose-200/90 rounded-xl p-3.5 text-xs shadow-2xs space-y-1.5 animate-in fade-in duration-200">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0" />
                            <span className="font-bold text-rose-950">
                              Reporte a Administración:{' '}
                              <span className="font-semibold text-rose-800">{sesion.reporte.categoria}</span>
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-200 capitalize">
                            Estado: {sesion.reporte.estado.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="bg-white/95 p-2.5 rounded-lg border border-rose-100 text-gray-700 italic text-[11px]">
                          "{sesion.reporte.motivo_detalle}"
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Columna Derecha: Botones de Acción */}
                  <div className="flex sm:flex-row lg:flex-col items-stretch lg:justify-center gap-2.5 pt-3 lg:pt-0 lg:pl-5 border-t lg:border-t-0 lg:border-l border-gray-100 min-w-[190px]">

                    {/* Botón de Cancelación para pendientes */}
                    {isPendiente && (
                      <Button
                        variant="danger"
                        onClick={() => { setSesionActiva(sesion); setModalCancelar(true); }}
                        className="flex-1 lg:flex-initial flex items-center justify-center gap-2 text-xs font-semibold py-2.5 px-4 shadow-2xs hover:shadow-xs transition-all"
                      >
                        <XCircle className="h-4 w-4" /> Cancelar Sesión
                      </Button>
                    )}

                    {/* Acciones para sesiones atendidas */}
                    {isAtendida && (
                      <>
                        {sesion.tiene_plan && onVerPlan ? (
                          <Button
                            onClick={() => onVerPlan(sesion.id)}
                            className="flex-1 lg:flex-initial !bg-linear-to-r !from-emerald-600 !to-teal-600 hover:!from-emerald-700 hover:!to-teal-700 text-white flex items-center justify-center gap-2 text-xs font-semibold py-2.5 px-4 rounded-xl shadow-xs hover:shadow-md transition-all active:scale-98 border-transparent"
                          >
                            <FileText className="h-4 w-4" />
                            <span>Ver Plan de Estudio</span>
                          </Button>
                        ) : (
                          <div className="flex-1 lg:flex-initial flex items-center justify-center gap-1.5 text-xs text-gray-500 bg-gray-50 border border-gray-200/80 px-3 py-2 rounded-xl text-center font-medium">
                            <FileText className="h-3.5 w-3.5 text-gray-400" />
                            <span>Sin plan asignado</span>
                          </div>
                        )}

                        {/* Botón para Calificar Atención */}
                        {!sesion.calificacion && (
                          <Button
                            data-cy="btn-calificar-sesion"
                            onClick={() => {
                              setSesionACalificar(sesion);
                              setModalCalificar(true);
                            }}
                            className="group flex-1 lg:flex-initial !bg-amber-500 hover:!bg-[#ea930d] text-white flex items-center justify-center gap-2 text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs hover:shadow-md hover:shadow-amber-500/20 hover:-translate-y-0.5 active:translate-y-0 active:scale-98 transition-all duration-200 border-transparent cursor-pointer"
                          >
                            <Star className="h-4 w-4 fill-white group-hover:scale-110 group-hover:rotate-12 transition-transform duration-200 ease-out" />
                            <span>Calificar Atención</span>
                          </Button>
                        )}

                        {/* Botón para Reportar Tutor (Criterio 1, 2 y 3) */}
                        {!sesion.reporte ? (
                          <Button
                            onClick={() => {
                              setSesionAReportar(sesion);
                              setModalReportar(true);
                            }}
                            variant="outline"
                            className="group flex-1 lg:flex-initial !border-rose-200 hover:!border-rose-300 hover:!bg-rose-50 text-rose-700 flex items-center justify-center gap-2 text-xs font-semibold py-2.5 px-4 rounded-xl shadow-2xs hover:shadow-xs transition-all active:scale-98 cursor-pointer"
                          >
                            <Flag className="h-4 w-4 text-rose-600 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-200" />
                            <span>Reportar Tutor</span>
                          </Button>
                        ) : (
                          <div className="flex-1 lg:flex-initial flex items-center justify-center gap-1.5 text-xs text-rose-700 bg-rose-50 border border-rose-200/80 px-3 py-2 rounded-xl text-center font-medium">
                            <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
                            <span>Reporte enviado</span>
                          </div>
                        )}
                      </>
                    )}

                    {/* Indicador para sesiones canceladas */}
                    {isCancelada && (
                      <div className="flex-1 lg:flex-initial flex items-center justify-center gap-1.5 text-xs text-rose-700 bg-rose-50/80 border border-rose-200/80 px-3 py-2 rounded-xl text-center font-medium">
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
                        <span>Sesión no atendida</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Calificar Sesión (Fase 2) */}
      {modalCalificar && sesionACalificar && (
        <ModalCalificarSesion
          sesion={sesionACalificar}
          isOpen={modalCalificar}
          onClose={() => {
            setModalCalificar(false);
            setSesionACalificar(null);
          }}
          onSuccess={() => {
            cargarSesiones();
            onCalificacionRealizada?.();
          }}
        />
      )}

      {/* Modal Reportar Tutor (Fase 2) */}
      {modalReportar && sesionAReportar && (
        <ModalReportarTutor
          sesion={sesionAReportar}
          isOpen={modalReportar}
          onClose={() => {
            setModalReportar(false);
            setSesionAReportar(null);
          }}
          onSuccess={() => {
            cargarSesiones();
          }}
        />
      )}

      {/* Modal Confirmar Cancelación */}
      {modalCancelar && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
            <div className="flex items-center gap-3 text-red-600 mb-2">
              <AlertTriangle className="h-6 w-6" />
              <h2 className="text-xl font-bold">¿Cancelar Sesión?</h2>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              ¿Estás seguro de que deseas cancelar la tutoría con {sesionActiva?.tutor.nombre}? Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={() => setModalCancelar(false)} disabled={isProcessing}>Volver</Button>
              <Button onClick={confirmarCancelacion} isLoading={isProcessing} className="bg-red-600 hover:bg-red-700 text-white border-transparent">Sí, Cancelar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
