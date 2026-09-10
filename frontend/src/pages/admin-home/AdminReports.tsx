import React, { useState, useEffect } from 'react';
import { adminApi } from '../../shared/api/admin.api';
import type { SesionReporte } from '../../shared/api/admin.api';

export const AdminReports: React.FC = () => {
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [sesiones, setSesiones] = useState<SesionReporte[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadSesiones = async (d?: string, h?: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await adminApi.getReporteSesiones(d, h);
      setSesiones(data);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Cargar por defecto sin filtro al montar
  useEffect(() => {
    loadSesiones();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (desde && hasta && desde > hasta) {
      setErrorMsg('La fecha de inicio no puede ser mayor a la fecha de fin.');
      return;
    }
    loadSesiones(desde, hasta);
  };

  const handleClear = () => {
    setDesde('');
    setHasta('');
    loadSesiones();
  };

  const handleDownload = async (formato: 'pdf' | 'xlsx') => {
    try {
      await adminApi.downloadReporte(formato, desde || undefined, hasta || undefined);
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white rounded-lg shadow-md border border-gray-100 mt-8 mb-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Reportes de Sesiones</h2>

      {/* Formulario de Filtros */}
      <form onSubmit={handleSearch} className="mb-6 flex flex-wrap items-end gap-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Desde</label>
          <input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className="border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha Hasta</label>
          <input
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className="border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium transition-colors text-sm"
          >
            Buscar
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 font-medium transition-colors text-sm"
          >
            Limpiar
          </button>
        </div>
      </form>

      {/* Acciones de Exportación */}
      <div className="flex justify-end gap-3 mb-4">
        <button
          onClick={() => handleDownload('pdf')}
          disabled={sesiones.length === 0}
          className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 font-medium transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          Descargar PDF
        </button>
        <button
          onClick={() => handleDownload('xlsx')}
          disabled={sesiones.length === 0}
          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 font-medium transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          Descargar Excel
        </button>
      </div>

      {errorMsg && <p className="text-red-500 mb-4">{errorMsg}</p>}

      {/* Tabla de Previsualización */}
      {loading ? (
        <p className="text-gray-500 py-4 text-center">Cargando reporte...</p>
      ) : sesiones.length === 0 ? (
        <p className="text-gray-500 py-4 text-center">No se encontraron sesiones en este rango de fechas.</p>
      ) : (
        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-gray-50 border-b text-gray-700">
                <th className="p-3 font-semibold text-sm">Fecha</th>
                <th className="p-3 font-semibold text-sm">Hora</th>
                <th className="p-3 font-semibold text-sm">Materia</th>
                <th className="p-3 font-semibold text-sm">Tutor</th>
                <th className="p-3 font-semibold text-sm">Estudiante</th>
                <th className="p-3 font-semibold text-sm">Estado</th>
              </tr>
            </thead>
            <tbody>
              {sesiones.map((s) => (
                <tr key={s.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="p-3 text-gray-900 text-sm">{s.fecha}</td>
                  <td className="p-3 text-gray-600 text-sm">{s.hora}</td>
                  <td className="p-3 text-gray-900 font-medium text-sm">{s.materia}</td>
                  <td className="p-3 text-gray-700 text-sm">{s.tutor}</td>
                  <td className="p-3 text-gray-700 text-sm">{s.estudiante}</td>
                  <td className="p-3 text-sm capitalize">
                    <span className={`px-2 py-1 text-xs rounded font-medium ${
                      s.estado === 'atendida' ? 'bg-green-100 text-green-800' :
                      s.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {s.estado.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
