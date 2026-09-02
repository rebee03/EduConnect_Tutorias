import { useState } from 'react';
import { LoginForm } from '../../../features/auth/ui/LoginForm';
import { Admin2FAForm } from '../../../features/auth/ui/Admin2FAForm';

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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-lg shadow-sm p-6 sm:p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">EduConnect</h1>
          <p className="text-sm text-gray-600 mt-1">
            {step === 'login'
              ? 'Inicia sesión con tu cuenta'
              : 'Autenticación de Segundo Factor'}
          </p>
        </div>

        {step === 'login' ? (
          <LoginForm onRequire2FA={handleRequire2FA} />
        ) : (
          <Admin2FAForm tempToken={tempToken} onBack={handleBackToLogin} />
        )}
      </div>
    </div>
  );
};

