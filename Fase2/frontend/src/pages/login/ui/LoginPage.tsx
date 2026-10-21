import { useState } from 'react';
import { LoginForm } from '../../../features/auth/ui/LoginForm';
import { Admin2FAForm } from '../../../features/auth/ui/Admin2FAForm';
import tutorImage from '../../../shared/assets/tutor-image.png';

export const LoginPage = () => {
  const [step, setStep] = useState<'login' | '2fa'>('login');
  const [tempToken, setTempToken] = useState<string>('');

  const handleRequire2FA = (token: string) => {
    setTempToken(token);
    setStep('2fa');
  };

  const handleBackToLogin = () => {
    setTempToken('');
    setStep('login');
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Columna Izquierda: Imagen (Oculta en móviles) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-r from-blue-100 via-blue-50 to-white items-center justify-center p-12 relative overflow-hidden">
        <div className="w-full max-w-xl xl:max-w-2xl z-10">
          <img
            src={tutorImage}
            alt="Ilustración de Tutor"
            className="w-full h-auto object-contain drop-shadow-md hover:scale-105 transition-transform duration-500 ease-in-out"
          />
        </div>
      </div>

      {/* Columna Derecha: Formulario */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8 flex flex-col items-center">
            <img
              src="/android-chrome-192x192.png"
              alt="EduConnect Logo"
              className="w-32 h-32 object-contain mb-2 drop-shadow-sm"
              data-cy="educonnect-logo"
            />
            <p className="text-sm text-gray-600 font-medium">
              {step === 'login'
                ? 'Inicia sesión con tu cuenta'
                : 'Autenticación de Segundo Factor'}
            </p>
          </div>

          <div className="w-full">
            {step === 'login' ? (
              <LoginForm onRequire2FA={handleRequire2FA} />
            ) : (
              <Admin2FAForm tempToken={tempToken} onBack={handleBackToLogin} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

