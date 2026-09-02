import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { Input } from '../../../shared/ui/Input';
import { Button } from '../../../shared/ui/Button';
import { authService } from '../api/authService';
import { setCredentials, setTempToken } from '../../../entities/session/model/sessionSlice';

interface LoginFormProps {
  onRequire2FA: (tempToken: string) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onRequire2FA }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!correo.trim() || !contrasena) {
      const msg = 'Por favor ingresa tu correo y contraseña.';
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    setIsLoading(true);

    try {
      const response = await authService.login({
        correo: correo.trim(),
        contrasena,
      });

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
      } else {
        navigate('/');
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
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {errorMsg && (
        <div className="p-3 text-sm text-red-700 bg-red-100 border border-red-300 rounded-md">
          {errorMsg}
        </div>
      )}

      <Input
        label="Correo Electrónico"
        type="email"
        placeholder="ejemplo@correo.com"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        disabled={isLoading}
        required
      />

      <Input
        label="Contraseña"
        type="password"
        placeholder="••••••••"
        value={contrasena}
        onChange={(e) => setContrasena(e.target.value)}
        disabled={isLoading}
        required
      />

      <Button type="submit" isLoading={isLoading} className="mt-2">
        Iniciar Sesión
      </Button>

      <div className="text-center pt-3 border-t border-gray-100 mt-2">
        <p className="text-sm text-gray-600">
          ¿No tienes cuenta?{' '}
          <a href="/register" className="text-blue-600 font-medium hover:underline">
            Regístrate aquí
          </a>
        </p>
      </div>
    </form>
  );
};
