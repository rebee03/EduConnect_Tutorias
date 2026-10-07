import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '../../../shared/ui/Input';
import { Button } from '../../../shared/ui/Button';
import { authService } from '../api/authService';
import { setCredentials, setTempToken } from '../../../entities/session/model/sessionSlice';

const loginSchema = z.object({
  correo: z.string().email({ message: "Debe ser un correo electrónico válido" }),
  contrasena: z.string().optional(),
  token: z.string().optional(),
}).superRefine((data, ctx) => {
  // Si no se ingresó token (inicio de sesión normal), la contraseña es obligatoria
  if (!data.token || data.token.trim() === '') {
    if (!data.contrasena || data.contrasena.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "La contraseña es obligatoria",
        path: ["contrasena"],
      });
    }
  } else {
    // Si se ingresó token (primer inicio), el token es obligatorio
    if (!data.token || data.token.trim() === '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El token es obligatorio",
        path: ["token"],
      });
    }
  }
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onRequire2FA: (tempToken: string) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onRequire2FA }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isFirstAccess, setIsFirstAccess] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      correo: '',
      contrasena: '',
      token: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setErrorMsg(null);
    setIsLoading(true);

    try {
      // Si es primer acceso, enviamos solo el correo y el token (sin contraseña)
      const payload = isFirstAccess
        ? { correo: data.correo, token: data.token }
        : data;

      const response = await authService.login(payload);

      if (response.requires2FA) {
        dispatch(setTempToken(response.tempToken));
        toast.info(response.message || 'Paso 1 completado. Se requiere el archivo de segundo factor.');
        onRequire2FA(response.tempToken);
        return;
      }

      // Login exitoso estándar
      dispatch(setCredentials({ user: response.usuario, token: response.token }));
      toast.success(response.message || 'Inicio de sesión exitoso');

      if (response.usuario.rol === 'administrador') {
        navigate('/admin');
      } else if (response.usuario.rol === 'tutor') {
        navigate('/tutor');
      } else {
        navigate('/estudiante');
      }
    } catch (err) {
      let message = 'Ocurrió un error inesperado al iniciar sesión.';
      if (isAxiosError(err) && err.response?.data?.error) {
        message = err.response.data.error;
      }
      setErrorMsg(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {errorMsg && (
        <div className="p-3 text-sm text-red-700 bg-red-100 border border-red-300 rounded-md">
          {errorMsg}
        </div>
      )}

      <Input
        data-cy="email-input"
        label="Correo Electrónico"
        icon={<Mail className="w-4 h-4" />}
        type="email"
        placeholder="ejemplo@correo.com"
        disabled={isLoading}
        error={errors.correo?.message}
        {...register('correo')}
      />

      <Input
        data-cy="password-input"
        label={isFirstAccess ? "Nueva Contraseña (Opcional)" : "Contraseña"}
        icon={<Lock className="w-4 h-4" />}
        type="password"
        placeholder="••••••••"
        disabled={isLoading}
        error={errors.contrasena?.message}
        {...register('contrasena')}
      />

      <div className="flex items-center gap-2 mt-1">
        <input
          type="checkbox"
          id="firstAccess"
          className="rounded text-[#1c4477] focus:ring-[#1c4477]"
          checked={isFirstAccess}
          onChange={(e) => {
            const isChecked = e.target.checked;
            setIsFirstAccess(isChecked);
            if (!isChecked) {
              setValue('token', '');
            }
          }}
        />
        <label htmlFor="firstAccess" className="text-sm text-gray-700 cursor-pointer select-none">
          Es mi primer inicio de sesión (Tengo un token)
        </label>
      </div>

      {isFirstAccess && (
        <Input
          label="Token de Verificación"
          type="text"
          placeholder="Ingresa el token que recibiste por correo..."
          disabled={isLoading}
          error={errors.token?.message}
          {...register('token')}
        />
      )}

      <Button data-cy="iniciar-sesion-button" type="submit" isLoading={isLoading} className="mt-2 flex items-center justify-center gap-2 !bg-[#1c4477] hover:!bg-[#132f53]">
        <LogIn className="w-5 h-5" />
        Iniciar Sesión
      </Button>

      <div className="text-center pt-3 border-t border-gray-100 mt-2">
        <p className="text-sm text-gray-600">
          ¿No tienes cuenta?{' '}
          <Link to="/register" className="text-[#2fa582] font-medium hover:text-[#217d62] hover:underline">
            Regístrate aquí
          </Link>
        </p>
      </div>
    </form>
  );
};