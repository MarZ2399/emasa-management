// src/services/userService.js
import api from './api';

export const userService = {
  /**
   * Obtiene la lista completa de usuarios agrupados con su información
   * @returns {Promise<Object>} { success: true, data: [...] }
   */
  getUsers: async () => {
    try {
      const response = await api.get('/users');
      return response.data;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },

  /**
   * Obtiene la lista de roles activos
   * @returns {Promise<Object>} { success: true, data: [...] }
   */
  getRoles: async () => {
    try {
      const response = await api.get('/users/roles');
      return response.data;
    } catch (error) {
      console.error('Error fetching roles:', error);
      throw error;
    }
  },

  /**
   * Crea un nuevo usuario en la base de datos
   * (Esta función será utilizada en el Modal de Creación)
   * @param {Object} userData Datos del formulario
   * @returns {Promise<Object>}
   */
  getJefesVentas: async () => {
    try {
      const response = await api.get('/users/jefes');
      return response.data;
    } catch (error) {
      console.error('Error fetching jefes:', error);
      throw error;
    }
  },

  createUser: async (userData) => {
    try {
      const response = await api.post('/users', userData);
      return response.data;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  
};