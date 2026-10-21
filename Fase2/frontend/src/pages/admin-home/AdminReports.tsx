import React, { useState, useEffect } from 'react';
import { Calendar, Search, Eraser, FileText, Sheet } from 'lucide-react';
import { adminApi } from '../../shared/api/admin.api';
import type { SesionReporte } from '../../shared/api/admin.api';
import { AdminReportsStudents } from './AdminReportsStudents';
import { AdminReportsTutors } from './AdminReportsTutors';
import { AdminReportsEfficiency } from './AdminReportsEfficiency';
import { AdminReportsRegistration } from './AdminReportsRegistration';

type ReportTab = 'sesiones' | 'estudiantes' | 'tutores' | 'eficiencia' | 'registros';

export const AdminReports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ReportTab>('sesiones');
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
    <div className="max-w-7xl mx-auto">
      <div className="flex gap-2 border-b border-gray-300 mb-6 flex-wrap">
        <button
          onClick={() => setActiveTab('sesiones')}
          className={`px-4 py-2 font-semibold transition-colors text-sm ${
            activeTab === 'sesiones'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Sesiones
        </button>
        <button
          onClick={() => setActiveTab('estudiantes')}
          className={`px-4 py-2 font-semibold transition-colors text-sm ${
            activeTab === 'estudiantes'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Estudiantes
        </button>
        <button
          onClick={() => setActiveTab('tutores')}
          className={`px-4 py-2 font-semibold transition-colors text-sm ${
            activeTab === 'tutores'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Tutores
        </button>
        <button
          onClick={() => setActiveTab('eficiencia')}
          className={`px-4 py-2 font-semibold transition-colors text-sm ${
            activeTab === 'eficiencia'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Eficiencia
        </button>
        <button
          onClick={() => setActiveTab('registros')}
          className={`px-4 py-2 font-semibold transition-colors text-sm ${
            activeTab === 'registros'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Registros
        </button>
      </div>

      {activeTab === 'sesiones' && (
        <div className="p-6 max-w-6xl mx-auto bg-white rounded-lg shadow-md border border-gray-100 mt-8 mb-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Reportes de Sesiones</h2>

          <form onSubmit={handleSearch} className="mb-6 flex flex-wrap items-end gap-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1">
                <Calendar className="w-4 h-4" />
                Fecha Desde
              </label>
              <input
                type="date"
                max={hasta || undefined}
                value={desde}
                onChange={(e) => setDesde(e.target.value)}
                className="border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1">
                <Calendar className="w-4 h-4" />
                Fecha Hasta
              </label>
              <input
                type="date"
                min={desde || undefined}
                value={hasta}
                onChange={(e) => setHasta(e.target.value)}
                className="border border-gray-300 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!!(desde && hasta && desde > hasta)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors text-sm flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                Buscar
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 font-medium transition-colors text-sm flex items-center gap-2"
              >
                <Eraser className="w-4 h-4" />
                Limpiar
              </button>
            </div>
          </form>

          <div className="flex justify-end gap-3 mb-4">
            <button
              onClick={() => handleDownload('pdf')}
              disabled={sesiones.length === 0}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 font-medium transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Descargar PDF
            </button>
            <button
              onClick={() => handleDownload('xlsx')}
              disabled={sesiones.length === 0}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 font-medium transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Sheet className="w-4 h-4" />
              Descargar Excel
            </button>
          </div>

          {errorMsg && <p className="text-red-500 mb-4">{errorMsg}</p>}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
              <p>Cargando reporte...</p>
            </div>
          ) : sesiones.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              <Calendar className="w-12 h-12 text-gray-400 mb-3" />
              <p className="text-lg font-medium text-gray-600">No hay sesiones</p>
              <p className="text-sm mt-1">Intenta ajustando el rango de fechas para encontrar resultados.</p>
            </div>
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
      )}

      {activeTab === 'estudiantes' && <AdminReportsStudents />}
      {activeTab === 'tutores' && <AdminReportsTutors />}
      {activeTab === 'eficiencia' && <AdminReportsEfficiency />}
      {activeTab === 'registros' && <AdminReportsRegistration />}
    </div>
  );
};
