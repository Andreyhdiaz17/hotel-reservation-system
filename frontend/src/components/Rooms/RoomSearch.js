import React, { useState } from 'react';
import { Search, Calendar, Users } from 'lucide-react';
import Button from '../UI/Button';
import Input from '../UI/Input';

const RoomSearch = ({ onSearch, loading = false }) => {
  const [searchData, setSearchData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1
  });

  const handleChange = (e) => {
    setSearchData({
      ...searchData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchData.checkIn && searchData.checkOut) {
      onSearch(searchData);
    }
  };

  // Fecha mínima es hoy
  const today = new Date().toISOString().split('T')[0];
  
  // Fecha mínima para checkout es el día después del checkin
  const minCheckOut = searchData.checkIn 
    ? new Date(new Date(searchData.checkIn).getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    : today;

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg border">
      <div className="flex items-center space-x-2 mb-6">
        <Search className="text-blue-600" size={24} />
        <h2 className="text-xl font-semibold text-gray-900">Buscar Habitaciones</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Input
              label="Fecha de Entrada"
              type="date"
              name="checkIn"
              value={searchData.checkIn}
              onChange={handleChange}
              min={today}
              required
            />
          </div>

          <div>
            <Input
              label="Fecha de Salida"
              type="date"
              name="checkOut"
              value={searchData.checkOut}
              onChange={handleChange}
              min={minCheckOut}
              required
              disabled={!searchData.checkIn}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Número de Huéspedes
            </label>
            <select
              name="guests"
              value={searchData.guests}
              onChange={handleChange}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              {[1, 2, 3, 4, 5, 6].map(num => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'Huésped' : 'Huéspedes'}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <Button
              type="submit"
              fullWidth
              loading={loading}
              disabled={!searchData.checkIn || !searchData.checkOut || loading}
            >
              <Search size={18} className="mr-2" />
              Buscar Habitaciones
            </Button>
          </div>
        </div>
      </form>

      {/* Información adicional */}
      <div className="mt-4 p-3 bg-blue-50 rounded-md">
        <p className="text-sm text-blue-700">
          💡 <strong>Tip:</strong> Reserva con anticipación para obtener las mejores tarifas y disponibilidad.
        </p>
      </div>
    </div>
  );
};

export default RoomSearch;