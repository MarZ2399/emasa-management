import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, User, Shield, Briefcase, Save, ChevronRight, ChevronLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { userService } from '../../../services/userService';

const ALMACENES_DISPONIBLES = [
  { cod: 'EX1', codnum: '25', nombre: 'BSF' },
  { cod: 'SLU', codnum: '26', nombre: 'San Luis' }
];

const UserFormModal = ({ isOpen, onClose, roles = [], onSave, userToEdit = null }) => {
  const [activeTab, setActiveTab] = useState('personal');
  const [loading, setLoading] = useState(false);
  const [jefesDisponibles, setJefesDisponibles] = useState([]);
  
  const isEdit = !!userToEdit; 

  const [formData, setFormData] = useState({
    // Personal
    dni: '', nombres: '', apePaterno: '', apeMaterno: '', sexo: 'M', correo: '',
    // Roles
    idRol: '', nivelAcceso: '2', clave: '',
    // Empresa
    codigoSis: '', idJefe: '', codNumSis: '', codJvend: '', 
    almacenesSeleccionados: [], almacenPrincipal: ''
  });

  useEffect(() => {
    if (isOpen) {
      cargarJefes();
      if (userToEdit) {
        setFormData({ ...userToEdit, clave: '' }); 
      } else {
        setFormData({
          dni: '', nombres: '', apePaterno: '', apeMaterno: '', sexo: 'M', correo: '',
          idRol: '', nivelAcceso: '2', clave: '', codigoSis: '', idJefe: '', codNumSis: '', codJvend: '', 
          almacenesSeleccionados: [], almacenPrincipal: ''
        });
      }
      setActiveTab('personal');
    }
  }, [isOpen, userToEdit]);

  const cargarJefes = async () => {
    try {
      const res = await userService.getJefesVentas();
      if (res.success) setJefesDisponibles(res.data);
    } catch (error) {
      console.error('Error cargando jefes:', error);
    }
  };

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAlmacenToggle = (cod) => {
    setFormData(prev => {
      const actual = prev.almacenesSeleccionados;
      const nuevo = actual.includes(cod) 
        ? actual.filter(a => a !== cod)
        : [...actual, cod];
      
      // Si deseleccionamos el principal, lo limpiamos
      const nuevoPrincipal = prev.almacenPrincipal === cod ? '' : prev.almacenPrincipal;
      
      return { ...prev, almacenesSeleccionados: nuevo, almacenPrincipal: nuevoPrincipal };
    });
  };

  const handlePrincipalToggle = (cod) => {
    setFormData(prev => ({ ...prev, almacenPrincipal: cod }));
  };

  const validateTab = (tab) => {
    if (tab === 'personal') {
      if (!formData.dni || !formData.nombres || !formData.correo) {
        toast.error('DNI, Nombres y Correo son obligatorios');
        return false;
      }
    }
    if (tab === 'roles') {
      if (!formData.idRol) {
        toast.error('Debes seleccionar un rol de sistema');
        return false;
      }
      if (!isEdit && !formData.clave) {
        toast.error('Debes asignar una contraseña inicial');
        return false;
      }
    }
    return true;
  };

  const handleNext = (currentTab, nextTab) => {
    if (validateTab(currentTab)) {
      setActiveTab(nextTab);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateTab('personal') || !validateTab('roles')) return;
    if (!formData.codigoSis) {
      toast.error('El código AS400 es obligatorio');
      return;
    }

    const cod_almacenes = formData.almacenesSeleccionados.map(cod => {
      const info = ALMACENES_DISPONIBLES.find(a => a.cod === cod);
      return {
        cod: info.cod,
        codnum: info.codnum,
        nombre: info.nombre,
        principal: formData.almacenPrincipal === cod
      };
    });

    setLoading(true);
    try {
      await onSave({ ...formData, cod_almacenes });
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2ecc70] bg-white";
  const labelCls = "block text-sm font-semibold text-gray-700 mb-1.5";

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* HEADER MODAL */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{isEdit ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}</h2>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PESTAÑAS */}
        <div className="flex border-b border-gray-200 px-6 pt-4 bg-gray-50 overflow-x-auto">
          <button type="button" onClick={() => setActiveTab('personal')}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 font-semibold text-sm whitespace-nowrap ${activeTab === 'personal' ? 'border-[#2ecc70] text-[#2ecc70]' : 'border-transparent text-gray-500'}`}>
            <User className="w-4 h-4" /> 1. Datos Personales
          </button>
          <button type="button" onClick={() => validateTab('personal') && setActiveTab('roles')}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 font-semibold text-sm whitespace-nowrap ${activeTab === 'roles' ? 'border-[#2ecc70] text-[#2ecc70]' : 'border-transparent text-gray-500'}`}>
            <Shield className="w-4 h-4" /> 2. Rol y Permisos
          </button>
          <button type="button" onClick={() => validateTab('personal') && validateTab('roles') && setActiveTab('empresa')}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 font-semibold text-sm whitespace-nowrap ${activeTab === 'empresa' ? 'border-[#2ecc70] text-[#2ecc70]' : 'border-transparent text-gray-500'}`}>
            <Briefcase className="w-4 h-4" /> 3. Datos Empresa
          </button>
        </div>

        {/* CUERPO FORMULARIO */}
        <div className="p-6 overflow-y-auto bg-white flex-1">
          <form id="user-form" onSubmit={handleSubmit}>
            
            {/* TAB 1: PERSONAL */}
            {activeTab === 'personal' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className={labelCls}>DNI <span className="text-red-500">*</span></label>
                    <input type="text" name="dni" maxLength="8" value={formData.dni} onChange={handleChange} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Correo Electrónico <span className="text-red-500">*</span></label>
                    <input type="email" name="correo" value={formData.correo} onChange={handleChange} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Nombres <span className="text-red-500">*</span></label>
                  <input type="text" name="nombres" value={formData.nombres} onChange={handleChange} className={inputCls} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label className={labelCls}>Ape. Paterno</label>
                    <input type="text" name="apePaterno" value={formData.apePaterno} onChange={handleChange} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Ape. Materno</label>
                    <input type="text" name="apeMaterno" value={formData.apeMaterno} onChange={handleChange} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Sexo</label>
                    <select name="sexo" value={formData.sexo} onChange={handleChange} className={inputCls}>
                      <option value="M">Masculino</option>
                      <option value="F">Femenino</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ROLES */}
            {activeTab === 'roles' && (
              <div className="space-y-5">
                <div>
                  <label className={labelCls}>Rol del Sistema <span className="text-red-500">*</span></label>
                  <select name="idRol" value={formData.idRol} onChange={handleChange} className={inputCls}>
                    <option value="">-- Seleccione un Rol --</option>
                    {roles.map(r => <option key={r.id_rol} value={r.id_rol}>{r.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Nivel de Acceso (Filtro Datos)</label>
                  <select name="nivelAcceso" value={formData.nivelAcceso} onChange={handleChange} className={inputCls}>
                    <option value="0">0 - Gerente</option>
                    <option value="1">1 - Jefe de Ventas</option>
                    <option value="2">2 - Vendedor</option>
                    <option value="4">4 - Gestor Administrativo</option>
                  </select>
                </div>

                <div className="border-t border-gray-100 pt-4 mt-4">
                  <label className={labelCls}>Contraseña de Acceso {!isEdit && <span className="text-red-500">*</span>}</label>
                  <input 
                    type="password" 
                    name="clave" 
                    value={formData.clave} 
                    onChange={handleChange} 
                    className={inputCls} 
                    placeholder={isEdit ? "Deja en blanco para mantener la actual" : "Asigna una contraseña inicial..."} 
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {isEdit ? "Solo llena este campo si deseas cambiar (resetear) la contraseña del usuario." : "El usuario usará esta clave para su primer inicio de sesión."}
                  </p>
                </div>
              </div>
            )}

            {/* TAB 3: EMPRESA */}
            {activeTab === 'empresa' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className={labelCls}>Código AS400 <span className="text-red-500">*</span></label>
                    <input type="text" name="codigoSis" value={formData.codigoSis} onChange={handleChange} className={inputCls} placeholder="Ej: V123" />
                  </div>
                  <div>
                    <label className={labelCls}>Cod. Número SIS</label>
                    <input type="number" name="codNumSis" value={formData.codNumSis} onChange={handleChange} className={inputCls} placeholder="Ej: 123" />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className={labelCls}>Jefe Asignado</label>
                    <select name="idJefe" value={formData.idJefe} onChange={handleChange} className={inputCls}>
                      <option value="">-- Sin Jefe --</option>
                      {jefesDisponibles.map(j => (
                        <option key={j.id_usuario} value={j.id_usuario}>{j.nombre_completo} ({j.codigo_sis})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Cód. Vendedor Alterno</label>
                    <input type="text" name="codJvend" value={formData.codJvend} onChange={handleChange} className={inputCls} placeholder="Si aplica (Ej. V999)" />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Almacenes Permitidos</label>
                  <div className="border border-gray-200 rounded-lg p-3 space-y-2">
                    {ALMACENES_DISPONIBLES.map(alm => {
                      const isChecked = formData.almacenesSeleccionados.includes(alm.cod);
                      return (
                        <div key={alm.cod} className="flex items-center gap-3">
                          <input type="checkbox" checked={isChecked} onChange={() => handleAlmacenToggle(alm.cod)} className="w-4 h-4 text-green-600 rounded" />
                          <span className="text-sm font-medium text-gray-700">{alm.cod} - {alm.nombre}</span>
                          {isChecked && (
                            <label className="ml-auto flex items-center gap-1 text-xs text-blue-600 cursor-pointer">
                              <input type="radio" name="principal" checked={formData.almacenPrincipal === alm.cod} onChange={() => handlePrincipalToggle(alm.cod)} className="text-blue-600 focus:ring-blue-500" />
                              Principal
                            </label>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
          <div>
            {activeTab !== 'personal' && (
              <button type="button" onClick={() => setActiveTab(activeTab === 'empresa' ? 'roles' : 'personal')} className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-500 hover:text-gray-800 transition">
                <ChevronLeft className="w-4 h-4" /> Atrás
              </button>
            )}
          </div>
          <div>
            {activeTab === 'personal' && (
              <button type="button" onClick={() => handleNext('personal', 'roles')} className="flex items-center gap-2 px-5 py-2.5 bg-[#334a5e] text-white text-sm font-bold rounded-lg hover:bg-opacity-90 transition shadow-sm">
                Siguiente <ChevronRight className="w-4 h-4" />
              </button>
            )}
            {activeTab === 'roles' && (
              <button type="button" onClick={() => handleNext('roles', 'empresa')} className="flex items-center gap-2 px-5 py-2.5 bg-[#334a5e] text-white text-sm font-bold rounded-lg hover:bg-opacity-90 transition shadow-sm">
                Siguiente <ChevronRight className="w-4 h-4" />
              </button>
            )}
            {activeTab === 'empresa' && (
              <button type="submit" form="user-form" disabled={loading} className="flex items-center gap-2 px-6 py-2.5 bg-[#2ecc70] hover:bg-[#27ae60] text-white text-sm font-bold rounded-lg transition shadow-sm disabled:opacity-50">
                {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Save className="w-4 h-4" />} 
                {isEdit ? 'Actualizar' : 'Guardar'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default UserFormModal;