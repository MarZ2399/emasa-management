import React, { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import logoImage from "../../assets/logo-emasa1.png";
import { APP_VERSION } from '../../config/version';
import SidebarItem from './SidebarItem'; 

const Sidebar = ({ isOpen, onToggle }) => {
  const { user } = useAuth();
  const modulosRaw = user?.modulos ?? [];

  // Agrupación automática usando el 'id_padre' que viene de la base de datos
  const modulosAgrupados = useMemo(() => {
    const tree = [];
    const map = {};

    // 1. Preparamos el mapa de todos los módulos
    modulosRaw.forEach((mod) => {
      map[mod.id_modulo] = { ...mod, submodulos: [] };
    });

    // 2. Construimos la jerarquía
    modulosRaw.forEach((mod) => {
      if (mod.id_padre) {
        // Si tiene padre y el padre está en los permisos, lo metemos como submódulo
        if (map[mod.id_padre]) {
          map[mod.id_padre].submodulos.push(map[mod.id_modulo]);
        } else {
          // Si por alguna razón no se le dio permiso al padre, lo mostramos en la raíz
          tree.push(map[mod.id_modulo]);
        }
      } else {
        // Si no tiene padre (es NULL), es un módulo principal
        tree.push(map[mod.id_modulo]);
      }
    });

    return tree;
  }, [modulosRaw]);

  return (
    <aside className={`hidden lg:flex flex-col bg-gradient-to-b from-[#2ecc70] to-[#334a5e] text-white transition-all duration-300 ${isOpen ? 'w-64' : 'w-20'}`}>

      {/* Logo y Toggle */}
      <div className={`p-4 flex items-center ${isOpen ? 'justify-between' : 'justify-center'}`}>
        {isOpen && (
          <div className="flex items-center justify-center gap-3 flex-1">
            <img src={logoImage} alt="EMASA Logo" className="h-10 w-auto object-contain" />
          </div>
        )}
        <button
          onClick={onToggle}
          className="p-2 hover:bg-green-800 rounded-lg transition"
          title={isOpen ? 'Ocultar menú' : 'Mostrar menú'}
        >
          <ChevronLeft className={`w-5 h-5 transition-transform ${!isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Label "MENU" */}
      {isOpen && (
        <div className="px-6 py-3">
          <p className="text-xs font-semibold text-white/60 uppercase tracking-wider">Menú</p>
        </div>
      )}

      {/* Menú dinámico renderizando el árbol */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {modulosAgrupados.map((modulo) => (
          <SidebarItem key={modulo.id_modulo} modulo={modulo} isOpen={isOpen} />
        ))}
      </nav>

      {/* Footer versión */}
      <div className={`border-t border-white/10 ${isOpen ? 'px-4 py-3' : 'px-2 py-3'}`}>
        <div className="flex justify-center items-center">
          <span className="text-[11px] text-white/50 tracking-[0.15em]">
            {APP_VERSION}
          </span>
        </div>
      </div>

    </aside>
  );
};

export default Sidebar;