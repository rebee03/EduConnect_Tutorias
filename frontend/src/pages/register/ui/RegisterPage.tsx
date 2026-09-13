import { useState } from 'react';
import { Link } from 'react-router-dom';
import { StudentRegisterForm } from '../../../features/auth/ui/StudentRegisterForm';
import { TutorRegisterForm } from '../../../features/auth/ui/TutorRegisterForm';

export const RegisterPage = () => {
  const [activeTab, setActiveTab] = useState<'estudiante' | 'tutor'>('estudiante');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-2xl bg-white border border-gray-200 rounded-lg shadow-sm p-6 sm:p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Crear una Cuenta</h1>
          <p className="text-sm text-gray-600 mt-1">Únete a EduConnect</p>
        </div>

        {/* Pestañas / Toggle */}
        <div className="flex bg-gray-100 p-1 rounded-md mb-6 max-w-sm mx-auto">
          <button
            type="button"
            className={`flex-1 text-sm py-2 px-4 rounded-md font-medium transition-colors ${
              activeTab === 'estudiante'
                ? 'bg-white text-[#1c4477] shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => setActiveTab('estudiante')}
          >
            Soy Estudiante
          </button>
          <button
            type="button"
            className={`flex-1 text-sm py-2 px-4 rounded-md font-medium transition-colors ${
              activeTab === 'tutor'
                ? 'bg-white text-[#1c4477] shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            onClick={() => setActiveTab('tutor')}
          >
            Soy Tutor
          </button>
        </div>

        {/* Formularios */}
        <div className="mb-6">
          {activeTab === 'estudiante' ? <StudentRegisterForm /> : <TutorRegisterForm />}
        </div>

        {/* Footer */}
        <div className="text-center pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-600">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="text-[#2fa582] font-medium hover:text-[#217d62] hover:underline">
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
