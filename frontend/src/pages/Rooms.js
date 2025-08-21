import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { roomsAPI } from '../services/api'; // 👈 Importamos roomsAPI
import RoomList from '../components/Rooms/RoomList';
import RoomSearch from '../components/Rooms/RoomSearch';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import Button from '../components/UI/Button';
import Card from '../components/UI/Card';

const Rooms = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchActive, setSearchActive] = useState(false);

  // Filtros y ordenamiento
  const [filters, setFilters] = useState({
    priceRange: [0, 1000],
    roomType: '',
    capacity: '',
    amenities: [],
    available: true
  });
  
  const [sortBy, setSortBy] = useState('price-asc');

  useEffect(() => {
    initializeFromURL();
  }, []);

  useEffect(() => {
    if (rooms.length > 0) {
      applyFiltersAndSort();
    }
  }, [rooms, filters, sortBy]);

  const initializeFromURL = async () => {
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const guests = searchParams.get('guests');
    const roomType = searchParams.get('type');

    // Si hay parámetros de búsqueda en la URL, realizar búsqueda
    if (checkIn && checkOut) {
      await handleSearch({
        checkIn,
        checkOut,
        guests: guests ? parseInt(guests) : 1,
        roomType: roomType || ''
      });
    } else {
      // Cargar todas las habitaciones
      await loadAllRooms();
    }
  };

  const loadAllRooms = async () => {
    try {
      setLoading(true);
      setSearchActive(false);
      const { data } = await roomsAPI.getAll(); // 👈 Usamos la API correcta
      setRooms(data);
      setError('');
    } catch (err) {
      console.error('Error loading rooms:', err);
      setError('Error al cargar las habitaciones');
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (params) => {
    try {
      setLoading(true);
      setSearchActive(true);
      
      // Actualizar URL con parámetros de búsqueda
      const urlParams = new URLSearchParams();
      if (params.checkIn) urlParams.append('checkIn', params.checkIn);
      if (params.checkOut) urlParams.append('checkOut', params.checkOut);
      if (params.guests) urlParams.append('guests', params.guests.toString());
      if (params.roomType) urlParams.append('type', params.roomType);
      
      setSearchParams(urlParams);

      // Buscar habitaciones disponibles
      const { data } = await roomsAPI.getAvailable(params.checkIn, params.checkOut); // 👈 Llamada real
      setRooms(data);
      setError('');
    } catch (err) {
      console.error('Error searching rooms:', err);
      setError('Error al buscar habitaciones');
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...rooms];

    // Aplicar filtros
    if (filters.priceRange) {
      filtered = filtered.filter(room => 
        room.price >= filters.priceRange[0] && room.price <= filters.priceRange[1]
      );
    }

    if (filters.roomType) {
      filtered = filtered.filter(room => 
        room.type.toLowerCase().includes(filters.roomType.toLowerCase())
      );
    }

    if (filters.capacity) {
      filtered = filtered.filter(room => 
        room.capacity >= parseInt(filters.capacity)
      );
    }

    if (filters.amenities && filters.amenities.length > 0) {
      filtered = filtered.filter(room => 
        filters.amenities.every(amenity => 
          room.amenities?.some(roomAmenity => 
            roomAmenity.toLowerCase().includes(amenity.toLowerCase())
          )
        )
      );
    }

    if (filters.available) {
      filtered = filtered.filter(room => room.available);
    }

    // Aplicar ordenamiento
    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'capacity-desc':
        filtered.sort((a, b) => b.capacity - a.capacity);
        break;
      case 'rating-desc':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        break;
    }

    setFilteredRooms(filtered);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const clearSearch = () => {
    setSearchParams({});
    loadAllRooms();
  };

  const resetFilters = () => {
    setFilters({
      priceRange: [0, 1000],
      roomType: '',
      capacity: '',
      amenities: [],
      available: true
    });
    setSortBy('price-asc');
  };

  const availableAmenities = [
    'WiFi gratuito',
    'Aire acondicionado',
    'TV por cable',
    'Minibar',
    'Caja fuerte',
    'Balcón',
    'Vista al mar',
    'Bañera',
    'Room service',
    'Escritorio'
  ];

  if (loading) {
    return (
      <div className="rooms-page-loading">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="rooms-page">
      {/* Header con buscador */}
      <div className="rooms-header">
        <div className="container">
          <div className="header-content">
            <h1>Nuestras Habitaciones</h1>
            <p>Encuentra la habitación perfecta para tu estadía</p>
          </div>

          <div className="search-section">
            <RoomSearch 
              onSearch={handleSearch}
              showAdvanced={true}
              initialValues={{
                checkIn: searchParams.get('checkIn') || '',
                checkOut: searchParams.get('checkOut') || '',
                guests: searchParams.get('guests') || '1',
                roomType: searchParams.get('type') || ''
              }}
            />

            {searchActive && (
              <div className="search-status">
                <span className="search-indicator">
                  Mostrando resultados de búsqueda
                </span>
                <Button 
                  variant="secondary" 
                  size="small" 
                  onClick={clearSearch}
                >
                  Ver todas las habitaciones
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="rooms-content">
        <div className="container">
          <div className="rooms-layout">
            {/* Sidebar con filtros */}
            <aside className="filters-sidebar">
              <Card className="filters-card">
                <div className="filters-header">
                  <h3>Filtros</h3>
                  <Button 
                    variant="text" 
                    size="small" 
                    onClick={resetFilters}
                  >
                    Limpiar
                  </Button>
                </div>

                <div className="filter-section">
                  <h4>Rango de precio</h4>
                  <div className="price-range">
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={filters.priceRange[1]}
                      onChange={(e) => setFilters(prev => ({
                        ...prev,
                        priceRange: [0, parseInt(e.target.value)]
                      }))}
                      className="price-slider"
                    />
                    <div className="price-labels">
                      <span>$0</span>
                      <span>${filters.priceRange[1]}</span>
                    </div>
                  </div>
                </div>

                <div className="filter-section">
                  <h4>Tipo de habitación</h4>
                  <select
                    value={filters.roomType}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      roomType: e.target.value
                    }))}
                    className="filter-select"
                  >
                    <option value="">Todos los tipos</option>
                    <option value="individual">Individual</option>
                    <option value="doble">Doble</option>
                    <option value="suite">Suite</option>
                    <option value="familiar">Familiar</option>
                    <option value="ejecutiva">Ejecutiva</option>
                  </select>
                </div>

                <div className="filter-section">
                  <h4>Capacidad mínima</h4>
                  <select
                    value={filters.capacity}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      capacity: e.target.value
                    }))}
                    className="filter-select"
                  >
                    <option value="">Cualquier capacidad</option>
                    <option value="1">1 persona</option>
                    <option value="2">2 personas</option>
                    <option value="3">3 personas</option>
                    <option value="4">4+ personas</option>
                  </select>
                </div>

                <div className="filter-section">
                  <h4>Servicios</h4>
                  <div className="amenities-list">
                    {availableAmenities.map(amenity => (
                      <label key={amenity} className="amenity-checkbox">
                        <input
                          type="checkbox"
                          checked={filters.amenities.includes(amenity)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFilters(prev => ({
                                ...prev,
                                amenities: [...prev.amenities, amenity]
                              }));
                            } else {
                              setFilters(prev => ({
                                ...prev,
                                amenities: prev.amenities.filter(a => a !== amenity)
                              }));
                            }
                          }}
                        />
                        <span>{amenity}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="filter-section">
                  <label className="availability-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.available}
                      onChange={(e) => setFilters(prev => ({
                        ...prev,
                        available: e.target.checked
                      }))}
                    />
                    <span>Solo mostrar disponibles</span>
                  </label>
                </div>
              </Card>
            </aside>

            {/* Contenido principal */}
            <main className="rooms-main">
              {error ? (
                <Card className="error-message">
                  <h3>Error</h3>
                  <p>{error}</p>
                  <Button onClick={searchActive ? clearSearch : loadAllRooms}>
                    Intentar de nuevo
                  </Button>
                </Card>
              ) : (
                <>
                  {/* Header de resultados */}
                  <div className="results-header">
                    <div className="results-info">
                      <h2>
                        {filteredRooms.length} habitación{filteredRooms.length !== 1 ? 'es' : ''} encontrada{filteredRooms.length !== 1 ? 's' : ''}
                      </h2>
                      {searchActive && (
                        <p className="search-summary">
                          {searchParams.get('checkIn') && searchParams.get('checkOut') && (
                            <>
                              Del {new Date(searchParams.get('checkIn')).toLocaleDateString()} 
                              {' '}al {new Date(searchParams.get('checkOut')).toLocaleDateString()}
                              {searchParams.get('guests') && (
                                <> • {searchParams.get('guests')} huésped{searchParams.get('guests') !== '1' ? 'es' : ''}</>
                              )}
                            </>
                          )}
                        </p>
                      )}
                    </div>

                    <div className="sort-controls">
                      <label>Ordenar por:</label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="sort-select"
                      >
                        <option value="price-asc">Precio: menor a mayor</option>
                        <option value="price-desc">Precio: mayor a menor</option>
                        <option value="name-asc">Nombre A-Z</option>
                        <option value="capacity-desc">Capacidad</option>
                        <option value="rating-desc">Mejor valoradas</option>
                      </select>
                    </div>
                  </div>

                  {/* Lista de habitaciones */}
                  {filteredRooms.length === 0 ? (
                    <Card className="no-results">
                      <div className="no-results-content">
                        <h3>No se encontraron habitaciones</h3>
                        <p>
                          {searchActive 
                            ? 'No hay habitaciones disponibles para los criterios de búsqueda seleccionados.'
                            : 'Prueba ajustando los filtros para ver más opciones.'
                          }
                        </p>
                        <div className="no-results-actions">
                          {searchActive && (
                            <Button onClick={clearSearch}>
                              Ver todas las habitaciones
                            </Button>
                          )}
                          <Button 
                            variant="secondary" 
                            onClick={resetFilters}
                          >
                            Limpiar filtros
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ) : (
                    <RoomList 
                      rooms={filteredRooms}
                      showAvailability={searchActive}
                      searchParams={searchActive ? {
                        checkIn: searchParams.get('checkIn'),
                        checkOut: searchParams.get('checkOut'),
                        guests: searchParams.get('guests')
                      } : null}
                    />
                  )}
                </>
              )}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rooms;
