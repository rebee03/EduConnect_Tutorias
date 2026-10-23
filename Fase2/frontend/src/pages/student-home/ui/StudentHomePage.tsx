import { useState, useEffect, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { logout } from '../../../entities/session/model/sessionSlice';
import { Button } from '../../../shared/ui/Button';
import { Search, MapPin, Book, Star, User, Loader2, GraduationCap, Calendar, CheckCircle2, XCircle } from 'lucide-react';
import { studentApi, type TutorCatalogo } from '../../../shared/api/student.api';
import { StudentSessions } from '../../../features/student/ui/StudentSessions';
import { StudentProfile } from '../../../features/student/ui/StudentProfile';
import { StudentStudyPlan } from '../../../features/student/ui/StudentStudyPlan';

const calcularEdad = (fechaStr: string | null) => {
  if (!fechaStr) return null;
  const hoy = new Date();
  const cumple = new Date(fechaStr);
  let edad = hoy.getFullYear() - cumple.getFullYear();
  if (hoy.getMonth() < cumple.getMonth() || (hoy.getMonth() === cumple.getMonth() && hoy.getDate() < cumple.getDate())) {
    edad--;
  }
  return edad;
};

const obtenerDiaSemana = (fechaStr: string) => {
  const [year, month, day] = fechaStr.split('-');
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const dias = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  return dias[date.getDay()];
};

export const StudentHomePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [tutores, setTutores] = useState<TutorCatalogo[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para los 5 filtros de HU-007
  const [fMateria, setFMateria] = useState('');
  const [fUniversidad, setFUniversidad] = useState('');
  const [fExperiencia, setFExperiencia] = useState('');
  const [fGenero, setFGenero] = useState('');
  const [fEdad, setFEdad] = useState('');

  const [activeTab, setActiveTab] = useState<'explorar' | 'sesiones' | 'planes' | 'perfil'>('explorar');
  const [planSesionIdSeleccionada, setPlanSesionIdSeleccionada] = useState<number | null>(null);

  const user = useSelector((state: any) => state.session.user);

  const cargarTutores = useCallback(async (silencioso = false) => {
    try {
      if (!silencioso) setLoading(true);
      const data = await studentApi.obtenerTutores();
      setTutores(data);
    } catch {
      toast.error('Error al cargar el catálogo de tutores');
    } finally {
      if (!silencioso) setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarTutores();
  }, [cargarTutores]);

  // Refrescar automáticamente catálogo cuando el estudiante regresa a 'explorar'
  useEffect(() => {
    if (activeTab === 'explorar') {
      cargarTutores(true);
    }
  }, [activeTab, cargarTutores]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  // Motor de Búsqueda Avanzada Combinada
  const tutoresFiltrados = useMemo(() => {
    return tutores.filter(tutor => {
      // 1. Materia
      if (fMateria && !tutor.especialidad.toLowerCase().includes(fMateria.toLowerCase())) return false;
      // 2. Universidad
      if (fUniversidad && !(tutor.universidad_graduacion || '').toLowerCase().includes(fUniversidad.toLowerCase())) return false;
      // 3. Género (Sexo)
      if (fGenero && tutor.genero !== fGenero) return false;

      // 4. Experiencia (Años)
      if (fExperiencia) {
        const exp = tutor.anio_inicio_tutorias ? new Date().getFullYear() - tutor.anio_inicio_tutorias : 0;
        if (fExperiencia === '1-3' && (exp < 1 || exp > 3)) return false;
        if (fExperiencia === '4+' && exp < 4) return false;
      }

      // 5. Edad
      if (fEdad) {
        const edad = calcularEdad(tutor.fecha_nacimiento);
        if (!edad) return false;
        if (fEdad === '<25' && edad >= 25) return false;
        if (fEdad === '25-35' && (edad < 25 || edad > 35)) return false;
        if (fEdad === '>35' && edad <= 35) return false;
      }

      return true;
    });
  }, [tutores, fMateria, fUniversidad, fGenero, fExperiencia, fEdad]);

  // Estados para el Modal de Reserva (HU-008 y HU-009)
  const [tutorActivo, setTutorActivo] = useState<TutorCatalogo | null>(null);
  const [modalReserva, setModalReserva] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estados para Horarios del Tutor (HU-008)
  const [tutorHorarios, setTutorHorarios] = useState<any[]>([]);
  const [sesionesOcupadas, setSesionesOcupadas] = useState<any[]>([]);
  const [cargandoDisponibilidad, setCargandoDisponibilidad] = useState(false);
  const [slotsGenerados, setSlotsGenerados] = useState<any[]>([]);
  const [mensajeAtencion, setMensajeAtencion] = useState('');

  const [formReserva, setFormReserva] = useState({
    fecha: '',
    horaInicio: '',
    horaFin: '',
    materia: '',
    motivo: ''
  });

  const abrirModalReserva = async (tutor: TutorCatalogo) => {
    setTutorActivo(tutor);
    setFormReserva({ fecha: '', horaInicio: '', horaFin: '', materia: tutor.especialidad, motivo: '' });
    setSlotsGenerados([]);
    setMensajeAtencion('');
    setModalReserva(true);

    try {
      setCargandoDisponibilidad(true);
      const data = await studentApi.obtenerHorariosTutor(tutor.id);
      setTutorHorarios(data.horarios || []);
      setSesionesOcupadas(data.sesionesOcupadas || []);
    } catch (error) {
      toast.error('No se pudo cargar la disponibilidad del tutor');
    } finally {
      setCargandoDisponibilidad(false);
    }
  };

  // Efecto para calcular disponibilidad cuando cambia la fecha
  useEffect(() => {
    if (!formReserva.fecha || !tutorHorarios.length) {
      setSlotsGenerados([]);
      setMensajeAtencion('');
      return;
    }

    const diaSeleccionado = obtenerDiaSemana(formReserva.fecha);
    const horarioDia = tutorHorarios.find(h => h.dia_semana === diaSeleccionado);

    if (!horarioDia) {
      setMensajeAtencion(`El tutor no atiende los días ${diaSeleccionado}s.`);
      setSlotsGenerados([]);
      return;
    }

    setMensajeAtencion(`Horario de atención: ${horarioDia.hora_inicio.substring(0, 5)} a ${horarioDia.hora_fin.substring(0, 5)}`);

    // Generar slots de 1 hora
    const startHour = parseInt(horarioDia.hora_inicio.split(':')[0]);
    const endHour = parseInt(horarioDia.hora_fin.split(':')[0]);
    const slots = [];

    for (let i = startHour; i < endHour; i++) {
      const inicio = `${i.toString().padStart(2, '0')}:00`;
      const fin = `${(i + 1).toString().padStart(2, '0')}:00`;

      const ocupado = sesionesOcupadas.some(s => {
        const sFecha = s.fecha.split('T')[0];
        const sHora = s.hora.substring(0, 5);
        return sFecha === formReserva.fecha && sHora === inicio;
      });

      slots.push({ inicio, fin, ocupado });
    }
    setSlotsGenerados(slots);
  }, [formReserva.fecha, tutorHorarios, sesionesOcupadas]);

  const seleccionarSlot = (inicio: string, fin: string, ocupado: boolean) => {
    if (ocupado) {
      toast.error('Este horario ya está ocupado');
      return;
    }
    setFormReserva(prev => ({ ...prev, horaInicio: inicio, horaFin: fin }));
  };

  const handleReservar = async () => {
    if (!formReserva.fecha || !formReserva.horaInicio || !formReserva.horaFin || !formReserva.materia || !formReserva.motivo) {
      toast.error('Todos los campos son obligatorios para programar la sesión.');
      return;
    }

    try {
      setIsSubmitting(true);
      await studentApi.crearSesion({
        tutor_id: tutorActivo!.id,
        fecha: formReserva.fecha,
        hora_inicio: formReserva.horaInicio,
        hora_fin: formReserva.horaFin,
        materia: formReserva.materia,
        motivo: formReserva.motivo
      });

      toast.success('¡Sesión programada exitosamente!');
      setModalReserva(false);
      setFormReserva({ fecha: '', horaInicio: '', horaFin: '', materia: '', motivo: '' });
      setActiveTab('sesiones');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || error.message || 'Error al programar la sesión';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 relative">
      <div className="max-w-7xl mx-auto">

        {/* Encabezado */}
        <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <h1 className="text-3xl font-extrabold text-gray-900 flex-1 whitespace-nowrap">
            Portal del Estudiante
          </h1>
          <div className="flex justify-end items-center gap-4">
            {user && (
              <div className="flex items-center gap-2 text-gray-700 font-medium">
                {user.foto_url ? (
                  <img
                    src={`http://3.147.239.181:4000/${user.foto_url}`}
                    alt="Perfil"
                    className="w-8 h-8 rounded-full object-cover border border-gray-200"
                  />
                ) : (
                  <User className="w-5 h-5 text-gray-500" />
                )}
                <span>{user.nombre} {user.apellido}</span>
              </div>
            )}
            <Button
              data-cy="btn-cerrar-sesion"
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 border-transparent transition-colors"
            >
              Cerrar Sesión
            </Button>
          </div>
        </div>

        {/* Sistema de Pestañas (Tabs) */}
        <div className="flex bg-gray-200 p-1 rounded-lg mb-6 max-w-3xl mx-auto">
          <button
            onClick={() => setActiveTab('explorar')}
            className={`flex-1 text-sm py-2 px-3 rounded-md font-medium transition-colors ${activeTab === 'explorar' ? 'bg-white text-[#217d62] shadow-sm font-semibold' : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            Explorar Tutores
          </button>
          <button
            data-cy="tab-sesiones"
            onClick={() => setActiveTab('sesiones')}
            className={`flex-1 text-sm py-2 px-3 rounded-md font-medium transition-colors ${activeTab === 'sesiones' ? 'bg-white text-[#217d62] shadow-sm font-semibold' : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            Mis Sesiones
          </button>
          <button
            onClick={() => {
              setPlanSesionIdSeleccionada(null);
              setActiveTab('planes');
            }}
            className={`flex-1 text-sm py-2 px-3 rounded-md font-medium transition-colors ${activeTab === 'planes' ? 'bg-white text-[#217d62] shadow-sm font-semibold' : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            Plan de Estudio
          </button>
          <button
            onClick={() => setActiveTab('perfil')}
            className={`flex-1 text-sm py-2 px-3 rounded-md font-medium transition-colors ${activeTab === 'perfil' ? 'bg-white text-[#217d62] shadow-sm font-semibold' : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            Mi Perfil
          </button>
        </div>

        {/* Contenido Condicional basado en el Tab */}
        {activeTab === 'sesiones' && (
          <StudentSessions
            onVerPlan={(sesionId) => {
              setPlanSesionIdSeleccionada(sesionId);
              setActiveTab('planes');
            }}
            onCalificacionRealizada={() => cargarTutores(true)}
          />
        )}
        {activeTab === 'planes' && (
          <StudentStudyPlan
            initialSesionId={planSesionIdSeleccionada}
            onExplorarTutores={() => setActiveTab('explorar')}
          />
        )}
        {activeTab === 'perfil' && <StudentProfile />}

        {activeTab === 'explorar' && (
          <>
            {/* Panel de Filtros Avanzados (HU-007) */}
            <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 mb-8">
              <div className="flex items-center gap-2 text-gray-800 font-bold mb-4 border-b pb-2">
                <Search className="h-5 w-5 text-blue-600" /> Búsqueda Avanzada
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <input
                  type="text" placeholder="Buscar materia..." value={fMateria} onChange={(e) => setFMateria(e.target.value)}
                  className="border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <input
                  type="text" placeholder="Universidad..." value={fUniversidad} onChange={(e) => setFUniversidad(e.target.value)}
                  className="border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <select value={fExperiencia} onChange={(e) => setFExperiencia(e.target.value)} className="border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                  <option value="">Cualquier experiencia</option>
                  <option value="1-3">1 a 3 años</option>
                  <option value="4+">Más de 3 años</option>
                </select>
                <select value={fGenero} onChange={(e) => setFGenero(e.target.value)} className="border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                  <option value="">Cualquier sexo</option>
                  <option value="masculino">Masculino</option>
                  <option value="femenino">Femenino</option>
                </select>
                <select value={fEdad} onChange={(e) => setFEdad(e.target.value)} className="border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white">
                  <option value="">Cualquier edad</option>
                  <option value="<25">Menor de 25 años</option>
                  <option value="25-35">Entre 25 y 35 años</option>
                  <option value=">35">Mayor de 35 años</option>
                </select>
              </div>
            </div>

            {/* Catálogo de Tutores (HU-006) */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
                <p className="text-sm text-gray-600">Cargando catálogo de tutores...</p>
              </div>
            ) : tutoresFiltrados.length === 0 ? (
              <div className="bg-white p-8 rounded-lg border border-gray-200 text-center">
                <p className="text-gray-500">No se encontraron tutores con los filtros seleccionados.</p>
                <Button onClick={() => { setFMateria(''); setFUniversidad(''); setFExperiencia(''); setFGenero(''); setFEdad(''); }} variant="outline" className="mt-4">Limpiar Filtros</Button>
              </div>
            ) : (
              <div data-cy="tutors-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tutoresFiltrados.map((tutor) => (
                  <div key={tutor.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
                    <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
                      {tutor.foto_url ? (
                        <img src={`http://3.147.239.181:4000/${tutor.foto_url}`} alt={tutor.nombre} className="w-full h-full object-cover" />
                      ) : (
                        <User className="h-16 w-16 text-gray-400" />
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{tutor.nombre} {tutor.apellido}</h3>

                      {/* Calificación y Estadísticas Globales del Tutor (Fase 2) */}
                      <div className="flex items-center gap-1.5 mb-2">
                        <div className="flex items-center">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          <span className="ml-1 text-sm font-bold text-gray-800">
                            {Number(tutor.calificacion_promedio) > 0 ? Number(tutor.calificacion_promedio).toFixed(1) : 'Nuevo'}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          ({tutor.total_calificaciones || 0} {tutor.total_calificaciones === 1 ? 'reseña' : 'reseñas'})
                        </span>
                      </div>

                      <div className="space-y-2 text-sm text-gray-600 flex-1 mt-1">
                        <p className="flex items-center gap-2"><Book className="h-4 w-4 text-blue-600 shrink-0" /> {tutor.especialidad}</p>
                        <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-red-500 shrink-0" /> {tutor.direccion_tutoria}</p>
                        {tutor.universidad_graduacion && (
                          <p className="flex items-center gap-2"><GraduationCap className="h-4 w-4 text-gray-500 shrink-0" /> {tutor.universidad_graduacion}</p>
                        )}
                        {tutor.anio_inicio_tutorias && (
                          <p className="flex items-center gap-2"><Star className="h-4 w-4 text-yellow-500 shrink-0" /> Tutor desde {tutor.anio_inicio_tutorias}</p>
                        )}
                      </div>
                      <Button
                        onClick={() => abrirModalReserva(tutor)}
                        className="w-full mt-6 bg-blue-600 hover:bg-blue-700"
                      >
                        Ver Horarios y Reservar
                      </Button>
                    </div>
                    {/* Modal de Reserva (HU-009) */}
                    {modalReserva && tutorActivo && (
                      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg p-6 max-w-lg w-full shadow-xl">
                          <h2 className="text-xl font-bold text-gray-900 mb-1">Programar Sesión</h2>
                          <p className="text-sm text-gray-600 mb-4 border-b pb-4">
                            Agendando tutoría con <span className="font-semibold text-blue-600">{tutorActivo.nombre} {tutorActivo.apellido}</span>
                          </p>

                          <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                                <input
                                  type="date"
                                  value={formReserva.fecha}
                                  onChange={(e) => setFormReserva({ ...formReserva, fecha: e.target.value })}
                                  min={new Date().toISOString().split('T')[0]} // Evita fechas pasadas
                                  className="w-full border border-gray-300 rounded-md p-2 text-sm outline-none focus:border-blue-500"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Materia</label>
                                <input
                                  type="text"
                                  value={formReserva.materia}
                                  disabled
                                  className="w-full border border-gray-200 bg-gray-50 text-gray-500 rounded-md p-2 text-sm"
                                />
                              </div>
                            </div>

                            {/* Indicador de Disponibilidad */}
                            {formReserva.fecha && (
                              <div className="bg-blue-50 border border-blue-100 p-3 rounded-md">
                                <div className="flex items-center gap-2 mb-2 text-blue-800 text-sm font-medium">
                                  <Calendar className="w-4 h-4" />
                                  {mensajeAtencion}
                                </div>

                                {cargandoDisponibilidad ? (
                                  <div className="flex items-center justify-center py-2 text-blue-600">
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                  </div>
                                ) : slotsGenerados.length > 0 ? (
                                  <div className="mt-3">
                                    <p className="text-xs text-gray-600 mb-2">Selecciona un bloque de horario disponible:</p>
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-32 overflow-y-auto pr-1">
                                      {slotsGenerados.map((slot, i) => (
                                        <button
                                          key={i}
                                          type="button"
                                          onClick={() => seleccionarSlot(slot.inicio, slot.fin, slot.ocupado)}
                                          disabled={slot.ocupado}
                                          className={`flex flex-col items-center justify-center p-2 rounded-md border text-xs font-medium transition-colors ${slot.ocupado
                                            ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                                            : formReserva.horaInicio === slot.inicio
                                              ? 'bg-blue-600 border-blue-600 text-white'
                                              : 'bg-white border-green-300 text-green-700 hover:bg-green-50'
                                            }`}
                                        >
                                          <span>{slot.inicio}</span>
                                          {slot.ocupado ? <XCircle className="w-3 h-3 mt-1 text-gray-400" /> : <CheckCircle2 className="w-3 h-3 mt-1" />}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                ) : null}
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Hora de Inicio</label>
                                <input
                                  type="time"
                                  value={formReserva.horaInicio}
                                  onChange={(e) => setFormReserva({ ...formReserva, horaInicio: e.target.value })}
                                  className="w-full border border-gray-300 rounded-md p-2 text-sm outline-none focus:border-blue-500"
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Hora de Fin</label>
                                <input
                                  type="time"
                                  value={formReserva.horaFin}
                                  onChange={(e) => setFormReserva({ ...formReserva, horaFin: e.target.value })}
                                  className="w-full border border-gray-300 rounded-md p-2 text-sm outline-none focus:border-blue-500"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Motivo de la Sesión</label>
                              <textarea
                                rows={3}
                                placeholder="Ej. Dudas específicas con arreglos bidimensionales..."
                                value={formReserva.motivo}
                                onChange={(e) => setFormReserva({ ...formReserva, motivo: e.target.value })}
                                className="w-full border border-gray-300 rounded-md p-2 text-sm outline-none focus:border-blue-500 resize-none"
                              ></textarea>
                            </div>
                          </div>

                          <div className="flex gap-3 mt-6 justify-end">
                            <Button onClick={() => setModalReserva(false)} disabled={isSubmitting} className="bg-red-600 hover:bg-red-700 text-white border-transparent">
                              Cancelar
                            </Button>
                            <Button onClick={handleReservar} isLoading={isSubmitting} className="bg-blue-600 hover:bg-blue-700">
                              Confirmar Reserva
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>


            )}
          </>
        )}
      </div>
    </div>
  );
};