export const RESERVATION_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed'
};

export const RESERVATION_STATUS_LABELS = {
  [RESERVATION_STATUS.PENDING]: 'Pendiente',
  [RESERVATION_STATUS.CONFIRMED]: 'Confirmada',
  [RESERVATION_STATUS.CANCELLED]: 'Cancelada',
  [RESERVATION_STATUS.COMPLETED]: 'Completada'
};

export const RESERVATION_STATUS_COLORS = {
  [RESERVATION_STATUS.PENDING]: 'bg-yellow-100 text-yellow-800',
  [RESERVATION_STATUS.CONFIRMED]: 'bg-green-100 text-green-800',
  [RESERVATION_STATUS.CANCELLED]: 'bg-red-100 text-red-800',
  [RESERVATION_STATUS.COMPLETED]: 'bg-blue-100 text-blue-800'
};