// App-wide values: colours, labels and business rules that match the backend.

export const COLORS = {
  primary: '#2E7D32', // farm green
  primaryLight: '#C8E6C9',
  brown: '#8D6E63',
  background: '#F6FAF4',
  white: '#FFFFFF',
  text: '#1B1B1B',
  muted: '#6B6B6B',
  border: '#D6DED3',
  danger: '#C62828',
  orangeLight: '#FFE0B2',
};

// Role values the API uses -> what we show on screen
export const ROLE_LABELS = {
  FARMER: 'Farmer',
  HORECA_BUYER: 'Hotel / Restaurant',
};

export const GRADE_LABELS = {
  GRADE_A: 'Grade A',
  GRADE_B: 'Grade B',
};

export const STATUS_LABELS = {
  PRE_ORDERED: 'Pre-ordered',
  CONFIRMED: 'Confirmed',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export const STATUS_COLORS = {
  PRE_ORDERED: '#FFF3C4',
  CONFIRMED: '#C8E6C9',
  DELIVERED: '#BBDEFB',
  CANCELLED: '#FFCDD2',
};

// Escrow state of the 30% deposit
export const PAYMENT_LABELS = {
  DEPOSIT_PENDING: 'Deposit not paid',
  DEPOSIT_PAID: 'Deposit in escrow',
  RELEASED: 'Paid to farmer',
  REFUNDED: 'Deposit refunded',
};

export const PAYMENT_COLORS = {
  DEPOSIT_PENDING: '#FFE0B2',
  DEPOSIT_PAID: '#C8E6C9',
  RELEASED: '#BBDEFB',
  REFUNDED: '#E0E0E0',
};

// Which status a contract can move to next (same rules as the backend)
export const NEXT_STATUSES = {
  PRE_ORDERED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

// The backend takes a 30% advance deposit on every pre-order
export const DEPOSIT_RATE = 0.3;
