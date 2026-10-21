import { useState } from 'react';
import { X, AlertTriangle, BookOpen, User, Calendar, Clock, Send, Info } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../../shared/ui/Button';
import { studentApi, type SesionEstudiante, type CategoriaReporte } from '../../../shared/api/student.api';

interface ModalReportarTutorProps {
  sesion: SesionEstudiante;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CATEGORIAS_REPORTE: { value: CategoriaReporte; label: string; desc: string }[] = [
  {
    value: 'Ética y profesionalismo',
    label: 'Ética y profesionalismo',
    desc: 'Trato irrespetuoso, impuntualidad severa, falta de compromiso o faltas al código ético.'
  },
  {
    value: 'Negligencia académica',
    label: 'Negligencia académica',
    desc: 'Falta evidente de dominio de la materia, desinterés deliberado o explicaciones erróneas.'
  },
  {
    value: 'Abuso y conducta inapropiada',
    label: 'Abuso y conducta inapropiada',
    desc: 'Comentarios ofensivos, hostigamiento, agresión verbal o conductas hostiles.'
  },
  {
    value: 'Falsificación de información',
    label: 'Falsificación de información',
    desc: 'Suplantación de identidad, engaños en credenciales académicas o información falsa.'
  },
  {
    value: 'Incumplimiento de horario o asistencia',
    label: 'Incumplimiento de horario o asistencia',
    desc: 'Finalización anticipada no justificada o inasistencia parcial durante el horario asignado.'
  }
];

export const ModalReportarTutor = ({
  sesion,
  isOpen,
  onClose,
  onSuccess
}: ModalReportarTutorProps) => {
  const [categoria, setCategoria] = useState<CategoriaReporte | ''>('');
  const [motivoDetalle, setMotivoDetalle] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorValidacion, setErrorValidacion] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorValidacion(null);

    // Validación de Criterio 2 en frontend adicional a la restricción en la vista
    if (sesion.estado !== 'atendida') {
      toast.error('El reporte solo puede realizarse para sesiones con estado "Atendido".');
      return;
    }

    // Validación de Criterio 1
    if (!categoria) {
      setErrorValidacion('Por favor selecciona una categoría de la lista.');
      return;
    }

    const motivoLimpio = motivoDetalle.trim();
    if (motivoLimpio.length < 15) {
      setErrorValidacion('La explicación detallada debe contener al menos 15 caracteres.');
      return;
    }

    if (motivoLimpio.length > 2000) {
      setErrorValidacion('La explicación no debe superar los 2000 caracteres.');
      return;
    }

