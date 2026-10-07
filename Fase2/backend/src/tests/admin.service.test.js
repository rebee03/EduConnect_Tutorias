const {
  obtenerUsuarioDetalle,
  actualizarPerfil,
  buscarUsuarios,
} = require('../services/admin.service');
const db = require('../config/db');

// Mock de la base de datos
jest.mock('../config/db');

describe('admin.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // =====================================================================
  // Test 1: Búsqueda por nombre
  // =====================================================================
  describe('buscarUsuarios - búsqueda por nombre', () => {
    test('debe retornar solo usuarios con el nombre que coincide', async () => {
      const mockUsuarios = [
        {
          id: 1,
          nombre: 'Juan',
          apellido: 'Pérez',
          correo: 'juan@example.com',
          carnet_id: '202201234',
          rol: 'estudiante',
          estado_aprobacion: 'aprobado',
          telefono: null,
          direccion: null,
          fecha_nacimiento: null,
          genero: null,
          foto_url: null,
          documento_pdf_url: null,
          fecha_registro: '2024-01-01',
        },
      ];

      db.query.mockResolvedValueOnce({ rows: [{ total: '1' }] });
      db.query.mockResolvedValueOnce({ rows: mockUsuarios });

      const resultado = await buscarUsuarios({ nombre: 'Juan' });

      expect(resultado.ok).toBe(true);
      expect(resultado.usuarios).toHaveLength(1);
      expect(resultado.usuarios[0].nombre).toBe('Juan');
      expect(db.query).toHaveBeenCalledTimes(2);
    });
  });

  // =====================================================================
  // Test 2: Validación de email (no editable)
  // =====================================================================
  describe('actualizarPerfil - email no editable', () => {
    test('debe ignorar cambios en email y no permitir edición', async () => {
      const usuarioExistente = {
        id: 1,
        nombre: 'Juan',
        apellido: 'Pérez',
        correo: 'juan@example.com',
        rol: 'estudiante',
        estado_aprobacion: 'aprobado',
        telefono: null,
        direccion: null,
        fecha_nacimiento: null,
        genero: null,
        foto_url: null,
        documento_pdf_url: null,
        fecha_registro: '2024-01-01',
      };

      db.query
        .mockResolvedValueOnce({ rows: [usuarioExistente] })
        .mockResolvedValueOnce({ rows: [usuarioExistente] });

      const resultado = await actualizarPerfil(1, {
        nombre: 'Carlos',
        correo: 'newemail@example.com', // Intenta cambiar email
      });

      expect(resultado.ok).toBe(true);
      // Verificar que el UPDATE SET solo contiene nombre, no correo
      const updateCall = db.query.mock.calls[1][0];
      expect(updateCall).toContain('UPDATE usuarios SET nombre');
      expect(updateCall).not.toContain('correo = $');
    });
  });

  // =====================================================================
  // Test 3: Paginación
  // =====================================================================
  describe('buscarUsuarios - paginación', () => {
    test('debe retornar solo registros en el rango de offset/limit', async () => {
      const mockUsuarios = [
        { id: 11, nombre: 'User11', apellido: 'A', correo: 'u11@ex.com', carnet_id: '2024000011', rol: 'estudiante', estado_aprobacion: 'aprobado', telefono: null, direccion: null, fecha_nacimiento: null, genero: null, foto_url: null, documento_pdf_url: null, fecha_registro: '2024-01-11' },
        { id: 12, nombre: 'User12', apellido: 'A', correo: 'u12@ex.com', carnet_id: '2024000012', rol: 'estudiante', estado_aprobacion: 'aprobado', telefono: null, direccion: null, fecha_nacimiento: null, genero: null, foto_url: null, documento_pdf_url: null, fecha_registro: '2024-01-12' },
        { id: 13, nombre: 'User13', apellido: 'A', correo: 'u13@ex.com', carnet_id: '2024000013', rol: 'estudiante', estado_aprobacion: 'aprobado', telefono: null, direccion: null, fecha_nacimiento: null, genero: null, foto_url: null, documento_pdf_url: null, fecha_registro: '2024-01-13' },
        { id: 14, nombre: 'User14', apellido: 'A', correo: 'u14@ex.com', carnet_id: '2024000014', rol: 'estudiante', estado_aprobacion: 'aprobado', telefono: null, direccion: null, fecha_nacimiento: null, genero: null, foto_url: null, documento_pdf_url: null, fecha_registro: '2024-01-14' },
        { id: 15, nombre: 'User15', apellido: 'A', correo: 'u15@ex.com', carnet_id: '2024000015', rol: 'estudiante', estado_aprobacion: 'aprobado', telefono: null, direccion: null, fecha_nacimiento: null, genero: null, foto_url: null, documento_pdf_url: null, fecha_registro: '2024-01-15' },
      ];

      db.query.mockResolvedValueOnce({ rows: [{ total: '50' }] });
      db.query.mockResolvedValueOnce({ rows: mockUsuarios });

      const resultado = await buscarUsuarios({ limit: 5, offset: 10 });

      expect(resultado.ok).toBe(true);
      expect(resultado.total).toBe(50);
      expect(resultado.limit).toBe(5);
      expect(resultado.offset).toBe(10);
      expect(resultado.usuarios).toHaveLength(5);
    });
  });

  // =====================================================================
  // Test 4: Filtro por estado
  // =====================================================================
  describe('buscarUsuarios - filtro por estado', () => {
    test('debe retornar solo usuarios con estado aprobado', async () => {
      const mockUsuarios = [
        {
          id: 1,
          nombre: 'Juan',
          apellido: 'Pérez',
          correo: 'juan@example.com',
          carnet_id: '202201234',
          rol: 'estudiante',
          estado_aprobacion: 'aprobado',
          telefono: null,
          direccion: null,
          fecha_nacimiento: null,
          genero: null,
          foto_url: null,
          documento_pdf_url: null,
          fecha_registro: '2024-01-01',
        },
      ];

      db.query.mockResolvedValueOnce({ rows: [{ total: '1' }] });
      db.query.mockResolvedValueOnce({ rows: mockUsuarios });

      const resultado = await buscarUsuarios({ estado: 'aprobado' });

      expect(resultado.ok).toBe(true);
      expect(resultado.usuarios).toHaveLength(1);
      expect(resultado.usuarios[0].estado_aprobacion).toBe('aprobado');

      // Verificar que la query incluya la cláusula de estado
      const countCall = db.query.mock.calls[0][0];
      expect(countCall).toContain('estado_aprobacion');
    });
  });

  // =====================================================================
  // Test 5: Protección admin-admin
  // =====================================================================
  describe('actualizarPerfil - protección admin', () => {
    test('debe retornar error si se intenta editar a un administrador', async () => {
      const usuarioAdmin = {
        id: 99,
        nombre: 'Admin',
        apellido: 'User',
        correo: 'admin@example.com',
        rol: 'administrador',
        estado_aprobacion: 'aprobado',
        telefono: null,
        direccion: null,
        fecha_nacimiento: null,
        genero: null,
        foto_url: null,
        documento_pdf_url: null,
        fecha_registro: '2024-01-01',
      };

      db.query.mockResolvedValueOnce({ rows: [usuarioAdmin] });

      const resultado = await actualizarPerfil(99, { nombre: 'Hacker' });

      expect(resultado.ok).toBe(false);
      expect(resultado.error).toContain('administrador');
    });
  });
});
