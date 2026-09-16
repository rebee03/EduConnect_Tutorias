import { useEffect, useState } from 'react';
import { adminApi, type DashboardMetrics } from '../../../shared/api/admin.api';
import { Users, GraduationCap, CalendarDays, UserX } from 'lucide-react';

const AnimatedNumber = ({ value, className }: { value: number | string; className: string }) => {
  return (
    <div className="overflow-hidden">
      <h3 key={value} className={`${className} animate-[slideUp_0.5s_ease-out]`}>
        {value}
      </h3>
    </div>
  );
};

export const AdminMetrics = ({ refreshKey }: { refreshKey?: number }) => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        if (!metrics) setLoading(true);
        const data = await adminApi.getDashboardMetrics();
        setMetrics(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Error al cargar las métricas');
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, [refreshKey]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 animate-pulse h-32" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-8 text-sm text-center">
        {error}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Tarjeta Estudiantes */}
      <div className="bg-[#f0f9ff] rounded-lg p-6 shadow-sm border border-blue-100 flex items-center justify-between">
        <div>
          <p className="text-blue-900/60 text-sm font-medium mb-1">Total Estudiantes</p>
          <AnimatedNumber 
            value={metrics?.total_estudiantes || 0} 
            className="text-3xl font-bold text-blue-900" 
          />
        </div>
        <div className="bg-blue-100/50 p-3 rounded-full">
          <Users className="w-8 h-8 text-blue-400" />
        </div>
      </div>

      {/* Tarjeta Tutores */}
      <div className="bg-[#f0fdf4] rounded-lg p-6 shadow-sm border border-green-100 flex items-center justify-between">
        <div>
          <p className="text-green-900/60 text-sm font-medium mb-1">Tutores Aprobados</p>
          <AnimatedNumber 
            value={metrics?.total_tutores_aprobados || 0} 
            className="text-3xl font-bold text-green-900" 
          />
        </div>
        <div className="bg-green-100/50 p-3 rounded-full">
          <GraduationCap className="w-8 h-8 text-green-400" />
        </div>
      </div>

      {/* Tarjeta Sesiones */}
      <div className="bg-[#faf5ff] rounded-lg p-6 shadow-sm border border-purple-100 flex items-center justify-between">
        <div>
          <p className="text-purple-900/60 text-sm font-medium mb-1">Sesiones del Mes</p>
          <AnimatedNumber 
            value={metrics?.sesiones_activas_mes || 0} 
            className="text-3xl font-bold text-purple-900" 
          />
        </div>
        <div className="bg-purple-100/50 p-3 rounded-full">
          <CalendarDays className="w-8 h-8 text-purple-400" />
        </div>
      </div>

      {/* Tarjeta Inactivos/Rechazados */}
      <div className="bg-[#fff1f2] rounded-lg p-6 shadow-sm border border-rose-100 flex items-center justify-between">
        <div>
          <p className="text-rose-900/60 text-sm font-medium mb-1">Inactivos / Rechazados</p>
          <AnimatedNumber 
            value={metrics?.total_inactivos_rechazados || 0} 
            className="text-3xl font-bold text-rose-900" 
          />
        </div>
        <div className="bg-rose-100/50 p-3 rounded-full">
          <UserX className="w-8 h-8 text-rose-400" />
        </div>
      </div>
    </div>
  );
};
