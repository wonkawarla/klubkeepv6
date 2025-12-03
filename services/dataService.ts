import { MOCK_EVENTS, MOCK_INVOICES, MOCK_EXPENSES, MOCK_NOTIFICATIONS, CURRENT_USER } from '../constants';
import { Event, Invoice, Expense, Notification, User } from '../types';
import { supabase } from './supabaseClient';

// Simulate network latency for mock data
const NETWORK_DELAY = 800;

export const dataService = {
  /**
   * Fetch the current authenticated user's profile.
   */
  getUserProfile: async (): Promise<User> => {
    // For this prototype, we always return the mock "Global Profile" structure
    // because setting up complex relational auth tables is an advanced step.
    await new Promise(resolve => setTimeout(resolve, NETWORK_DELAY));
    return CURRENT_USER;
  },

  /**
   * Fetch events. Tries Supabase first, falls back to Mock.
   */
  getEvents: async (): Promise<Event[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('events').select('*');
      if (!error && data && data.length > 0) {
        // Transform Supabase data to match our Event interface
        // Note: We need to convert timestamp strings to Date objects
        return data.map((e: any) => ({
          ...e,
          start: new Date(e.start_time), // Assumes DB column is start_time
          end: new Date(e.end_time),     // Assumes DB column is end_time
          // Map DB columns to frontend types if they differ
          contextId: e.context_id || 'ctx_1' 
        }));
      }
    }
    
    // Fallback
    await new Promise(resolve => setTimeout(resolve, NETWORK_DELAY));
    return MOCK_EVENTS;
  },

  /**
   * Fetch notifications. Tries Supabase first, falls back to Mock.
   */
  getNotifications: async (): Promise<Notification[]> => {
    // Currently relying on Mock for notifications as they are complex to trigger
    await new Promise(resolve => setTimeout(resolve, NETWORK_DELAY));
    return MOCK_NOTIFICATIONS;
  },

  /**
   * Fetch outstanding invoices. Tries Supabase first, falls back to Mock.
   */
  getInvoices: async (): Promise<Invoice[]> => {
    if (supabase) {
      const { data, error } = await supabase.from('invoices').select('*');
      if (!error && data && data.length > 0) {
        return data.map((i: any) => ({
          ...i,
          dueDate: new Date(i.due_date), // Assumes DB column is due_date
          childName: i.child_name,       // Assumes DB column is child_name
          contextId: i.context_id || 'ctx_2'
        }));
      }
    }

    // Fallback
    await new Promise(resolve => setTimeout(resolve, NETWORK_DELAY));
    return MOCK_INVOICES;
  },

  /**
   * Fetch expense history.
   */
  getExpenses: async (): Promise<Expense[]> => {
    // Expenses currently mock-only for safety
    await new Promise(resolve => setTimeout(resolve, NETWORK_DELAY));
    return MOCK_EXPENSES;
  }
};