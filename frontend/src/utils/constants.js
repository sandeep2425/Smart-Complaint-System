export const DEPARTMENTS = [
  'Water Department',
  'Waste Management',
  'Electricity',
  'Transport',
  'Air Quality',
  'Maintenance',
  'General',
];

export const DEPT_COLORS = {
  'Water Department': '#3b82f6',
  'Waste Management': '#10b981',
  'Electricity':      '#f59e0b',
  'Transport':        '#8b5cf6',
  'Air Quality':      '#06b6d4',
  'Maintenance':      '#f97316',
  'General':          '#6b7280',
};

export const STATUS_COLORS = {
  OPEN:        '#f59e0b',
  ASSIGNED:    '#3b82f6',
  IN_PROGRESS: '#8b5cf6',
  RESOLVED:    '#10b981',
  CLOSED:      '#6b7280',
};

export const PRIORITY_COLORS = {
  URGENT: '#ef4444',
  HIGH:   '#f97316',
  NORMAL: '#3b82f6',
  LOW:    '#6b7280',
};

export const ROLES = {
  USER: 'USER',
  STAFF: 'STAFF',
  ADMIN: 'ADMIN'
};

export const CATEGORIES = DEPARTMENTS;
export const API_BASE_URL = 'http://localhost:8080/api';