    try {
      setIsSubmitting(true);
      await studentApi.reportarTutor(sesion.id, {
        categoria,
        motivo_detalle: motivoLimpio
      });

      toast.success('¡Reporte enviado exitosamente a la administración!', {
        description: 'El equipo administrativo revisará este incidente a la brevedad.'
      });

      onSuccess();
      onClose();
    } catch (error: any) {
      const errorMsg =
        error?.response?.data?.error || 'Ocurrió un error al enviar el reporte. Inténtalo nuevamente.';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoriaSeleccionadaInfo = CATEGORIAS_REPORTE.find((c) => c.value === categoria);
  const caracteresRestantes = motivoDetalle.length;
  const esTextoMuyCorto = motivoDetalle.trim().length > 0 && motivoDetalle.trim().length < 15;
  const isBotonDeshabilitado = !categoria || motivoDetalle.trim().length < 15 || isSubmitting;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-reportar-titulo"
      className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-gray-100 flex flex-col max-h-[92vh]">
        
        {/* Encabezado Institucional de Denuncia */}
        <div className="relative px-8 py-5 border-b border-red-100 bg-red-50 text-center">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-red-100 transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="max-w-md mx-auto">
            <h2 id="modal-reportar-titulo" className="text-lg font-bold text-gray-900 leading-tight">
              Reportar Tutor por Conducta o Desempeño
            </h2>
            <p className="text-xs text-red-700/80 font-medium mt-1">
              Notificación directa y confidencial al panel de administración
            </p>
          </div>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          
          {/* Tarjeta de Contexto de la Sesión Atendida */}
          <div className="bg-gray-50/90 rounded-xl p-3.5 border border-gray-200 text-xs text-gray-600 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 font-semibold text-gray-800 text-sm">
                <User className="h-4 w-4 text-rose-600" />
                <span>Tutor: {sesion.tutor.nombre} {sesion.tutor.apellido}</span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Sesión Atendida
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-600 pt-0.5">
              <div className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                <span>Materia: <strong className="text-gray-800">{sesion.materia}</strong></span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                  {sesion.fecha ? sesion.fecha.split('T')[0] : ''}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-gray-500 shrink-0" />
                  {sesion.hora ? sesion.hora.substring(0, 5) : ''} hrs
                </span>
              </div>
            </div>
          </div>

          {/* Mensaje de Error de Validación */}
          {errorValidacion && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorValidacion}</span>
            </div>
          )}

          {/* Criterio 1: Selección de Categoría Predefinida */}
          <div className="space-y-1.5">
            <label htmlFor="categoria-reporte" className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Categoría de la Falta <span className="text-rose-500">*</span>
            </label>
            <select
              id="categoria-reporte"
              value={categoria}
              onChange={(e) => {
                setCategoria(e.target.value as CategoriaReporte);
                if (errorValidacion) setErrorValidacion(null);
              }}
              className="w-full text-sm bg-white border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all cursor-pointer font-medium text-gray-800 shadow-2xs"
            >
              <option value="" disabled>
                -- Selecciona una categoría de la falta --
              </option>
              {CATEGORIAS_REPORTE.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>

            {/* Descripción orientativa de la categoría seleccionada */}
            {categoriaSeleccionadaInfo && (
              <div className="flex items-start gap-1.5 text-[11px] text-gray-600 bg-rose-50/60 p-2 rounded-lg border border-rose-100/70 mt-1.5">
                <Info className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5" />
                <span className="leading-snug">{categoriaSeleccionadaInfo.desc}</span>
              </div>
            )}
          </div>

          {/* Criterio 1: Explicación Detallada del Motivo */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label htmlFor="motivo-reporte" className="font-bold text-gray-700 uppercase tracking-wider">
                Explicación Detallada del Motivo <span className="text-rose-500">*</span>
              </label>
              <span
                className={`text-[11px] font-medium ${
                  esTextoMuyCorto
                    ? 'text-amber-600 font-bold'
                    : caracteresRestantes > 1900
                    ? 'text-rose-600 font-bold'
                    : 'text-gray-400'
                }`}
              >
                {caracteresRestantes} / 2000 caracteres
              </span>
            </div>

            <textarea
              id="motivo-reporte"
              rows={4}
              maxLength={2000}
              value={motivoDetalle}
              onChange={(e) => {
                setMotivoDetalle(e.target.value);
                if (errorValidacion) setErrorValidacion(null);
              }}
              placeholder="Describe detallada y objetivamente lo sucedido durante la tutoría (mínimo 15 caracteres): comportamientos indebidos, lenguaje inapropiado, falta de preparación o incumplimientos..."
              className="w-full text-sm border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all resize-none placeholder:text-gray-400 shadow-2xs"
            />
            {esTextoMuyCorto && (
              <p className="text-[11px] text-amber-600 font-medium flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                <span>Se requieren al menos 15 caracteres ({15 - caracteresRestantes} restantes).</span>
              </p>
            )}
          </div>

          {/* Criterio 3: Nota Informativa sobre el envío al Administrador */}
          <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2.5">
            <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-bold block text-amber-950">Envío inmediato al Administrador:</span>
              Tu reporte ingresará al buzón de denuncias del panel de administración para su investigación objetiva y la eventual aplicación de sanciones o bajas disciplinarias.
            </div>
          </div>

          {/* Footer / Botones */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              disabled={isBotonDeshabilitado}
              className={`flex items-center gap-2 font-semibold shadow-xs transition-all duration-200 ${
                isBotonDeshabilitado
                  ? '!bg-gray-200 !from-gray-200 !to-gray-200 !text-gray-400 border border-gray-300/80 cursor-not-allowed shadow-none'
                  : '!bg-linear-to-r !from-rose-600 !to-red-600 hover:!from-rose-700 hover:!to-red-700 text-white border-transparent cursor-pointer hover:shadow-md active:scale-98'
              }`}
            >
              <Send className={`h-4 w-4 ${isBotonDeshabilitado ? 'text-gray-400' : 'text-white'}`} />
              <span>Enviar Reporte a Administración</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
