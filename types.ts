export enum RoleType {
  SUPER_ADMIN = 'SUPER_ADMIN',
  CLUB_ADMIN = 'CLUB_ADMIN',
  COACH = 'COACH',
  PARENT = 'PARENT',
}

export interface Club {
  id: string;
  name: string;
  logoUrl: string;
}

export interface Team {
  id: string;
  name: string;
  clubId: string;
  sport: string;
}

export interface UserContext {
  id: string;
  role: RoleType;
  clubId: string;
  teamId?: string;
  label: string; // e.g., "Coach - Red Lions U12"
}

export interface User {
  id: string;
  name: string;
  avatarUrl: string;
  contexts: UserContext[];
}

export interface Event {
  id: string;
  title: string;
  start: Date;
  end: Date;
  location: string;
  type: 'MATCH' | 'TRAINING' | 'SOCIAL';
  contextId: string; // Links to a UserContext
  attendees?: number;
  status?: 'confirmed' | 'cancelled';
}

export interface Invoice {
  id: string;
  title: string;
  amount: number;
  dueDate: Date;
  status: 'PAID' | 'UNPAID' | 'OVERDUE';
  childName?: string;
  contextId: string;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  date: Date;
  status: 'PENDING' | 'APPROVED' | 'PAID' | 'REJECTED';
  receiptUrl?: string;
  contextId: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  timestamp: Date;
  type: 'FINANCE' | 'SAFEGUARDING' | 'SCHEDULE';
  actionLabel?: string;
}

export type AppRoute = 'dashboard' | 'schedule' | 'finance' | 'messaging' | 'compliance';
