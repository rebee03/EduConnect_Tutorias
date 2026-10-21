import { useState } from 'react';
import { X, MessageSquare, Calendar, Clock, BookOpen, User, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../../shared/ui/Button';
import { StarRating } from '../../../shared/ui/StarRating';
import { tutorApi } from '../../../shared/api/tutor.api';

interface ModalCalificarEstudianteProps {
  sesion: any;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ModalCalificarEstudiante = ({
  sesion,
  isOpen,
  onClose,
  onSuccess
}: ModalCalificarEstudianteProps) => {
  const [estrellas, setEstrellas] = useState<number>(5);
  const [comentario, setComentario] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (estrellas < 0 || estrellas > 5) {
      toast.error('La calificación debe estar entre 0 y 5 estrellas.');
      return;
    }

    try {
      setIsSubmitting(true);
      await tutorApi.calificarEstudiante(sesion.id, {
        estrellas,
        comentario: comentario.trim() ? comentario.trim() : undefined
      });
      toast.success('¡Calificación enviada exitosamente!');
      onSuccess();
      onClose();
    } catch (error: any) {
      const errorMsg = error?.response?.data?.error || 'Error al calificar al estudiante.';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-linear-to-r from-amber-50 to-orange-50/40">
          <div>
            <h2 className="text-lg font-bold text-gray-900 leading-tight">Calificar al Estudiante</h2>
            <p className="text-xs text-amber-800/80">Valora el comportamiento y desempeño en la sesión</p>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content & Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {/* Contexto de la sesión */}
          <div className="bg-gray-50/80 rounded-lg p-3.5 border border-gray-200/70 text-xs text-gray-600 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-gray-800 text-sm">
              <User className="h-4 w-4 text-blue-600" />
              <span>Estudiante: {sesion.estudiante?.nombre} {sesion.estudiante?.apellido}</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-gray-500" />
              <span>Materia: <strong className="text-gray-700">{sesion.materia}</strong></span>
            </div>
            <div className="flex items-center gap-4 text-gray-500">
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {sesion.fecha ? sesion.fecha.split('T')[0] : ''}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {sesion.hora ? sesion.hora.substring(0, 5) : ''}
              </span>
            </div>
          </div>

          {/* Componente Interactivo de Estrellas */}
          <div className="text-center py-2 space-y-2">
            <label className="block text-sm font-semibold text-gray-800">
              ¿Cómo calificarías al estudiante?
            </label>
            <StarRating
              value={estrellas}
              onChange={setEstrellas}
              size="lg"
              showLabel={true}
            />
          </div>

          {/* Campo de comentario */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label htmlFor="comentario-estudiante" className="font-semibold text-gray-700 flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-gray-500" /> Comentario breve (opcional)
              </label>
              <span className={`text-[11px] ${comentario.length > 280 ? 'text-amber-600 font-semibold' : 'text-gray-400'}`}>
                {comentario.length} / 300
              </span>
            </div>
            <textarea
              data-cy="input-comentario-estudiante"
              id="comentario-estudiante"
              rows={3}
              maxLength={300}
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Comparte tu apreciación: puntualidad, participación, actitud..."
              className="w-full text-sm border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all resize-none placeholder:text-gray-400"
            />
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
              data-cy="btn-enviar-calificacion-estudiante"
              type="submit"
              isLoading={isSubmitting}
              className="!bg-amber-500 hover:!bg-amber-600 text-white border-transparent flex items-center gap-2 shadow-xs"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Enviar Calificación</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
