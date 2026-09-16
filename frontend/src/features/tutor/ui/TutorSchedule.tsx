import { useState, useEffect } from 'react';
import { Button } from '../../../shared/ui/Button';
import { toast } from 'sonner';
import { Clock, CalendarDays, Save, AlertCircle, Loader2 } from 'lucide-react';
import { tutorApi } from '../../../shared/api/tutor.api';

const DIAS_SEMANA = [
  { id: 'lunes', label: 'Lunes' },
  { id: 'martes', label: 'Martes' },
  { id: 'miercoles', label: 'Miércoles' },
  { id: 'jueves', label: 'Jueves' },
  { id: 'viernes', label: 'Viernes' },
  { id: 'sabado', label: 'Sábado' },
  { id: 'domingo', label: 'Domingo' },
];

export const TutorSchedule = () => {
  const [diasSeleccionados, setDiasSeleccionados] = useState<string[]>([]);
  const [horaInicio, setHoraInicio] = useState('');
  const [horaFin, setHoraFin] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [tieneHorarioPrevio, setTieneHorarioPrevio] = useState(false);

  // Cargar horarios al montar el componente
  useEffect(() => {
    const cargarHorarios = async () => {
      try {
        const response = await tutorApi.obtenerHorarios();
        // Asumiendo que response.data es un array de horarios del backend
        const horarios = response.data || [];
        
        if (horarios.length > 0) {
          setTieneHorarioPrevio(true);
          // Mapeamos los días del backend
          const dias = horarios.map((h: any) => h.dia_semana.toLowerCase());
          setDiasSeleccionados(dias);
          // Tomamos la hora del primer registro (porque el sistema obliga a que sea el mismo rango para todos los días)
          setHoraInicio(horarios[0].hora_inicio.substring(0, 5));
          setHoraFin(horarios[0].hora_fin.substring(0, 5));
        }
      } catch (error) {
        toast.error('No se pudieron cargar tus horarios actuales');
      } finally {
        setIsLoading(false);
      }
    };

    cargarHorarios();
  }, []);

  const toggleDia = (id: string) => {
    setDiasSeleccionados(prev => 
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
    );
  };

const handleGuardarHorario = async () => {
    if (diasSeleccionados.length === 0) {
      toast.error('Debes seleccionar al menos un día de atención');
      return;
    }
    
    if (!horaInicio || !horaFin) {
      toast.error('Debes seleccionar la hora de inicio y fin');
      return;
    }

    if (horaInicio >= horaFin) {
      toast.error('La hora de inicio debe ser anterior a la hora de fin');
      return;
    }

    try {
      setIsSaving(true);
      // Ajuste clave: Enviamos los datos como el backend los espera (snake_case)
      const payload = { 
        dias_semana: diasSeleccionados, 
        hora_inicio: horaInicio, 
        hora_fin: horaFin 
      };

      if (tieneHorarioPrevio) {
        await tutorApi.actualizarHorarios(payload);
        toast.success('Horario actualizado correctamente');
      } else {
        await tutorApi.crearHorarios(payload);
        toast.success('Horario establecido correctamente');
        setTieneHorarioPrevio(true);
      }
    } catch (error: any) {
      // El backend enviará error 409 si hay conflictos con sesiones activas
      const errorMsg = error.response?.data?.error || error.message || 'Error al guardar los horarios';
      toast.error(errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
        <p className="text-sm text-gray-600">Cargando configuración...</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 max-w-2xl mx-auto mt-6">
      <div className="mb-6 border-b border-gray-100 pb-4">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-blue-600" />
          Configuración de Horarios
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Establece los días y el rango de horas en los que estarás disponible. El horario aplicará para todos los días marcados.
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Días de Atención</label>
          <div className="flex flex-wrap gap-2">
            {DIAS_SEMANA.map((dia) => (
              <button
                key={dia.id}
                onClick={() => toggleDia(dia.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                  diasSeleccionados.includes(dia.id)
                    ? 'bg-blue-50 border-blue-600 text-blue-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {dia.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
              <Clock className="h-4 w-4" /> Hora de Inicio
            </label>
            <input
              type="time"
              value={horaInicio}
              onChange={(e) => setHoraInicio(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
              <Clock className="h-4 w-4" /> Hora de Fin
            </label>
            <input
              type="time"
              value={horaFin}
              onChange={(e) => setHoraFin(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                Al actualizar tu horario, el sistema verificará que no dejes sesiones activas por fuera del nuevo rango.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <Button 
            onClick={handleGuardarHorario} 
            disabled={isSaving}
            className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {isSaving ? 'Guardando...' : (tieneHorarioPrevio ? 'Actualizar Horarios' : 'Guardar Horarios')}
          </Button>
        </div>
      </div>
    </div>
  );
};