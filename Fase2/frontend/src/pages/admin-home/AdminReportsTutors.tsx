import React, { useState, useEffect } from 'react';
import { Users, Filter } from 'lucide-react';
import { adminApi } from '../../shared/api/admin.api';
import type { ReporteTutor } from '../../shared/api/admin.api';

export const AdminReportsTutors: React.FC = () => {
  const [tutores, setTutores] = useState<ReporteTutor[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Filtros
  const [especialidadFilter, setEspecialidadFilter] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('');
  const [limit, setLimit] = useState(25);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    cargarTutores();
  }, []);

  const cargarTutores = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const resultado = await adminApi.obtenerReporteTutores({
        estado: estadoFilter || undefined,
        especialidad: especialidadFilter || undefined,
        limit,
        offset,
      });
      setTutores(resultado.tutores);
      setTotal(resultado.total);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setOffset(0);
    cargarTutores();
  };

  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
        <Users className="w-6 h-6 text-green-600" />
        Reporte de Tutores
      </h2>

      {/* Filtros */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <input
          type="text"
          placeholder="Especialidad..."
          value={especialidadFilter}
          onChange={(e) => setEspecialidadFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
        />

        <select
          value={estadoFilter}
          onChange={(e) => setEstadoFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="">Todos los estados</option>
          <option value="aprobado">Aprobado</option>
          <option value="pendiente">Pendiente</option>
          <option value="inactivo">Inactivo</option>
        </select>

        <button
          onClick={handleSearch}
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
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
              <th className="px-4 py-3 text-left font-semibold">Especialidad</th>
              <th className="px-4 py-3 text-left font-semibold">Sesiones</th>
              <th className="px-4 py-3 text-left font-semibold">Calificación</th>
            </tr>
          </thead>
          <tbody>
            {tutores.length === 0 && !loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-4 text-center text-gray-500">
                  No hay tutores que coincidan con los criterios
                </td>
              </tr>
            ) : (
              tutores.map((tutor) => (
                <tr key={tutor.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium text-gray-800">{tutor.nombre} {tutor.apellido}</td>
                  <td className="px-4 py-3 text-gray-700">{tutor.correo}</td>
                  <td className="px-4 py-3 text-gray-700">{tutor.especialidad}</td>
                  <td className="px-4 py-3 text-center">{tutor.sesiones_completadas}</td>
                  <td className="px-4 py-3 text-center font-semibold text-green-600">{tutor.calificacion_promedio.toFixed(1)}</td>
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
            Mostrando {offset + 1} a {Math.min(offset + limit, total)} de {total} tutores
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
