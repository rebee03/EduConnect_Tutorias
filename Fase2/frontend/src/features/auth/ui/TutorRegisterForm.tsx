import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock, IdCard, UserPlus, Phone, Calendar, MapPin, Users, Briefcase, GraduationCap, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '../../../shared/ui/Input';
import { Button } from '../../../shared/ui/Button';
import { Select } from '../../../shared/ui/Select';
import { PasswordInput } from '../../../shared/ui/PasswordInput';
import { ImageUpload } from '../../../shared/ui/ImageUpload';
import { PdfUpload } from '../../../shared/ui/PdfUpload';
import { authService } from '../api/authService';

const tutorRegisterSchema = z.object({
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
  numero_identificacion_tutor: z.string().min(1, 'El número de identificación es requerido'),
  especialidad: z.string().min(1, 'La especialidad es requerida'),
  direccion_tutoria: z.string().min(1, 'La dirección de tutoría es requerida'),
  anio_inicio_tutorias: z.string().optional(),
  universidad_graduacion: z.string().optional(),
  foto: z.instanceof(File, { message: "La fotografía de perfil es obligatoria para los tutores." }),
  archivo_pdf: z.instanceof(File, { message: "El documento PDF del CV es obligatorio." }),
});

type TutorRegisterValues = z.infer<typeof tutorRegisterSchema>;

export const TutorRegisterForm = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
  } = useForm<TutorRegisterValues>({
    resolver: zodResolver(tutorRegisterSchema),
    mode: 'onChange',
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
      numero_identificacion_tutor: '',
      especialidad: '',
      direccion_tutoria: '',
      anio_inicio_tutorias: '',
      universidad_graduacion: '',
    },
  });

  const onSubmit = async (data: TutorRegisterValues) => {
    setIsLoading(true);

    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && key !== 'foto' && key !== 'archivo_pdf') {
          formData.append(key, value as string);
        }
      });
      if (data.foto) {
        formData.append('foto', data.foto);
      }
      if (data.archivo_pdf) {
        formData.append('archivo_pdf', data.archivo_pdf);
      }

      const response = await authService.registerTutor(formData);
      toast.success(response.message || 'Registro exitoso. Cuenta pendiente de aprobación.');
      navigate('/login');
    } catch (err) {
      let message = 'Error al registrar el tutor.';
      if (isAxiosError(err) && err.response?.data?.error) {
        message = message + " " + err.response.data.error;
      }
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6 text-left">
      {/* Datos Personales */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Datos Personales</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Nombre"
            icon={<User className="w-4 h-4" />}
            disabled={isLoading}
            required
            error={errors.nombre?.message}
            {...register('nombre')}
          />
          <Input
            label="Apellido"
            icon={<User className="w-4 h-4" />}
            disabled={isLoading}
            required
            error={errors.apellido?.message}
            {...register('apellido')}
          />
          <Input
            label="Carnet / ID"
            icon={<IdCard className="w-4 h-4" />}
            disabled={isLoading}
            required
            error={errors.carnet_id?.message}
            {...register('carnet_id')}
          />
          <Input
            label="Correo Electrónico"
            icon={<Mail className="w-4 h-4" />}
            type="email"
            disabled={isLoading}
            required
            error={errors.correo?.message}
            {...register('correo')}
          />
        </div>

        <PasswordInput
          label="Contraseña"
          icon={<Lock className="w-4 h-4" />}
          disabled={isLoading}
          required
          error={errors.contrasena?.message}
          {...register('contrasena')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <Input
            label="Teléfono"
            icon={<Phone className="w-4 h-4" />}
            type="tel"
            disabled={isLoading}
            helperText="Opcional"
            error={errors.telefono?.message}
            {...register('telefono')}
          />
          <Input
            label="Fecha de Nacimiento"
            icon={<Calendar className="w-4 h-4" />}
            type="date"
            disabled={isLoading}
            helperText="Obligatorio para tutores"
            error={errors.fecha_nacimiento?.message}
            {...register('fecha_nacimiento')}
          />
          <Input
            label="Dirección"
            icon={<MapPin className="w-4 h-4" />}
            disabled={isLoading}
            className="sm:col-span-2"
            helperText="Opcional"
            error={errors.direccion?.message}
            {...register('direccion')}
          />
          <Select
            label="Género"
            icon={<Users className="w-4 h-4" />}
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
      </div>

      {/* Datos Profesionales */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Datos Profesionales (Tutor)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Número de Identificación de Tutor"
            icon={<IdCard className="w-4 h-4" />}
            disabled={isLoading}
            required
            error={errors.numero_identificacion_tutor?.message}
            {...register('numero_identificacion_tutor')}
          />
          <Input
            label="Especialidad"
            icon={<Briefcase className="w-4 h-4" />}
            disabled={isLoading}
            required
            placeholder="Matemáticas"
            error={errors.especialidad?.message}
            {...register('especialidad')}
          />
          <Input
            label="Dirección de Tutoría"
            icon={<Building2 className="w-4 h-4" />}
            disabled={isLoading}
            required
            className="sm:col-span-2"
            placeholder="Presencial / Online"
            error={errors.direccion_tutoria?.message}
            {...register('direccion_tutoria')}
          />
          <Input
            label="Año de Inicio"
            icon={<Calendar className="w-4 h-4" />}
            type="number"
            min="1950"
            max={new Date().getFullYear()}
            disabled={isLoading}
            helperText="Opcional"
            error={errors.anio_inicio_tutorias?.message}
            {...register('anio_inicio_tutorias')}
          />
          <Input
            label="Universidad de Graduación"
            icon={<GraduationCap className="w-4 h-4" />}
            disabled={isLoading}
            helperText="Opcional"
            error={errors.universidad_graduacion?.message}
            {...register('universidad_graduacion')}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
        <Controller
          name="foto"
          control={control}
          render={({ field: { onChange } }) => (
            <ImageUpload
              label="Fotografía de Perfil"
              onChange={onChange}
              required
              helperText="Requerido. Debe ser una foto clara de tu rostro."
              error={errors.foto?.message}
            />
          )}
        />
        <Controller
          name="archivo_pdf"
          control={control}
          render={({ field: { onChange } }) => (
            <PdfUpload
              label="Curriculum Vitae (PDF)"
              onChange={onChange}
              required
              helperText="Requerido. Sube un PDF con tu CV."
              error={errors.archivo_pdf?.message}
            />
          )}
        />
      </div>

      <Button type="submit" isLoading={isLoading} className="mt-4 flex items-center justify-center gap-2 !bg-[#1c4477] hover:!bg-[#132f53]" disabled={!isValid}>
        <UserPlus className="w-5 h-5" />
        Registrarse como Tutor
      </Button>
    </form>
  );
};
