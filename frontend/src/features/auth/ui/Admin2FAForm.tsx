import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { Button } from '../../../shared/ui/Button';
import { authService } from '../api/authService';
import { setCredentials } from '../../../entities/session/model/sessionSlice';
import { decodeTokenPayload } from '../../../shared/lib/jwt';

interface Admin2FAFormProps {
  tempToken: string;
  onBack: () => void;
}

export const Admin2FAForm: React.FC<Admin2FAFormProps> = ({ tempToken, onBack }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setErrorMsg(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!file) {
      const msg = 'Por favor selecciona el archivo auth2-ayd1.txt para continuar.';
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    const payload = decodeTokenPayload(tempToken);
    const userId = payload?.id;

    if (!userId) {
      const msg = 'No se pudo identificar la sesión de administrador. Intenta iniciar sesión nuevamente.';
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('auth2_file', file);
      formData.append('usuario_id', String(userId));

      const response = await authService.verify2FA(formData);

      dispatch(setCredentials({ user: response.usuario, token: response.token }));
      toast.success(response.message || 'Autenticación 2FA completada con éxito');
      navigate('/admin');
    } catch (err) {
      let message = 'Error al validar el archivo 2FA.';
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
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
      <div className="bg-blue-50 border border-blue-200 rounded-md p-3 text-sm text-blue-800">
        <p className="font-semibold">Paso 2: Verificación de Administrador</p>
        <p className="mt-1 text-xs text-blue-700">
          Para acceder como administrador, sube el archivo con tu clave de segundo factor (<strong>auth2-ayd1.txt</strong>).
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 text-sm text-red-700 bg-red-100 border border-red-300 rounded-md">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label
          htmlFor="auth2-file"
          className="text-sm font-medium text-gray-700 dark:text-gray-200"
        >
          Archivo de Autenticación 2FA (.txt)
        </label>
        <input
          id="auth2-file"
          type="file"
          accept=".txt"
          onChange={handleFileChange}
          disabled={isLoading}
          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 border border-gray-300 rounded-md p-1 bg-white cursor-pointer"
        />
        {file && (
          <p className="text-xs text-gray-500 mt-1">
            Archivo seleccionado: <span className="font-medium text-gray-700">{file.name}</span>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2 mt-2">
        <Button type="submit" isLoading={isLoading}>
          Verificar y Entrar al Panel
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={isLoading}
        >
          Regresar a Inicio de Sesión
        </Button>
      </div>
    </form>
  );
};
