import React, { useState, useEffect } from 'react';
import { Search, Download, Filter } from 'lucide-react';
import { adminApi } from '../../shared/api/admin.api';
import type { ReporteEstudiante } from '../../shared/api/admin.api';

export const AdminReportsStudents: React.FC = () => {
  const [estudiantes, setEstudiantes] = useState<ReporteEstudiante[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Filtros
  const [searchText, setSearchText] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('');
  const [limit, setLimit] = useState(25);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    cargarEstudiantes();
  }, []);

  const cargarEstudiantes = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const resultado = await adminApi.obtenerReporteEstudiantes({
        estado: estadoFilter || undefined,
        limit,
        offset,
      });
      setEstudiantes(resultado.estudiantes);
      setTotal(resultado.total);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setOffset(0);
    cargarEstudiantes();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
        <Search className="w-6 h-6 text-blue-600" />
        Reporte de Estudiantes
      </h2>

      {/* Filtros */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <input
          type="text"
          placeholder="Buscar por nombre, email, carnet..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onKeyDown={handleKeyDown}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={estadoFilter}
          onChange={(e) => setEstadoFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos los estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="aprobado">Aprobado</option>
          <option value="rechazado">Rechazado</option>
          <option value="inactivo">Inactivo</option>
        </select>

        <button
          onClick={handleSearch}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Filter className="w-4 h-4" />
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </div>

      {errorMsg && <div className="p-3 bg-red-100 text-red-700 rounded-md mb-4">{errorMsg}</div>}

      {/* Tabla */}
      <div className="overflow-x-auto mb-6">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b border-gray-300">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Nombre</th>
              <th className="px-4 py-3 text-left font-semibold">Email</th>
              <th className="px-4 py-3 text-left font-semibold">Carnet</th>
              <th className="px-4 py-3 text-left font-semibold">Estado</th>
              <th className="px-4 py-3 text-left font-semibold">Sesiones</th>
              <th className="px-4 py-3 text-left font-semibold">Promedio</th>
            </tr>
          </thead>
          <tbody>
            {estudiantes.length === 0 && !loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-4 text-center text-gray-500">
                  No hay estudiantes que coincidan con los criterios
                </td>
              </tr>
            ) : (
              estudiantes.map((est) => (
                <tr key={est.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium text-gray-800">{est.nombre} {est.apellido}</td>
                  <td className="px-4 py-3 text-gray-700">{est.correo}</td>
                  <td className="px-4 py-3 text-gray-700">{est.carnet_id}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        est.estado_aprobacion === 'aprobado'
                          ? 'bg-green-100 text-green-800'
                          : est.estado_aprobacion === 'pendiente'
                          ? 'bg-yellow-100 text-yellow-800'
                          : est.estado_aprobacion === 'rechazado'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {est.estado_aprobacion}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">{est.sesiones_completadas}</td>
                  <td className="px-4 py-3 text-center">{est.promedio_calificacion.toFixed(1)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {total > 0 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Mostrando {offset + 1} a {Math.min(offset + limit, total)} de {total} estudiantes
          </div>

          <div className="flex items-center gap-4">
            <select
              value={limit}
              onChange={(e) => {
                setLimit(parseInt(e.target.value));
                setOffset(0);
              }}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm"
            >
              <option value={10}>10 por página</option>
              <option value={25}>25 por página</option>
              <option value={50}>50 por página</option>
            </select>

            <div className="flex gap-2">
              <button
                disabled={offset === 0 || loading}
                onClick={() => setOffset(Math.max(0, offset - limit))}
                className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition disabled:opacity-50"
              >
                Anterior
              </button>
              <span className="px-3 py-2 text-sm font-semibold">
                Página {currentPage} de {totalPages || 1}
              </span>
              <button
                disabled={offset + limit >= total || loading}
                onClick={() => setOffset(offset + limit)}
                className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition disabled:opacity-50"
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
