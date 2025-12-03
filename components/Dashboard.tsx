import React, { useEffect, useState } from 'react';
import { Bell, Calendar, DollarSign, AlertTriangle, ChevronRight, Activity, Loader2 } from 'lucide-react';
import { UserContext, Notification, Event, AppRoute } from '../types';
import { dataService } from '../services/dataService';

interface DashboardProps {
  currentContext: UserContext | null;
  onRouteChange: (route: AppRoute) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ currentContext, onRouteChange }) => {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [nextEvent, setNextEvent] = useState<Event | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [fetchedNotifications, fetchedEvents] = await Promise.all([
          dataService.getNotifications(),
          dataService.getEvents()
        ]);

        // Filter based on context (if unified, show all, else filter)
        // In a real app, the API would likely handle this filtering.
        const filteredNotifs = currentContext
          ? fetchedNotifications // Mock filter: showing all for demo, replace with real context logic
          : fetchedNotifications;
        
        setNotifications(filteredNotifs);

        // Sort events and find next
        const sortedEvents = fetchedEvents.sort((a, b) => a.start.getTime() - b.start.getTime());
        // Simple logic to find first future event
        const now = new Date();
        const upcoming = sortedEvents.find(e => e.end > now);
        setNextEvent(upcoming || null);

      } catch (err) {
        console.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentContext]);

  if (loading) {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-brand-700 to-brand-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-sm font-semibold uppercase tracking-wider opacity-80 mb-1">Next Up</h2>
          {nextEvent ? (
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">{nextEvent.title}</h1>
              <div className="flex items-center gap-2 mt-2 text-brand-100">
                <Calendar className="w-4 h-4" />
                <span>{nextEvent.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {nextEvent.location}</span>
              </div>
              <div className="mt-4 inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-sm backdrop-blur-sm">
                <Activity className="w-4 h-4" />
                <span>Context: {nextEvent.contextId === 'ctx_1' ? 'Coach (Red Lions)' : 'Parent (Blue Sharks)'}</span>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="text-2xl font-bold">No upcoming events</h1>
              <p className="text-brand-100 mt-2">Enjoy your free time!</p>
            </div>
          )}
        </div>
        {/* Abstract shape */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
      </div>

      {/* Action Center */}
      <div>
        <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
          <Bell className="w-5 h-5 text-brand-600" />
          Action Center
        </h3>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {notifications.map((notif) => (
            <div key={notif.id} className={`p-4 rounded-xl border-l-4 shadow-sm bg-white ${
              notif.priority === 'HIGH' ? 'border-red-500' : 
              notif.priority === 'MEDIUM' ? 'border-amber-500' : 'border-blue-500'
            }`}>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-slate-900">{notif.title}</h4>
                  <p className="text-sm text-slate-500 mt-1">{notif.message}</p>
                </div>
                {notif.type === 'SAFEGUARDING' && <AlertTriangle className="w-5 h-5 text-red-500" />}
                {notif.type === 'FINANCE' && <DollarSign className="w-5 h-5 text-amber-500" />}
              </div>
              {notif.actionLabel && (
                <button 
                  onClick={() => onRouteChange(notif.type === 'FINANCE' ? 'finance' : 'dashboard')}
                  className="mt-3 text-sm font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1"
                >
                  {notif.actionLabel} <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
          {notifications.length === 0 && (
            <div className="col-span-full p-6 text-center bg-white rounded-xl border border-dashed border-slate-300 text-slate-500">
              No pending actions.
            </div>
          )}
        </div>
      </div>

      {/* Quick Access */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button onClick={() => onRouteChange('messaging')} className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition text-left group border border-slate-100">
          <div className="bg-blue-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition">
            <Bell className="w-5 h-5 text-blue-600" />
          </div>
          <p className="font-semibold text-slate-700">Broadcast</p>
          <p className="text-xs text-slate-500">Send alerts to team</p>
        </button>

        <button onClick={() => onRouteChange('finance')} className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition text-left group border border-slate-100">
           <div className="bg-emerald-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition">
            <DollarSign className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="font-semibold text-slate-700">Wallet</p>
          <p className="text-xs text-slate-500">Pay fees & claims</p>
        </button>

        <button onClick={() => onRouteChange('schedule')} className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition text-left group border border-slate-100">
           <div className="bg-amber-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition">
            <Calendar className="w-5 h-5 text-amber-600" />
          </div>
          <p className="font-semibold text-slate-700">Schedule</p>
          <p className="text-xs text-slate-500">Check availability</p>
        </button>

        <button className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition text-left group border border-slate-100">
           <div className="bg-purple-100 w-10 h-10 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition">
            <AlertTriangle className="w-5 h-5 text-purple-600" />
          </div>
          <p className="font-semibold text-slate-700">Safeguarding</p>
          <p className="text-xs text-slate-500">DBS & Docs</p>
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
