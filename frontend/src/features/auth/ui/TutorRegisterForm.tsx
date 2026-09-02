import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { Input } from '../../../shared/ui/Input';
import { Button } from '../../../shared/ui/Button';
import { Select } from '../../../shared/ui/Select';
import { ImageUpload } from '../../../shared/ui/ImageUpload';
import { authService } from '../api/authService';

export const TutorRegisterForm = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    carnet_id: '',
    correo: '',
    contrasena: '',
    telefono: '',
    direccion: '',
    fecha_nacimiento: '',
    genero: '',
    numero_identificacion_tutor: '',
    especialidad: '',
    direccion_tutoria: '',
    anio_inicio_tutorias: '',
    universidad_graduacion: '',
  });
  const [foto, setFoto] = useState<File | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Validaciones visuales
  const passwordCriteria = {
    length: formData.contrasena.length >= 8,
    upper: /[A-Z]/.test(formData.contrasena),
    lower: /[a-z]/.test(formData.contrasena),
    number: /[0-9]/.test(formData.contrasena),
  };
  const isPasswordValid = Object.values(passwordCriteria).every(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isPasswordValid) {
      toast.error('La contraseña no cumple con todos los requisitos.');
      return;
    }

    if (!foto) {
      toast.error('La fotografía de perfil es obligatoria para los tutores.');
      return;
    }

    setIsLoading(true);

    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) data.append(key, value);
      });
      data.append('foto', foto);

      const response = await authService.registerTutor(data);
      toast.success(response.message || 'Registro exitoso. Cuenta pendiente de aprobación.');
      navigate('/login');
    } catch (err) {
      let message = 'Error al registrar el tutor.';
      if (isAxiosError(err) && err.response?.data?.error) {
        message = err.response.data.error;
      }
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 text-left">
      {/* Datos Personales */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Datos Personales</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Nombre" name="nombre" value={formData.nombre} onChange={handleChange} required disabled={isLoading} />
          <Input label="Apellido" name="apellido" value={formData.apellido} onChange={handleChange} required disabled={isLoading} />
          <Input label="Carnet / ID" name="carnet_id" value={formData.carnet_id} onChange={handleChange} required disabled={isLoading} />
          <Input label="Correo Electrónico" name="correo" type="email" value={formData.correo} onChange={handleChange} required disabled={isLoading} />
        </div>

        <div className="bg-gray-50 border border-gray-200 p-4 rounded-md mt-4">
          <Input 
            label="Contraseña" 
            name="contrasena" 
            type="password" 
            value={formData.contrasena} 
            onChange={handleChange} 
            required 
            disabled={isLoading}
          />
          <div className="mt-2 text-xs grid grid-cols-2 gap-1">
            <span className={passwordCriteria.length ? 'text-green-600' : 'text-gray-500'}>✓ Mínimo 8 caracteres</span>
            <span className={passwordCriteria.upper ? 'text-green-600' : 'text-gray-500'}>✓ Al menos una mayúscula</span>
            <span className={passwordCriteria.lower ? 'text-green-600' : 'text-gray-500'}>✓ Al menos una minúscula</span>
            <span className={passwordCriteria.number ? 'text-green-600' : 'text-gray-500'}>✓ Al menos un número</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <Input label="Teléfono" name="telefono" type="tel" value={formData.telefono} onChange={handleChange} disabled={isLoading} helperText="Opcional" />
          <Input label="Fecha de Nacimiento" name="fecha_nacimiento" type="date" value={formData.fecha_nacimiento} onChange={handleChange} disabled={isLoading} helperText="Opcional" />
          <Input label="Dirección" name="direccion" value={formData.direccion} onChange={handleChange} disabled={isLoading} className="sm:col-span-2" helperText="Opcional" />
          <Select 
            label="Género" 
            name="genero" 
            value={formData.genero} 
            onChange={handleChange} 
            disabled={isLoading} 
            className="sm:col-span-2"
            helperText="Opcional"
            options={[
              { value: 'masculino', label: 'Masculino' },
              { value: 'femenino', label: 'Femenino' },
              { value: 'otro', label: 'Otro' },
            ]} 
          />
        </div>
      </div>

      {/* Datos Profesionales */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Datos Profesionales (Tutor)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Número de Identificación de Tutor" name="numero_identificacion_tutor" value={formData.numero_identificacion_tutor} onChange={handleChange} required disabled={isLoading} />
          <Input label="Especialidad" name="especialidad" value={formData.especialidad} onChange={handleChange} required disabled={isLoading} placeholder="Ej. Matemáticas" />
          <Input label="Dirección de Tutoría" name="direccion_tutoria" value={formData.direccion_tutoria} onChange={handleChange} required disabled={isLoading} className="sm:col-span-2" placeholder="Presencial / Online" />
          <Input label="Año de Inicio" name="anio_inicio_tutorias" type="number" min="1950" max={new Date().getFullYear()} value={formData.anio_inicio_tutorias} onChange={handleChange} disabled={isLoading} helperText="Opcional" />
          <Input label="Universidad de Graduación" name="universidad_graduacion" value={formData.universidad_graduacion} onChange={handleChange} disabled={isLoading} helperText="Opcional" />
        </div>
      </div>

      <ImageUpload 
        label="Fotografía de Perfil" 
        onChange={setFoto} 
        required
        helperText="Requerido. Debe ser una foto clara de tu rostro."
      />

      <Button type="submit" isLoading={isLoading} className="mt-4" disabled={!isPasswordValid || !foto}>
        Registrarse como Tutor
      </Button>
    </form>
  );
};
