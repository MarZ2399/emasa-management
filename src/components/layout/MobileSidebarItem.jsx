// src/components/layout/MobileSidebarItem.jsx
import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

const MobileSidebarItem = ({ modulo, onClose }) => {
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
          className={`w-full flex items-center justify-between rounded-lg transition-all px-4 py-3
            ${isChildActive ? 'bg-white/10 text-white font-semibold' : 'hover:bg-green-800 text-white'}
          `}
        >
          <div className="flex items-center gap-3">
            <Icon className="w-5 h-5 flex-shrink-0" />
            <span className="font-medium text-sm">{modulo.nombre}</span>
          </div>
          {isExpanded ? <ChevronDown className="w-4 h-4 transition-transform" /> : <ChevronRight className="w-4 h-4 transition-transform" />}
        </button>

        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-40 opacity-100 mt-1' : 'max-h-0 opacity-0 hidden'}`}>
          <div className="flex flex-col gap-1 pl-11 pr-2 pb-1">
            {modulo.submodulos.map((sub) => {
              const SubIcon = LucideIcons[sub.icono] ?? LucideIcons.Circle;
              return (
                <NavLink
                  key={sub.id_modulo}
                  to={sub.ruta}
                  onClick={onClose}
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
      onClick={onClose}
      className={({ isActive }) => `
        w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all mb-1
        ${isActive ? 'bg-white text-green-700 shadow-lg font-semibold' : 'hover:bg-green-800 text-white'}
      `}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      <span className="font-medium text-sm">{modulo.nombre}</span>
    </NavLink>
  );
};

export default MobileSidebarItem;