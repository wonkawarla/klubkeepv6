import { User, RoleType, Event, Invoice, Expense, Notification } from './types';

// Mock User with a "Global Profile"
export const CURRENT_USER: User = {
  id: 'user_123',
  name: 'Alex Mercer',
  avatarUrl: 'https://picsum.photos/200',
  contexts: [
    {
      id: 'ctx_1',
      role: RoleType.COACH,
      clubId: 'club_red',
      teamId: 'team_lions',
      label: 'Coach - Red Lions U14',
    },
    {
      id: 'ctx_2',
      role: RoleType.PARENT,
      clubId: 'club_blue',
      teamId: 'team_sharks',
      label: 'Parent - Leo (Blue Sharks)',
    },
    {
      id: 'ctx_3',
      role: RoleType.CLUB_ADMIN,
      clubId: 'club_red',
      label: 'Admin - Red Lions FC',
    },
  ],
};

const TODAY = new Date();
const TOMORROW = new Date(TODAY);
TOMORROW.setDate(TOMORROW.getDate() + 1);

export const MOCK_EVENTS: Event[] = [
  {
    id: 'evt_1',
    title: 'U14 Training Session',
    start: new Date(TODAY.setHours(18, 0, 0)),
    end: new Date(TODAY.setHours(19, 30, 0)),
    location: 'Main Pitch B',
    type: 'TRAINING',
    contextId: 'ctx_1',
    attendees: 18,
  },
  {
    id: 'evt_2',
    title: 'Leo - Swimming Gala',
    start: new Date(TODAY.setHours(18, 30, 0)), // Intentional Overlap
    end: new Date(TODAY.setHours(21, 0, 0)),
    location: 'City Aquatic Center',
    type: 'MATCH',
    contextId: 'ctx_2',
  },
  {
    id: 'evt_3',
    title: 'Committee Meeting',
    start: new Date(TOMORROW.setHours(20, 0, 0)),
    end: new Date(TOMORROW.setHours(22, 0, 0)),
    location: 'Clubhouse',
    type: 'SOCIAL',
    contextId: 'ctx_3',
  },
];

export const MOCK_INVOICES: Invoice[] = [
  {
    id: 'inv_1',
    title: 'Annual Membership Fee - Leo',
    amount: 120.00,
    dueDate: new Date(TODAY.getTime() - 86400000 * 2), // Overdue
    status: 'OVERDUE',
    childName: 'Leo Mercer',
    contextId: 'ctx_2',
  },
  {
    id: 'inv_2',
    title: 'Swim Camp Deposit',
    amount: 45.00,
    dueDate: new Date(TODAY.getTime() + 86400000 * 14),
    status: 'UNPAID',
    childName: 'Leo Mercer',
    contextId: 'ctx_2',
  },
];

export const MOCK_EXPENSES: Expense[] = [
  {
    id: 'exp_1',
    category: 'Equipment',
    amount: 85.50,
    date: new Date(TODAY.getTime() - 86400000 * 5),
    status: 'APPROVED',
    contextId: 'ctx_1',
  },
  {
    id: 'exp_2',
    category: 'Match Refreshments',
    amount: 12.00,
    date: new Date(TODAY.getTime() - 86400000 * 1),
    status: 'PENDING',
    contextId: 'ctx_1',
  },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'not_1',
    title: 'DBS Expiring Soon',
    message: 'Your DBS check for Red Lions FC expires in 28 days.',
    priority: 'HIGH',
    timestamp: new Date(),
    type: 'SAFEGUARDING',
    actionLabel: 'Renew Now',
  },
  {
    id: 'not_2',
    title: 'Invoice Overdue',
    message: 'Annual Membership for Leo is overdue.',
    priority: 'HIGH',
    timestamp: new Date(),
    type: 'FINANCE',
    actionLabel: 'Pay £120',
  },
  {
    id: 'not_3',
    title: 'Player Availability',
    message: '3 players have marked "Unavailable" for Saturday\'s match.',
    priority: 'MEDIUM',
    timestamp: new Date(),
    type: 'SCHEDULE',
    actionLabel: 'View Squad',
  },
];