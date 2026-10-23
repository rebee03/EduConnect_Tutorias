import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Button } from '../../../shared/ui/Button';
import { User, Mail, Phone, MapPin, Calendar, CheckCircle2, Lock, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../../shared/api/index';
import { setCredentials } from '../../../entities/session/model/sessionSlice';

export const StudentProfile = () => {
  const dispatch = useDispatch();
  const token = useSelector((state: any) => state.session.token);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Profile form state
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    correo: '', // Read-only
    telefono: '',
    direccion: '',
    fecha_nacimiento: '',
    genero: '',
    foto_url: '',
  });

  useEffect(() => {
    cargarPerfil();
  }, []);

  const cargarPerfil = async () => {
    try {
      setLoading(true);
      const { data } = await apiClient.get('/users/profile');
      if (data.usuario) {
        setFormData({
          nombre: data.usuario.nombre || '',
          apellido: data.usuario.apellido || '',
          correo: data.usuario.correo || '',
          telefono: data.usuario.telefono || '',
          direccion: data.usuario.direccion || '',
          fecha_nacimiento: data.usuario.fecha_nacimiento ? data.usuario.fecha_nacimiento.split('T')[0] : '',
          genero: data.usuario.genero || '',
          foto_url: data.usuario.foto_url || '',
        });
      }
    } catch (error) {
      toast.error('Error al cargar la información del perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleGuardar = async () => {
    try {
      setSaving(true);
      const payload = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        telefono: formData.telefono,
        direccion: formData.direccion,
        fecha_nacimiento: formData.fecha_nacimiento,
        genero: formData.genero,
      };

      const { data } = await apiClient.put('/users/profile', payload);
      
      // Update local storage / redux with the new name if needed
      dispatch(setCredentials({ user: data.usuario, token }));
      
      toast.success('Perfil actualizado correctamente');
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Error al guardar los cambios';
      toast.error(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
        <p className="text-sm text-gray-600">Cargando perfil...</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm max-w-3xl mx-auto overflow-hidden">
      <div className="bg-blue-600 p-6 text-white">
        <div className="flex items-center gap-4">
          {formData.foto_url ? (
            <div className="h-16 w-16 rounded-full overflow-hidden border-2 border-white/50 bg-white">
              <img 
                src={`http://loc3.147.239.181alhost:4000/${formData.foto_url}`} 
                alt="Perfil" 
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="bg-white/20 p-4 rounded-full">
              <User className="h-10 w-10 text-white" />
            </div>
          )}
          <div>
            <h2 className="text-2xl font-bold">{formData.nombre} {formData.apellido}</h2>
            <p className="text-blue-100 flex items-center gap-2">
              <Mail className="h-4 w-4" /> {formData.correo}
            </p>
          </div>
        </div>
      </div>
      
      <div className="p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input 
              type="text" 
              value={formData.nombre} 
              onChange={(e) => setFormData({...formData, nombre: e.target.value})}
              className="w-full border border-gray-300 rounded-md p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
            <input 
              type="text" 
              value={formData.apellido} 
              onChange={(e) => setFormData({...formData, apellido: e.target.value})}
              className="w-full border border-gray-300 rounded-md p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico (Solo Lectura)</label>
            <div className="relative">
              <input 
                type="email" 
                value={formData.correo} 
                disabled
                className="w-full border border-gray-300 bg-gray-50 rounded-md p-2.5 text-sm text-gray-500 cursor-not-allowed outline-none"
              />
              <Lock className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
            </div>
            <p className="text-xs text-gray-500 mt-1">El correo institucional no puede ser modificado.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-400" /> Teléfono
            </label>
            <input 
              type="tel" 
              value={formData.telefono} 
              onChange={(e) => setFormData({...formData, telefono: e.target.value})}
              className="w-full border border-gray-300 rounded-md p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" /> Fecha de Nacimiento
            </label>
            <input 
              type="date" 
              value={formData.fecha_nacimiento} 
              onChange={(e) => setFormData({...formData, fecha_nacimiento: e.target.value})}
              className="w-full border border-gray-300 rounded-md p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-400" /> Dirección
            </label>
            <input 
              type="text" 
              value={formData.direccion} 
              onChange={(e) => setFormData({...formData, direccion: e.target.value})}
              className="w-full border border-gray-300 rounded-md p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6 flex justify-end">
          <Button onClick={handleGuardar} isLoading={saving} className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2 px-6">
            <CheckCircle2 className="h-4 w-4" /> Guardar Cambios
          </Button>
        </div>
      </div>
    </div>
  );
};
