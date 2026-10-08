import React, { useState, useEffect } from 'react';
import { TrendingUp, Calendar } from 'lucide-react';
import { adminApi } from '../../shared/api/admin.api';
import type { EficienciaTutorias } from '../../shared/api/admin.api';

export const AdminReportsEfficiency: React.FC = () => {
  const [datos, setDatos] = useState<EficienciaTutorias | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Filtros de fecha
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const resultado = await adminApi.obtenerEficienciaTutorias({
        fecha_inicio: fechaInicio || undefined,
        fecha_fin: fechaFin || undefined,
      });
      setDatos(resultado);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    cargarDatos();
  };

  if (loading) return <div className="p-6 text-center">Cargando...</div>;
  if (errorMsg) return <div className="p-6 bg-red-100 text-red-700 rounded-lg">{errorMsg}</div>;
  if (!datos) return <div className="p-6 text-center">No hay datos</div>;

  return (
    <div className="p-6 bg-white rounded-lg shadow-md space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-purple-600" />
          Análisis de Eficiencia de Tutorías
        </h2>

        {/* Filtros de fecha */}
        <div className="flex gap-4 mb-8">
          <input
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <input
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition disabled:opacity-50 flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            Filtrar
          </button>
        </div>
      </div>

      {/* Métricas generales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg border border-purple-200">
          <p className="text-purple-900/60 text-sm font-medium mb-2">Tasa Asistencia</p>
          <h3 className="text-3xl font-bold text-purple-900">{datos.metricas_generales.tasa_asistencia.toFixed(1)}%</h3>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200">
          <p className="text-blue-900/60 text-sm font-medium mb-2">Programadas</p>
          <h3 className="text-3xl font-bold text-blue-900">{datos.metricas_generales.sesiones_programadas}</h3>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border border-green-200">
          <p className="text-green-900/60 text-sm font-medium mb-2">Completadas</p>
          <h3 className="text-3xl font-bold text-green-900">{datos.metricas_generales.sesiones_completadas}</h3>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg border border-red-200">
          <p className="text-red-900/60 text-sm font-medium mb-2">Canceladas</p>
          <h3 className="text-3xl font-bold text-red-900">{datos.metricas_generales.sesiones_canceladas}</h3>
        </div>
      </div>

      {/* Materias más solicitadas */}
      <div>
        <h3 className="text-xl font-bold text-gray-800 mb-4">Materias Más Solicitadas</h3>
        <div className="bg-gray-50 rounded-lg p-6">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-300">
              <tr>
                <th className="text-left font-semibold text-gray-700 pb-3">Materia</th>
                <th className="text-right font-semibold text-gray-700 pb-3">Cantidad</th>
              </tr>
            </thead>
            <tbody>
              {datos.materias_mas_solicitadas.slice(0, 5).map((materia, idx) => (
                <tr key={idx} className="border-b border-gray-200 hover:bg-gray-100 transition">
                  <td className="py-3 text-gray-800">{materia.materia}</td>
                  <td className="py-3 text-right font-semibold text-purple-600">{materia.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tutores destacados */}
      <div>
        <h3 className="text-xl font-bold text-gray-800 mb-4">Tutores Destacados</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {datos.tutores_destacados.map((tutor) => (
            <div key={tutor.tutor_id} className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-5 rounded-lg border border-emerald-200">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-semibold text-gray-800">{tutor.nombre} {tutor.apellido}</p>
                  <p className="text-sm text-gray-600">{tutor.especialidad}</p>
                </div>
                <span className="text-2xl font-bold text-emerald-600">{tutor.calificacion.toFixed(1)}</span>
              </div>
              <p className="text-sm text-gray-700">
                <span className="font-semibold">{tutor.sesiones}</span> sesiones completadas
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
