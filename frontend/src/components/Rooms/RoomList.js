import React, { useState, useEffect } from 'react';
import { roomsAPI } from '../../services/api';
import RoomCard from './RoomCard';
import RoomSearch from './RoomSearch';
import LoadingSpinner from '../UI/LoadingSpinner';
import { AlertCircle } from 'lucide-react';

const RoomList = () => {
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchActive, setSearchActive] = useState(false);

  useEffect(() => {
    loadAllRooms();
  }, []);

  const loadAllRooms = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await roomsAPI.getAll();
      setRooms(response.data);
      setFilteredRooms(response.data);
    } catch (err) {
      setError('Error al cargar las habitaciones');
      console.error('Error loading rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (searchData) => {
    try {
      setSearchLoading(true);
      setError('');
      
      const response = await roomsAPI.getAvailable(searchData.checkIn, searchData.checkOut);
      
      // Filtrar por número de huéspedes
      const availableRooms = response.data.filter(room => 
        room.max_occupancy >= parseInt(searchData.guests)
      );
      
      setFilteredRooms(availableRooms);
      setSearchActive(true);
    } catch (err) {
      setError('Error al buscar habitaciones disponibles');
      console.error('Error searching rooms:', err);
    } finally {
      setSearchLoading(false);
    }
  };

  const clearSearch = () => {
    setFilteredRooms(rooms);
    setSearchActive(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Título */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Nuestras Habitaciones
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Descubre el confort y la elegancia en cada una de nuestras habitaciones cuidadosamente diseñadas
        </p>
      </div>

      {/* Buscador */}
      <div className="mb-8">
        <RoomSearch onSearch={handleSearch} loading={searchLoading} />
      </div>

      {/* Resultados de búsqueda */}
      {searchActive && (
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-medium text-blue-900">
                Resultados de búsqueda
              </h3>
              <p className="text-blue-700">
                Se encontraron {filteredRooms.length} habitaciones disponibles
              </p>
            </div>
            <button
              onClick={clearSearch}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Mostrar todas
            </button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="text-red-500" size={20} />
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Lista de habitaciones */}
      {filteredRooms.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <AlertCircle size={48} className="mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchActive ? 'No se encontraron habitaciones' : 'No hay habitaciones disponibles'}
          </h3>
          <p className="text-gray-600">
            {searchActive 
              ? 'Intenta con fechas diferentes o menos huéspedes'
              : 'Por favor, inténtalo más tarde'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}
    </div>
  );
};

export default RoomList;