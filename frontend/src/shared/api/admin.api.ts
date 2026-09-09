export interface UsuarioAdmin {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  carnet_id?: string;
  rol: 'estudiante' | 'tutor';
  estado_aprobacion: 'pendiente' | 'aprobado' | 'rechazado' | 'inactivo';
  fecha_registro?: string;
}

export interface DashboardMetrics {
  total_estudiantes: number;
  total_tutores_aprobados: number;
  sesiones_activas_mes: number;
  total_inactivos_rechazados: number;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const getAuthHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
});

export const adminApi = {
  listarUsuariosPorEstado: async (estado: string): Promise<UsuarioAdmin[]> => {
    const res = await fetch(`${API_URL}/admin/usuarios?estado=${estado}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al listar usuarios');
    return data.usuarios;
  },

  aprobarUsuario: async (id: number) => {
    const res = await fetch(`${API_URL}/admin/usuarios/${id}/aprobar`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al aprobar usuario');
    return data;
  },

  rechazarUsuario: async (id: number, motivo: string) => {
    const res = await fetch(`${API_URL}/admin/usuarios/${id}/rechazar`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ motivo }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al rechazar usuario');
    return data;
  },

  darDeBajaUsuario: async (id: number, motivo?: string) => {
    const res = await fetch(`${API_URL}/admin/usuarios/${id}/baja`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ motivo }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al dar de baja usuario');
    return data;
  },

  getDashboardMetrics: async (): Promise<DashboardMetrics> => {
    const res = await fetch(`${API_URL}/admin/reportes/dashboard`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al cargar métricas del dashboard');
    return data;
  },
};