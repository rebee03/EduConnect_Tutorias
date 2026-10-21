import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye } from 'lucide-react';
import { adminApi } from '../../shared/api/admin.api';
import type { UsuarioAdmin } from '../../shared/api/admin.api';

interface AdminUsersSearchProps {
  onSelectUser?: (userId: number) => void;
}

export const AdminUsersSearch: React.FC<AdminUsersSearchProps> = ({ onSelectUser }) => {
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Filtros
  const [searchText, setSearchText] = useState('');
  const [rolFilter, setRolFilter] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('');
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    buscar();
  }, []);

  const buscar = async () => {
  try {
    setLoading(true);
    setErrorMsg('');
    const resultado = await adminApi.buscarUsuarios({
      nombre: searchText,
      rol: (rolFilter as 'estudiante' | 'tutor' | undefined) || undefined,
      estado: (estadoFilter as 'pendiente' | 'aprobado' | 'rechazado' | 'inactivo' | undefined) || undefined,
      limit,
      offset,
    });
    setUsuarios(resultado.usuarios);
    setTotal(resultado.total);
  } catch (err: any) {
    setErrorMsg(err.message);
  } finally {
    setLoading(false);
  }
};


  const handleSearch = () => {
    setOffset(0);
    buscar();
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
        Buscar Usuarios
      </h2>

      {/* Filtros */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <input
          type="text"
          placeholder="Nombre, email, carnet..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          onKeyDown={handleKeyDown}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <select
          value={rolFilter}
          onChange={(e) => setRolFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Todos los roles</option>
          <option value="estudiante">Estudiante</option>
          <option value="tutor">Tutor</option>
        </select>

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
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition disabled:opacity-50"
        >
          <Filter className="w-4 h-4 inline mr-2" />
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </div>

      {errorMsg && <div className="p-3 bg-red-100 text-red-700 rounded-md mb-4">{errorMsg}</div>}

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b border-gray-300">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Nombre</th>
              <th className="px-4 py-3 text-left font-semibold">Email</th>
              <th className="px-4 py-3 text-left font-semibold">Carnet</th>
              <th className="px-4 py-3 text-left font-semibold">Rol</th>
              <th className="px-4 py-3 text-left font-semibold">Estado</th>
              <th className="px-4 py-3 text-center font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 && !loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-4 text-center text-gray-500">
                  No hay usuarios que coincidan con los criterios
                </td>
              </tr>
            ) : (
              usuarios.map((usuario) => (
                <tr key={usuario.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium text-gray-800">
                    {usuario.nombre} {usuario.apellido}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{usuario.correo}</td>
                  <td className="px-4 py-3 text-gray-700">{usuario.carnet_id}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                      {usuario.rol}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        usuario.estado_aprobacion === 'aprobado'
                          ? 'bg-green-100 text-green-800'
                          : usuario.estado_aprobacion === 'pendiente'
                          ? 'bg-yellow-100 text-yellow-800'
                          : usuario.estado_aprobacion === 'rechazado'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {usuario.estado_aprobacion}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => onSelectUser?.(usuario.id)}
                      className="text-blue-600 hover:text-blue-800 transition"
                      title="Ver detalles"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {total > 0 && (
        <div className="flex items-center justify-between mt-6">
          <div className="text-sm text-gray-600">
            Mostrando {offset + 1} a {Math.min(offset + limit, total)} de {total} usuarios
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
