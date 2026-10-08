import React, { useState, useEffect } from 'react';
import { BarChart3, Calendar } from 'lucide-react';
import { adminApi } from '../../shared/api/admin.api';
import type { AnalisisRegistros } from '../../shared/api/admin.api';

export const AdminReportsRegistration: React.FC = () => {
  const [datos, setDatos] = useState<AnalisisRegistros | null>(null);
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
      const resultado = await adminApi.obtenerAnalisisRegistros({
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
          <BarChart3 className="w-6 h-6 text-indigo-600" />
          Análisis de Registros y Rechazos
        </h2>

        {/* Filtros de fecha */}
        <div className="flex gap-4 mb-8">
          <input
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={handleSearch}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition disabled:opacity-50 flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            Filtrar
          </button>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200">
          <p className="text-blue-900/60 text-sm font-medium mb-2">Total Registros</p>
          <h3 className="text-3xl font-bold text-blue-900">{datos.resumen.total_registros}</h3>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border border-green-200">
          <p className="text-green-900/60 text-sm font-medium mb-2">Aprobados</p>
          <h3 className="text-3xl font-bold text-green-900">{datos.resumen.total_aprobados}</h3>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg border border-red-200">
          <p className="text-red-900/60 text-sm font-medium mb-2">Rechazados</p>
          <h3 className="text-3xl font-bold text-red-900">{datos.resumen.total_rechazados}</h3>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg border border-orange-200">
          <p className="text-orange-900/60 text-sm font-medium mb-2">Tasa Rechazo</p>
          <h3 className="text-3xl font-bold text-orange-900">{datos.resumen.tasa_rechazo.toFixed(1)}%</h3>
        </div>
      </div>

      {/* Embudo de conversión */}
      <div>
        <h3 className="text-xl font-bold text-gray-800 mb-4">Embudo de Registros</h3>
        <div className="space-y-4">
          {[
            { label: 'Registrados', valor: datos.embudo_registros.registrados, color: 'blue' },
            { label: 'Pendientes', valor: datos.embudo_registros.pendientes, color: 'yellow' },
            { label: 'Aprobados', valor: datos.embudo_registros.aprobados, color: 'green' },
            { label: 'Rechazados', valor: datos.embudo_registros.rechazados, color: 'red' },
          ].map((paso) => (
            <div key={paso.label}>
              <div className="flex justify-between mb-2">
                <p className="font-semibold text-gray-800">{paso.label}</p>
                <p className="font-semibold text-gray-700">{paso.valor}</p>
              </div>
              <div className="h-8 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-${paso.color}-500 flex items-center justify-end pr-3`}
                  style={{
                    width: `${(paso.valor / datos.embudo_registros.registrados) * 100}%`,
                  }}
                >
                  {paso.valor > 0 && (
                    <span className="text-white text-sm font-semibold">
                      {((paso.valor / datos.embudo_registros.registrados) * 100).toFixed(0)}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-lg font-semibold text-gray-800">
          Tasa de Conversión: <span className="text-indigo-600">{datos.embudo_registros.conversion_rate.toFixed(1)}%</span>
        </p>
      </div>

      {/* Registros por día */}
      <div>
        <h3 className="text-xl font-bold text-gray-800 mb-4">Registros por Día</h3>
        <div className="bg-gray-50 rounded-lg p-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-300">
              <tr>
                <th className="text-left font-semibold text-gray-700 pb-3">Fecha</th>
                <th className="text-right font-semibold text-gray-700 pb-3">Total</th>
                <th className="text-right font-semibold text-gray-700 pb-3">Aprobados</th>
                <th className="text-right font-semibold text-gray-700 pb-3">Rechazados</th>
              </tr>
            </thead>
            <tbody>
              {datos.registros_por_dia.slice(-7).map((dia, idx) => (
                <tr key={idx} className="border-b border-gray-200 hover:bg-gray-100 transition">
                  <td className="py-3 text-gray-800">{dia.fecha}</td>
                  <td className="py-3 text-right font-semibold text-gray-800">{dia.registros}</td>
                  <td className="py-3 text-right text-green-600 font-semibold">{dia.aprobados}</td>
                  <td className="py-3 text-right text-red-600 font-semibold">{dia.rechazados}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
