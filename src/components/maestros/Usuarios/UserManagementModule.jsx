import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Plus,
  Search,
  Mail,
  Shield,
  Building2,
  UserCircle,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { userService } from '../../../services/userService';
import UserFormModal from './UserFormModal';
import toast from 'react-hot-toast';

const PAGE_SIZE_OPTIONS = [10, 20, 50];

const UserManagementModule = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRol, setSelectedRol] = useState('');

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, rolesRes] = await Promise.all([
        userService.getUsers(),
        userService.getRoles()
      ]);
      if (usersRes.success) setUsers(usersRes.data);
      if (rolesRes.success) setRoles(rolesRes.data);
    } catch (error) {
      toast.error('Error al cargar la información', { position: 'top-right' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Reiniciar a la página 1 cada vez que cambian los filtros o el tamaño de página
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedRol, pageSize]);

  const handleSaveUser = async (formData) => {
    try {
      await userService.createUser(formData);
      toast.success('Usuario registrado correctamente', { position: 'top-right' });
      await loadData();
    } catch (error) {
      toast.error('Error al guardar el usuario', { position: 'top-right' });
      throw error;
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedRol('');
    setCurrentPage(1);
  };

  // 1. Filtrado combinado (Texto + Rol)
  const filteredUsers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return users.filter((u) => {
      const matchesSearch =
        !term ||
        (u.nombre_completo || '').toLowerCase().includes(term) ||
        (u.correo || '').toLowerCase().includes(term) ||
        (u.codigo_sis || '').toLowerCase().includes(term);

      const matchesRol =
        !selectedRol || String(u.id_rol) === String(selectedRol);

      return matchesSearch && matchesRol;
    });
  }, [users, searchTerm, selectedRol]);

  // 2. Cálculos de paginación
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredUsers.length);

  const paginatedUsers = useMemo(() => {
    return filteredUsers.slice(startIndex, startIndex + pageSize);
  }, [filteredUsers, startIndex, pageSize]);

  // Números de página con puntos suspensivos cuando hay muchas páginas
  const pageNumbers = useMemo(() => {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
      .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
      .reduce((acc, p, idx, arr) => {
        if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
        acc.push(p);
        return acc;
      }, []);
  }, [totalPages, currentPage]);

  const hasActiveFilters = searchTerm.trim() !== '' || selectedRol !== '';

  return (
    <div className="space-y-6">
      {/* CABECERA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Users className="w-6 h-6 text-[#2ecc70]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Gestión de Usuarios</h2>
            <p className="text-sm text-gray-500 mt-1">Administra accesos y credenciales del sistema.</p>
          </div>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-[#334a5e] text-white px-5 py-2.5 rounded-lg font-bold hover:bg-opacity-90 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" /> Registrar Usuario
        </button>
      </div>

      {/* BARRA DE FILTROS Y BUSCADOR */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col lg:flex-row lg:items-center gap-3">
        {/* Buscador de texto */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, correo o código AS400..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#2ecc70] transition-shadow"
          />
        </div>

        {/* Filtro por Rol */}
        <div className="relative min-w-[220px]">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <select
            value={selectedRol}
            onChange={(e) => setSelectedRol(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#2ecc70] transition-shadow"
          >
            <option value="">Todos los roles</option>
            {roles.map((rol) => (
              <option key={rol.id_rol} value={rol.id_rol}>
                {rol.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Selector de cantidad por página */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 whitespace-nowrap">Mostrar:</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm font-bold text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#2ecc70]"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        {/* Botón limpiar filtros */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Limpiar
          </button>
        )}

        {/* Contador de registros */}
        <div className="text-sm text-gray-500 font-bold lg:ml-auto bg-gray-50 px-3 py-2 rounded-lg whitespace-nowrap text-center">
          {filteredUsers.length} registros
        </div>
      </div>

      {/* TABLA LISTADO */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-xs font-bold text-gray-600 uppercase">Usuario</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-600 uppercase">Rol / Nivel</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-600 uppercase">Código AS400</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-600 uppercase">Jefe Asignado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="text-center py-12 text-sm text-gray-500 font-bold">
                    Cargando usuarios...
                  </td>
                </tr>
              ) : paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-sm text-gray-500 font-semibold">
                    No se encontraron usuarios con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((u) => (
                  <tr key={u.id_usuario} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 shrink-0">
                          <span className="text-blue-700 font-bold text-sm">
                            {(u.nombre_completo || '?').charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{u.nombre_completo}</p>
                          <p className="text-xs text-gray-500 flex items-center gap-1 font-medium mt-0.5">
                            <Mail className="w-3.5 h-3.5" /> {u.correo}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-[#334a5e]/10 text-[#334a5e] w-fit">
                          <Shield className="w-3.5 h-3.5" /> {u.rol || 'Sin rol'}
                        </span>
                        <span className="text-xs text-gray-500 font-bold pl-1">
                          Nivel: <span className="text-gray-700">{u.nivel_label}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                        <Building2 className="w-4 h-4 text-gray-400" /> {u.codigo_sis || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {u.cod_jefe ? (
                        <div className="flex items-center gap-2 text-sm text-gray-700 font-bold">
                          <UserCircle className="w-4 h-4 text-gray-400" /> {u.cod_jefe}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400 font-semibold italic bg-gray-50 px-2 py-1 rounded">
                          Sin jefe asignado
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* FOOTER DE PAGINACIÓN */}
        {!loading && filteredUsers.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/70">
            <span className="text-xs text-gray-500 font-medium">
              Mostrando <span className="font-bold text-gray-700">{startIndex + 1}</span>–
              <span className="font-bold text-gray-700">{endIndex}</span> de{' '}
              <span className="font-bold text-gray-700">{filteredUsers.length}</span> usuarios
            </span>

            <div className="flex items-center gap-1 flex-wrap">
              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="px-2.5 py-1.5 text-xs font-bold border border-gray-200 bg-white rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                title="Primera página"
              >
                «
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-2.5 py-1.5 text-xs font-bold border border-gray-200 bg-white rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Anterior
              </button>

              {pageNumbers.map((p, idx) =>
                p === '...' ? (
                  <span key={`ellipsis-${idx}`} className="px-2 py-1 text-xs text-gray-400 font-bold">
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setCurrentPage(p)}
                    className={`px-3 py-1.5 text-xs font-bold border rounded-lg transition ${
                      currentPage === p
                        ? 'bg-[#334a5e] text-white border-[#334a5e] shadow-sm'
                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {p}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-2.5 py-1.5 text-xs font-bold border border-gray-200 bg-white rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition"
              >
                Siguiente <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="px-2.5 py-1.5 text-xs font-bold border border-gray-200 bg-white rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                title="Última página"
              >
                »
              </button>
            </div>
          </div>
        )}
      </div>

      <UserFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        roles={roles}
        onSave={handleSaveUser}
      />
    </div>
  );
};

export default UserManagementModule;