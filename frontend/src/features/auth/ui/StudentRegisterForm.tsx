import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '../../../shared/ui/Input';
import { Button } from '../../../shared/ui/Button';
import { Select } from '../../../shared/ui/Select';
import { ImageUpload } from '../../../shared/ui/ImageUpload';
import { authService } from '../api/authService';

const studentRegisterSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido'),
  apellido: z.string().min(1, 'El apellido es requerido'),
  carnet_id: z.string().min(1, 'El carnet/ID es requerido'),
  correo: z.string().email('Debe ser un correo electrónico válido'),
  contrasena: z
    .string()
    .min(8, 'Debe tener al menos 8 caracteres')
    .regex(/[A-Z]/, 'Debe contener al menos una mayúscula')
    .regex(/[a-z]/, 'Debe contener al menos una minúscula')
    .regex(/[0-9]/, 'Debe contener al menos un número'),
  telefono: z.string().optional(),
  direccion: z.string().optional(),
  fecha_nacimiento: z.string().optional(),
  genero: z.string().optional(),
  foto: z.instanceof(File).optional().nullable(),
});

type StudentRegisterValues = z.infer<typeof studentRegisterSchema>;

export const StudentRegisterForm = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<StudentRegisterValues>({
    resolver: zodResolver(studentRegisterSchema),
    defaultValues: {
      nombre: '',
      apellido: '',
      carnet_id: '',
      correo: '',
      contrasena: '',
      telefono: '',
      direccion: '',
      fecha_nacimiento: '',
      genero: '',
      foto: null,
    },
  });

  const watchContrasena = watch('contrasena', '');

  const passwordCriteria = {
    length: watchContrasena.length >= 8,
    upper: /[A-Z]/.test(watchContrasena),
    lower: /[a-z]/.test(watchContrasena),
    number: /[0-9]/.test(watchContrasena),
  };
  const isPasswordValid = watchContrasena ? Object.values(passwordCriteria).every(Boolean) : false;

  const onSubmit = async (data: StudentRegisterValues) => {
    setIsLoading(true);

    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && key !== 'foto') {
          formData.append(key, value as string);
        }
      });
      if (data.foto) {
        formData.append('foto', data.foto);
      }

      const response = await authService.registerEstudiante(formData);
      toast.success(response.message || 'Registro exitoso. Cuenta pendiente de aprobación.');
      navigate('/login');
    } catch (err) {
      let message = 'Error al registrar el estudiante.';
      if (isAxiosError(err) && err.response?.data?.error) {
        message = err.response.data.error;
      }
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 text-left">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input 
          label="Nombre" 
          disabled={isLoading}
          error={errors.nombre?.message}
          {...register('nombre')}
        />
        <Input 
          label="Apellido" 
          disabled={isLoading}
          error={errors.apellido?.message}
          {...register('apellido')}
        />
        <Input 
          label="Carnet / ID" 
          disabled={isLoading}
          error={errors.carnet_id?.message}
          {...register('carnet_id')}
        />
        <Input 
          label="Correo Electrónico" 
          type="email" 
          disabled={isLoading}
          error={errors.correo?.message}
          {...register('correo')}
        />
      </div>

      <div className="bg-gray-50 border border-gray-200 p-4 rounded-md">
        <Input 
          label="Contraseña" 
          type="password" 
          disabled={isLoading}
          error={errors.contrasena?.message}
          {...register('contrasena')}
        />
        <div className="mt-2 text-xs grid grid-cols-2 gap-1">
          <span className={passwordCriteria.length ? 'text-green-600' : 'text-gray-500'}>✓ Mínimo 8 caracteres</span>
          <span className={passwordCriteria.upper ? 'text-green-600' : 'text-gray-500'}>✓ Al menos una mayúscula</span>
          <span className={passwordCriteria.lower ? 'text-green-600' : 'text-gray-500'}>✓ Al menos una minúscula</span>
          <span className={passwordCriteria.number ? 'text-green-600' : 'text-gray-500'}>✓ Al menos un número</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input 
          label="Teléfono" 
          type="tel" 
          disabled={isLoading} 
          helperText="Opcional"
          error={errors.telefono?.message}
          {...register('telefono')}
        />
        <Input 
          label="Fecha de Nacimiento" 
          type="date" 
          disabled={isLoading} 
          helperText="Opcional"
          error={errors.fecha_nacimiento?.message}
          {...register('fecha_nacimiento')}
        />
        <Input 
          label="Dirección" 
          disabled={isLoading} 
          className="sm:col-span-2" 
          helperText="Opcional"
          error={errors.direccion?.message}
          {...register('direccion')}
        />
        <Select 
          label="Género" 
          disabled={isLoading} 
          className="sm:col-span-2"
          helperText="Opcional"
          error={errors.genero?.message}
          options={[
            { value: 'masculino', label: 'Masculino' },
            { value: 'femenino', label: 'Femenino' },
            { value: 'otro', label: 'Otro' },
          ]}
          {...register('genero')}
        />
      </div>

      <Controller
        name="foto"
        control={control}
        render={({ field: { onChange } }) => (
          <ImageUpload 
            label="Fotografía de Perfil" 
            onChange={onChange}
            helperText="Opcional. Te ayudará a ser identificado por los tutores."
            error={errors.foto?.message}
          />
        )}
      />

      <Button type="submit" isLoading={isLoading} className="mt-4" disabled={!isPasswordValid}>
        Registrarse como Estudiante
      </Button>
    </form>
  );
};
