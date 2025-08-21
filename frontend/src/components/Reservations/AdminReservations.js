import React, { useState, useEffect } from 'react';
/* import { getAllReservations, getReservationsByDateRange } from '../../services/api'; */
import { reservationsAPI } from '../../services/api';

import ReservationCard from './ReservationCard';
import LoadingSpinner from '../UI/LoadingSpinner';
import Input from '../UI/Input';
import Button from '../UI/Button';
import Card from '../UI/Card';
import { formatCurrency, formatDate } from '../../utils/formatters';

const AdminReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [filteredReservations, setFilteredReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtros
  const [filters, setFilters] = useState({
    status: 'all',
    dateRange: 'all',
    startDate: '',
    endDate: '',
    search: ''
  });

  useEffect(() => {
    loadReservations();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [reservations, filters]);

  const loadReservations = async () => {
    try {
      setLoading(true);
      // const data = await getAllReservations();
      const res = await reservationsAPI.getAll();
      //setReservations(data);
      setError('');
    } catch (err) {
      console.error('Error loading reservations:', err);
      setError('Error al cargar las reservas');
    } finally {
      setLoading(false);
    }
  };

  const handleReservationUpdate = () => {
    loadReservations();
  };

  const applyFilters = () => {
    let filtered = [...reservations];

    // Filtro por estado
    if (filters.status !== 'all') {
      filtered = filtered.filter(reservation => reservation.status === filters.status);
    }

    // Filtro por rango de fechas
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      switch (filters.dateRange) {
        case 'today':
          filtered = filtered.filter(reservation => {
            const checkIn = new Date(reservation.checkIn);
            const checkOut = new Date(reservation.checkOut);
            return checkIn <= today && checkOut > today;
          });
          break;
        
        case 'upcoming':
          filtered = filtered.filter(reservation => 
            new Date(reservation.checkIn) > today
          );
          break;
        
        case 'past':
          filtered = filtered.filter(reservation => 
            new Date(reservation.checkOut) <= today
          );
          break;
        
        case 'this_week':
          const weekEnd = new Date(today);
          weekEnd.setDate(today.getDate() + 7);
          filtered = filtered.filter(reservation => {
            const checkIn = new Date(reservation.checkIn);
            return checkIn >= today && checkIn <= weekEnd;
          });
          break;
        
        case 'custom':
          if (filters.startDate && filters.endDate) {
            const startDate = new Date(filters.startDate);
            const endDate = new Date(filters.endDate);
            filtered = filtered.filter(reservation => {
              const checkIn = new Date(reservation.checkIn);
              return checkIn >= startDate && checkIn <= endDate;
            });
          }
          break;
      }
    }

    // Filtro por búsqueda
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(reservation =>
        reservation.user?.name?.toLowerCase().includes(searchTerm) ||
        reservation.user?.email?.toLowerCase().includes(searchTerm) ||
        reservation.room?.name?.toLowerCase().includes(searchTerm) ||
        reservation.id.toLowerCase().includes(searchTerm)
      );
    }

    setFilteredReservations(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const getReservationStats = () => {
    return {
      total: reservations.length,
      pending: reservations.filter(r => r.status === 'pending').length,
      confirmed: reservations.filter(r => r.status === 'confirmed').length,
      completed: reservations.filter(r => r.status === 'completed').length,
      cancelled: reservations.filter(r => r.status === 'cancelled').length,
      totalRevenue: reservations
        .filter(r => r.status === 'completed')
        .reduce((sum, r) => sum + r.totalPrice, 0)
    };
  };

  const exportToCSV = () => {
    const headers = ['ID', 'Cliente', 'Email', 'Habitación', 'Check-in', 'Check-out', 'Huéspedes', 'Estado', 'Total'];
    const csvContent = [
      headers.join(','),
      ...filteredReservations.map(reservation => [
        reservation.id,
        reservation.user?.name || 'N/A',
        reservation.user?.email || 'N/A',
        reservation.room?.name || 'N/A',
        formatDate(reservation.checkIn),
        formatDate(reservation.checkOut),
        reservation.guests,
        reservation.status,
        reservation.totalPrice
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reservas_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="admin-reservations-loading">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="admin-reservations-error">
        <div className="error-message">
          <h3>Error</h3>
          <p>{error}</p>
          <Button onClick={loadReservations}>Intentar de nuevo</Button>
        </div>
      </Card>
    );
  }

  const stats = getReservationStats();

  return (
    <div className="admin-reservations">
      <div className="admin-reservations-header">
        <div className="header-content">
          <h2>Gestión de Reservas</h2>
          <p>Panel de administración para todas las reservas</p>
        </div>
        <div className="header-actions">
          <Button onClick={loadReservations} variant="secondary">
            Actualizar
          </Button>
          <Button onClick={exportToCSV}>
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="admin-stats">
        <div className="stat-card">
          <h3>{stats.total}</h3>
          <p>Total Reservas</p>
        </div>
        <div className="stat-card pending">
          <h3>{stats.pending}</h3>
          <p>Pendientes</p>
        </div>
        <div className="stat-card confirmed">
          <h3>{stats.confirmed}</h3>
          <p>Confirmadas</p>
        </div>
        <div className="stat-card completed">
          <h3>{stats.completed}</h3>
          <p>Completadas</p>
        </div>
        <div className="stat-card cancelled">
          <h3>{stats.cancelled}</h3>
          <p>Canceladas</p>
        </div>
        <div className="stat-card revenue">
          <h3>{formatCurrency(stats.totalRevenue)}</h3>
          <p>Ingresos Totales</p>
        </div>
      </div>

      {/* Filtros */}
      <Card className="filters-card">
        <div className="filters-grid">
          <div className="filter-group">
            <label>Estado</label>
            <select 
              value={filters.status} 
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="all">Todos los estados</option>
              <option value="pending">Pendientes</option>
              <option value="confirmed">Confirmadas</option>
              <option value="completed">Completadas</option>
              <option value="cancelled">Canceladas</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Período</label>
            <select 
              value={filters.dateRange} 
              onChange={(e) => handleFilterChange('dateRange', e.target.value)}
            >
              <option value="all">Todos los períodos</option>
              <option value="today">Hoy</option>
              <option value="this_week">Esta semana</option>
              <option value="upcoming">Próximas</option>
              <option value="past">Pasadas</option>
              <option value="custom">Rango personalizado</option>
            </select>
          </div>

          {filters.dateRange === 'custom' && (
            <>
              <div className="filter-group">
                <label>Fecha inicio</label>
                <Input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                />
              </div>
              <div className="filter-group">
                <label>Fecha fin</label>
                <Input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                />
              </div>
            </>
          )}

          <div className="filter-group">
            <label>Buscar</label>
            <Input
              type="text"
              placeholder="Cliente, email, habitación, ID..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Resultados */}
      <div className="reservations-results">
        <div className="results-header">
          <h3>
            {filteredReservations.length} reserva(s) encontrada(s)
          </h3>
          {filteredReservations.length !== reservations.length && (
            <Button 
              variant="secondary" 
              size="small"
              onClick={() => setFilters({
                status: 'all',
                dateRange: 'all',
                startDate: '',
                endDate: '',
                search: ''
              })}
            >
              Limpiar filtros
            </Button>
          )}
        </div>

        {filteredReservations.length === 0 ? (
          <Card className="no-results">
            <div className="no-results-content">
              <h4>No se encontraron reservas</h4>
              <p>Prueba ajustando los filtros de búsqueda</p>
            </div>
          </Card>
        ) : (
          <div className="reservations-grid">
            {filteredReservations
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .map(reservation => (
                <ReservationCard
                  key={reservation.id}
                  reservation={reservation}
                  onUpdate={handleReservationUpdate}
                  isAdmin={true}
                />
              ))
            }
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReservations;