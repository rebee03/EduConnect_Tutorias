import { useNavigate, Link } from 'react-router-dom';
import { Home, ArrowLeft, HelpCircle } from 'lucide-react';
import { Button } from '../../../shared/ui/Button';

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full text-center bg-white border border-gray-200 rounded-xl shadow-xs p-8 sm:p-10">
        <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-blue-50 text-blue-600 mb-6">
          <HelpCircle className="h-10 w-10" />
        </div>

        <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
          Error 404
        </span>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-4 mb-2">
          Página no encontrada
        </h1>

        <p className="text-sm text-gray-600 mb-8 leading-relaxed">
          Lo sentimos, la página que buscas no existe o ha sido movida a otra ubicación.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="w-full sm:w-auto flex-1">
            <Button variant="primary" className="flex items-center justify-center gap-2">
              <Home className="h-4 w-4" />
              Ir al Inicio
            </Button>
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto flex items-center justify-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Regresar
          </Button>
        </div>
      </div>
    </div>
  );
};
