// src/components/layout/SidebarItem.jsx
import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

const SidebarItem = ({ modulo, isOpen }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const location = useLocation();
  
  const Icon = LucideIcons[modulo.icono] ?? LucideIcons.Circle;
  
  const hasSubmodulos = modulo.submodulos && modulo.submodulos.length > 0;

  if (hasSubmodulos) {
    const isChildActive = modulo.submodulos.some(sub => location.pathname.includes(sub.ruta));

    return (
      <div className="mb-1">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`w-full flex items-center justify-between rounded-lg transition-all
            ${isOpen ? 'px-4 py-3' : 'px-3 py-3 justify-center'}
            ${isChildActive ? 'bg-white/10 text-white' : 'hover:bg-green-800 text-white'}
          `}
          title={!isOpen ? modulo.nombre : ''}
        >
          <div className="flex items-center gap-3">
            <Icon className={`flex-shrink-0 ${isOpen ? 'w-5 h-5' : 'w-6 h-6'}`} />
            {isOpen && <span className="font-medium text-sm">{modulo.nombre}</span>}
          </div>
          {isOpen && (
            isExpanded ? <ChevronDown className="w-4 h-4 transition-transform" /> : <ChevronRight className="w-4 h-4 transition-transform" />
          )}
        </button>

        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded && isOpen ? 'max-h-40 opacity-100 mt-1' : 'max-h-0 opacity-0 hidden'}`}>
          <div className="flex flex-col gap-1 pl-11 pr-2 pb-1">
            {modulo.submodulos.map((sub) => {
              const SubIcon = LucideIcons[sub.icono] ?? LucideIcons.Circle;
              return (
                <NavLink
                  key={sub.id_modulo}
                  to={sub.ruta}
                  className={({ isActive }) => `
                    w-full flex items-center gap-3 rounded-lg transition-all px-3 py-2 text-sm
                    ${isActive ? 'bg-white text-green-700 shadow-sm font-semibold' : 'text-white/80 hover:bg-white/20 hover:text-white'}
                  `}
                >
                  <SubIcon className="w-4 h-4 flex-shrink-0" />
                  <span>{sub.nombre}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <NavLink
      to={modulo.ruta}
      className={({ isActive }) => `
        w-full flex items-center gap-3 rounded-lg transition-all mb-1
        ${isOpen ? 'px-4 py-3' : 'px-3 py-3 justify-center'}
        ${isActive ? 'bg-white text-green-700 shadow-lg' : 'hover:bg-green-800 text-white'}
      `}
      title={!isOpen ? modulo.nombre : ''}
    >
      <Icon className={`flex-shrink-0 ${isOpen ? 'w-5 h-5' : 'w-6 h-6'}`} />
      {isOpen && <span className="font-medium text-sm">{modulo.nombre}</span>}
    </NavLink>
  );
};

export default SidebarItem;