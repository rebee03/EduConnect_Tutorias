import { useState, useEffect } from 'react';
import { tutorApi } from '../../../shared/api/tutor.api';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { Select } from '../../../shared/ui/Select';
import { StarRating } from '../../../shared/ui/StarRating';
import { ModalReportarEstudiante } from './ModalReportarEstudiante';
import { ModalCalificarEstudiante } from './ModalCalificarEstudiante';
import { Calendar, Clock, BookOpen, Loader2, CheckCircle, XCircle, AlertTriangle, User, Plus, Trash2, Flag, Star } from 'lucide-react';
import { toast } from 'sonner';

type RecursoForm = { nombre: string; tipo: string; descripcion: string };

const TIPOS_RECURSO = [
  { value: 'Texto', label: 'Texto' },
  { value: 'Video', label: 'Video' },
  { value: 'PDF', label: 'PDF' },
  { value: 'Enlace', label: 'Enlace' },
];

const recursoVacio = (): RecursoForm => ({ nombre: '', tipo: '', descripcion: '' });

export const TutorSessions = () => {
  const [sesionesPendientes, setSesionesPendientes] = useState<any[]>([]);
  const [historialSesiones, setHistorialSesiones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'activas' | 'historial'>('activas');

  const [sesionActiva, setSesionActiva] = useState<any>(null);
  const [modalAtender, setModalAtender] = useState(false);
  const [modalCancelar, setModalCancelar] = useState(false);
  const [modalReportarEstudiante, setModalReportarEstudiante] = useState(false);
  const [modalCalificarEstudiante, setModalCalificarEstudiante] = useState(false);
  const [resumen, setResumen] = useState('');
  const [dificultades, setDificultades] = useState('');
  const [recursos, setRecursos] = useState<RecursoForm[]>([recursoVacio()]);
  const [isProcessing, setIsProcessing] = useState(false);

  const abrirModalAtender = (sesion: any) => {
    setSesionActiva(sesion);
    setResumen('');
    setDificultades('');
    setRecursos([recursoVacio()]);
    setModalAtender(true);
  };

  const actualizarRecurso = (index: number, campo: keyof RecursoForm, valor: string) => {
    setRecursos((prev) => prev.map((r, i) => (i === index ? { ...r, [campo]: valor } : r)));
  };

  const agregarRecurso = () => setRecursos((prev) => [...prev, recursoVacio()]);

  const eliminarRecurso = (index: number) => {
    setRecursos((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  useEffect(() => {
    cargarSesiones();
  }, []);

  const cargarSesiones = async () => {
    try {
      setLoading(true);
      const [pendientesData, historialData] = await Promise.all([
        tutorApi.obtenerSesionesPendientes(),
        tutorApi.obtenerHistorialSesiones()
      ]);
      setSesionesPendientes(pendientesData || []);
      setHistorialSesiones(historialData || []);
    } catch (error: any) {
      toast.error('Error al cargar las sesiones');
    } finally {
      setLoading(false);
    }
  };

  const confirmarAtencion = async () => {
    if (!resumen.trim()) {
      toast.error('El resumen de la sesión es obligatorio');
      return;
    }
    if (!dificultades.trim()) {
      toast.error('Las dificultades identificadas son obligatorias');
      return;
    }
    const recursosValidos = recursos.filter((r) => r.nombre.trim() || r.tipo || r.descripcion.trim());
    if (recursosValidos.length === 0) {
      toast.error('Debes agregar al menos un recurso recomendado');
      return;
    }
    const recursoIncompleto = recursosValidos.some(
      (r) => !r.nombre.trim() || !r.tipo || !r.descripcion.trim()
    );
    if (recursoIncompleto) {
      toast.error('Cada recurso necesita nombre, tipo y descripción de uso');
      return;
    }

    try {
      setIsProcessing(true);
      await tutorApi.atenderSesion(sesionActiva.id, {
        resumen,
        dificultades,
        recursos: recursosValidos.map((r) => ({
          nombre: r.nombre.trim(),
          tipo: r.tipo,
          descripcion: r.descripcion.trim(),
        })),
      });
      toast.success('Sesión marcada como atendida exitosamente');
      setModalAtender(false);
      setResumen('');
      setDificultades('');
      setRecursos([recursoVacio()]);
      cargarSesiones();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmarCancelacion = async () => {
    try {
      setIsProcessing(true);
      await tutorApi.cancelarSesion(sesionActiva.id);
      toast.success('Sesión cancelada exitosamente');
      setModalCancelar(false);
      cargarSesiones();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
        <p className="text-sm text-gray-600">Cargando tus sesiones...</p>
      </div>
    );
  }

  const sesionesAMostrar = tab === 'activas' ? sesionesPendientes : historialSesiones;

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">

      <div className="flex border-b border-gray-200 mb-6">
        <button
          data-cy="btn-sesiones-activas-tutor"
          onClick={() => setTab('activas')}
          className={`pb-3 px-4 text-sm font-medium transition-colors ${tab === 'activas' ? 'border-b-2 border-blue-600 text-blue-700' : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          Sesiones Activas
        </button>
        <button
          data-cy="btn-historial-sesiones-tutor"
          onClick={() => setTab('historial')}
          className={`pb-3 px-4 text-sm font-medium transition-colors ${tab === 'historial' ? 'border-b-2 border-blue-600 text-blue-700' : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          Historial de Sesiones
        </button>
      </div>

      {sesionesAMostrar.length === 0 ? (
        <div className="text-center py-8">
          <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No hay sesiones {tab === 'activas' ? 'activas' : 'en el historial'}</h3>
        </div>
      ) : (
        <div className="space-y-4">
          {sesionesAMostrar.map((sesion) => (
            <div key={sesion.id} className="border border-gray-100 bg-gray-50/50 rounded-lg p-4 flex flex-col sm:flex-row justify-between gap-4 hover:shadow-xs transition-shadow">
              <div className="space-y-2 flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-900 font-semibold">
                    <User className="h-4 w-4 text-blue-600" />
                    <span>Estudiante: {sesion.estudiante?.nombre} {sesion.estudiante?.apellido}</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sesion.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                    sesion.estado === 'atendida' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                    {sesion.estado.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                  <div className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {sesion.fecha.split('T')[0]}</div>
                  <div className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {sesion.hora.substring(0, 5)}</div>
                  <div className="flex items-center gap-1.5 col-span-2"><BookOpen className="h-4 w-4" /> {sesion.materia}</div>
                </div>
                <p className="text-sm text-gray-700 bg-white p-2 rounded border border-gray-100 mt-2">
                  <span className="font-medium">Motivo:</span> {sesion.motivo}
                </p>
                {sesion.resumen && (
                  <div className="mt-2 text-sm text-gray-700 bg-blue-50 p-3 rounded border border-blue-100">
                    <strong>Tus Observaciones:</strong> {sesion.resumen}
                  </div>
                )}
                {sesion.reporte_estudiante && (
                  <div className="mt-2 flex items-center gap-2 text-sm bg-rose-50 p-2.5 rounded border border-rose-100 text-rose-800">
                    <Flag className="h-4 w-4 shrink-0" />
                    <span>Reporte enviado ({sesion.reporte_estudiante.categoria}) — estado: {sesion.reporte_estudiante.estado.replace('_', ' ')}</span>
                  </div>
                )}
                {sesion.calificacion_estudiante && (
                  <div className="mt-2 flex items-center gap-2 text-sm bg-amber-50 p-2.5 rounded border border-amber-100">
                    <span className="font-medium text-amber-800">Calificación del estudiante:</span>
                    <StarRating value={sesion.calificacion_estudiante.estrellas} readonly size="sm" />
                  </div>
                )}
              </div>

              {tab === 'activas' && (
                <div className="flex sm:flex-col gap-2 justify-center border-t sm:border-t-0 sm:border-l border-gray-200 pt-4 sm:pt-0 sm:pl-4">
                  <Button data-cy="btn-atender-sesion" onClick={() => abrirModalAtender(sesion)} className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2">
                    <CheckCircle className="h-4 w-4" /> Atender
                  </Button>
                  <Button variant="danger" onClick={() => { setSesionActiva(sesion); setModalCancelar(true); }} className="flex-1 sm:flex-none flex items-center justify-center gap-2">
                    <XCircle className="h-4 w-4" /> Cancelar
                  </Button>
                </div>
              )}

              {tab === 'historial' && sesion.estado === 'atendida' && (!sesion.reporte_estudiante || !sesion.calificacion_estudiante) && (
                <div className="flex sm:flex-col gap-2 justify-center border-t sm:border-t-0 sm:border-l border-gray-200 pt-4 sm:pt-0 sm:pl-4">
                  {!sesion.calificacion_estudiante && (
                    <Button
                      data-cy="btn-calificar-estudiante"
                      onClick={() => { setSesionActiva(sesion); setModalCalificarEstudiante(true); }}
                      className="flex-1 sm:flex-none !bg-amber-500 hover:!bg-amber-600 text-white border-transparent flex items-center justify-center gap-2"
                    >
                      <Star className="h-4 w-4" /> Calificar Estudiante
                    </Button>
                  )}
                  {!sesion.reporte_estudiante && (
                    <Button
                      data-cy="btn-reportar-estudiante"
                      variant="danger"
                      onClick={() => { setSesionActiva(sesion); setModalReportarEstudiante(true); }}
                      className="flex-1 sm:flex-none flex items-center justify-center gap-2"
                    >
                      <Flag className="h-4 w-4" /> Reportar Estudiante
                    </Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modales */}
      {modalAtender && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full shadow-xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Atender Sesión</h2>

            <label className="text-sm font-medium text-gray-700">
              Resumen de la tutoría <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-gray-500 mb-2">Observaciones generales de la sesión.</p>
            <textarea
              data-cy="input-resumen-atender"
              className="w-full border border-gray-300 rounded-md p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              rows={3}
              value={resumen}
              onChange={(e) => setResumen(e.target.value)}
              disabled={isProcessing}
            ></textarea>

            <label className="text-sm font-medium text-gray-700 mt-4 block">
              Dificultades identificadas <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-gray-500 mb-2">Temas o conceptos donde el estudiante mostró más dificultad.</p>
            <textarea
              data-cy="input-dificultades-atender"
              className="w-full border border-gray-300 rounded-md p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              rows={3}
              value={dificultades}
              onChange={(e) => setDificultades(e.target.value)}
              disabled={isProcessing}
            ></textarea>

            <div className="mt-4 flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">
                Recursos recomendados <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={agregarRecurso}
                disabled={isProcessing}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 disabled:opacity-60"
              >
                <Plus className="h-4 w-4" /> Agregar recurso
              </button>
            </div>

            <div className="space-y-3 mt-2">
              {recursos.map((recurso, index) => (
                <div key={index} className="border border-gray-200 rounded-md p-3 bg-gray-50/50">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Input
                      data-cy="input-recurso-nombre"
                      label="Nombre"
                      placeholder="Ej. Guía de recursión"
                      value={recurso.nombre}
                      onChange={(e) => actualizarRecurso(index, 'nombre', e.target.value)}
                      disabled={isProcessing}
                    />
                    <Select
                      data-cy="select-recurso-tipo"
                      label="Tipo"
                      options={TIPOS_RECURSO}
                      value={recurso.tipo}
                      onChange={(e) => actualizarRecurso(index, 'tipo', e.target.value)}
                      disabled={isProcessing}
                    />
                  </div>
                  <div className="mt-2 flex items-end gap-2">
                    <div className="flex-1">
                      <Input
                        data-cy="input-recurso-descripcion"
                        label="Descripción de uso"
                        placeholder="Ej. Repasar el caso base antes de la siguiente sesión"
                        value={recurso.descripcion}
                        onChange={(e) => actualizarRecurso(index, 'descripcion', e.target.value)}
                        disabled={isProcessing}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => eliminarRecurso(index)}
                      disabled={isProcessing || recursos.length === 1}
                      className="p-2 text-gray-400 hover:text-red-600 disabled:opacity-40 disabled:hover:text-gray-400"
                      title="Quitar recurso"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 mt-6 justify-end">
              <Button variant="danger" onClick={() => setModalAtender(false)} disabled={isProcessing}>Volver</Button>
              <Button data-cy="btn-guardar-atencion" onClick={confirmarAtencion} isLoading={isProcessing} className="bg-blue-600 hover:bg-blue-700">Guardar</Button>
            </div>
          </div>
        </div>
      )}

      {modalCancelar && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
            <div className="flex items-center gap-3 text-red-600 mb-2">
              <AlertTriangle className="h-6 w-6" />
              <h2 className="text-xl font-bold">¿Cancelar Sesión?</h2>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              Se enviará un correo automático notificándole sobre esta cancelación al estudiante. ¿Estás seguro de continuar?
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={() => setModalCancelar(false)} disabled={isProcessing}>Mantener Sesión</Button>
              <Button onClick={confirmarCancelacion} isLoading={isProcessing} className="bg-red-600 hover:bg-red-700 text-white border-transparent">Sí, Cancelar</Button>
            </div>
          </div>
        </div>
      )}

      {sesionActiva && (
        <ModalReportarEstudiante
          sesion={sesionActiva}
          isOpen={modalReportarEstudiante}
          onClose={() => setModalReportarEstudiante(false)}
          onSuccess={cargarSesiones}
        />
      )}

      {sesionActiva && (
        <ModalCalificarEstudiante
          sesion={sesionActiva}
          isOpen={modalCalificarEstudiante}
          onClose={() => setModalCalificarEstudiante(false)}
          onSuccess={cargarSesiones}
        />
      )}
    </div>
  );
};
