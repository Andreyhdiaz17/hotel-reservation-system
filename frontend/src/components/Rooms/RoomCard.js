import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Wifi, Car, Coffee, Star } from 'lucide-react';
import Button from '../UI/Button';
import Card, { CardBody, CardFooter } from '../UI/Card';
import { formatCurrency } from '../../utils/formatters';

const RoomCard = ({ room, showBookButton = true }) => {
  const amenityIcons = {
    'WiFi': Wifi,
    'Estacionamiento': Car,
    'Desayuno': Coffee,
    'Minibar': Coffee
  };

  const renderAmenities = () => {
    if (!room.amenities) return null;
    
    const amenities = typeof room.amenities === 'string' 
      ? JSON.parse(room.amenities) 
      : room.amenities;

    return amenities.slice(0, 3).map((amenity, index) => {
      const Icon = amenityIcons[amenity] || Wifi;
      return (
        <div key={index} className="flex items-center space-x-1 text-gray-600 text-sm">
          <Icon size={14} />
          <span>{amenity}</span>
        </div>
      );
    });
  };

  return (
    <Card hover className="h-full flex flex-col">
      {/* Imagen de la habitación */}
      <div className="relative h-48 bg-gradient-to-br from-blue-100 to-blue-200">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-white font-bold text-lg">{room.room_number}</span>
            </div>
            <p className="text-blue-700 font-medium">{room.type_name}</p>
          </div>
        </div>
        
        {/* Badge de disponibilidad */}
        <div className="absolute top-3 right-3">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            room.status === 'available' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {room.status === 'available' ? 'Disponible' : 'Ocupada'}
          </span>
        </div>
      </div>

      <CardBody className="flex-grow">
        <div className="space-y-3">
          {/* Título y capacidad */}
          <div className="flex justify-between items-start">
            <h3 className="text-lg font-semibold text-gray-900">
              {room.type_name}
            </h3>
            <div className="flex items-center space-x-1 text-gray-600">
              <Users size={16} />
              <span className="text-sm">{room.max_occupancy}</span>
            </div>
          </div>

          {/* Descripción */}
          <p className="text-gray-600 text-sm line-clamp-2">
            {room.type_description || room.description}
          </p>

          {/* Amenidades */}
          <div className="flex flex-wrap gap-2">
            {renderAmenities()}
          </div>

          {/* Precio */}
          <div className="pt-2">
            <div className="flex items-baseline space-x-1">
              <span className="text-2xl font-bold text-blue-600">
                {formatCurrency(room.price_per_night)}
              </span>
              <span className="text-gray-500 text-sm">/ noche</span>
            </div>
          </div>
        </div>
      </CardBody>

      {showBookButton && room.status === 'available' && (
        <CardFooter>
          <div className="flex space-x-2 w-full">
            <Link 
              to={`/rooms/${room.id}`}
              className="flex-1"
            >
              <Button variant="outline" fullWidth size="sm">
                Ver Detalles
              </Button>
            </Link>
            <Link 
              to={`/book/${room.id}`}
              className="flex-1"
            >
              <Button fullWidth size="sm">
                Reservar
              </Button>
            </Link>
          </div>
        </CardFooter>
      )}
    </Card>
  );
};

export default RoomCard;