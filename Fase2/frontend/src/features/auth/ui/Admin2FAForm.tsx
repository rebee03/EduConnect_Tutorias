import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '../../../shared/ui/Button';
import { authService } from '../api/authService';
import { setCredentials } from '../../../entities/session/model/sessionSlice';
import { decodeTokenPayload } from '../../../shared/lib/jwt';

const admin2FASchema = z.object({
  'auth2-ayd1': z.instanceof(File, { message: 'Por favor selecciona el archivo auth2-ayd1 para continuar.' })
});

type Admin2FAValues = z.infer<typeof admin2FASchema>;

interface Admin2FAFormProps {
  tempToken: string;
  onBack: () => void;
}

export const Admin2FAForm: React.FC<Admin2FAFormProps> = ({ tempToken, onBack }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Admin2FAValues>({
    resolver: zodResolver(admin2FASchema),
  });

  const onSubmit = async (data: Admin2FAValues) => {
    setErrorMsg(null);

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
      formData.append('auth2-ayd1', data['auth2-ayd1']);
      formData.append('usuario_id', String(userId));

      // Se envia el FormData junto con el tempToken para la cabecera Authorization
      const response = await authService.verify2FA(formData, tempToken);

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
    <form data-cy="admin-2fa-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 text-left">
      <div className="bg-blue-50 border border-blue-200 rounded-md p-3 text-sm text-blue-800">
        <p className="font-semibold">Paso 2: Verificación de Administrador</p>
        <p className="mt-1 text-xs text-blue-700">
          Para acceder como administrador, sube el archivo con tu clave de segundo factor (<strong>auth2-ayd1</strong>).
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

        <Controller
          name="auth2-ayd1"
          control={control}
          render={({ field: { onChange, value } }) => {
            const selectedFile = value as unknown as File | undefined;

            return (
              <>
                <input
                  data-cy="auth2-file-input"
                  id="auth2-file"
                  type="file"
                  accept=".txt"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      onChange(e.target.files[0]);
                    } else {
                      onChange(null);
                    }
                  }}
                  disabled={isLoading}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 border border-gray-300 rounded-md p-1 bg-white cursor-pointer"
                />
                {selectedFile && (
                  <p className="text-xs text-gray-500 mt-1">
                    Archivo seleccionado: <span className="font-medium text-gray-700">{selectedFile.name}</span>
                  </p>
                )}
              </>
            );
          }}
        />
        {errors['auth2-ayd1'] && (
          <p className="text-xs text-red-600 mt-1">{errors['auth2-ayd1'].message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2 mt-2">
        <Button data-cy="verificar-2fa-btn" type="submit" isLoading={isLoading} className="!bg-[#1c4477] hover:!bg-[#132f53]">
          Verificar y Entrar al Panel
        </Button>
        <Button
          data-cy="btn-regresar-login"
          type="button"
          variant="danger"
          onClick={onBack}
          disabled={isLoading}
        >
          Regresar a Inicio de Sesión
        </Button>
      </div>
    </form>
  );
};