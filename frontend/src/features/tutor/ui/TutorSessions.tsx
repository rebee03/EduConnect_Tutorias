import { useState, useEffect } from 'react';
import { tutorApi } from '../../../shared/api/tutor.api';
import { Button } from '../../../shared/ui/Button';
import { Calendar, Clock, BookOpen, Loader2, CheckCircle, XCircle, AlertTriangle, User } from 'lucide-react';
import { toast } from 'sonner';

export const TutorSessions = () => {
  const [sesionesPendientes, setSesionesPendientes] = useState<any[]>([]);
  const [historialSesiones, setHistorialSesiones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'activas' | 'historial'>('activas');
  
  const [sesionActiva, setSesionActiva] = useState<any>(null);
  const [modalAtender, setModalAtender] = useState(false);
  const [modalCancelar, setModalCancelar] = useState(false);
  const [resumen, setResumen] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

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
    try {
      setIsProcessing(true);
      await tutorApi.atenderSesion(sesionActiva.id, resumen);
      toast.success('Sesión marcada como atendida exitosamente');
      setModalAtender(false);
      setResumen('');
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
          onClick={() => setTab('activas')}
          className={`pb-3 px-4 text-sm font-medium transition-colors ${
            tab === 'activas' ? 'border-b-2 border-blue-600 text-blue-700' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Sesiones Activas
        </button>
        <button
          onClick={() => setTab('historial')}
          className={`pb-3 px-4 text-sm font-medium transition-colors ${
            tab === 'historial' ? 'border-b-2 border-blue-600 text-blue-700' : 'text-gray-500 hover:text-gray-700'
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
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    sesion.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                    sesion.estado === 'atendida' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {sesion.estado.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                  <div className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {sesion.fecha.split('T')[0]}</div>
                  <div className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {sesion.hora.substring(0,5)}</div>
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
              </div>
              
              {tab === 'activas' && (
                <div className="flex sm:flex-col gap-2 justify-center border-t sm:border-t-0 sm:border-l border-gray-200 pt-4 sm:pt-0 sm:pl-4">
                  <Button onClick={() => { setSesionActiva(sesion); setModalAtender(true); }} className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2">
                    <CheckCircle className="h-4 w-4" /> Atender
                  </Button>
                  <Button variant="outline" onClick={() => { setSesionActiva(sesion); setModalCancelar(true); }} className="flex-1 sm:flex-none text-red-600 hover:bg-red-50 border-red-200 flex items-center justify-center gap-2">
                    <XCircle className="h-4 w-4" /> Cancelar
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modales */}
      {modalAtender && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Resumen de Tutoría</h2>
            <p className="text-sm text-gray-600 mb-4">Ingresa las observaciones para este estudiante. Este campo es obligatorio.</p>
            <textarea
              className="w-full border border-gray-300 rounded-md p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
              rows={4}
              value={resumen}
              onChange={(e) => setResumen(e.target.value)}
              disabled={isProcessing}
            ></textarea>
            <div className="flex gap-3 mt-6 justify-end">
              <Button variant="outline" onClick={() => setModalAtender(false)} disabled={isProcessing}>Volver</Button>
              <Button onClick={confirmarAtencion} isLoading={isProcessing} className="bg-blue-600 hover:bg-blue-700">Guardar</Button>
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
              <Button variant="outline" onClick={() => setModalCancelar(false)} disabled={isProcessing}>Mantener Sesión</Button>
              <Button onClick={confirmarCancelacion} isLoading={isProcessing} className="bg-red-600 hover:bg-red-700 text-white border-transparent">Sí, Cancelar</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
