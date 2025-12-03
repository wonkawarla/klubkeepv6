import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, AlertCircle, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { RoleType, UserContext, Event } from '../types';
import { dataService } from '../services/dataService';

interface ScheduleProps {
  currentUserContexts: UserContext[];
}

const Schedule: React.FC<ScheduleProps> = ({ currentUserContexts }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);
      try {
        const fetchedEvents = await dataService.getEvents();
        // In a real app, you would filter events based on currentUserContexts IDs here
        // if the API returned all events.
        setEvents(fetchedEvents);
      } catch (err) {
        console.error("Error loading events", err);
      } finally {
        setLoading(false);
      }
    };
    loadEvents();
  }, [currentUserContexts]);

  // In a real app, we would process overlaps efficiently.
  // Here we just hardcode the check for the demo overlap.
  const hasOverlap = (t1Start: Date, t1End: Date, t2Start: Date, t2End: Date) => {
    return t1Start < t2End && t2Start < t1End;
  };

  if (loading) {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Unified Schedule</h2>
        <div className="flex gap-2 text-xs">
          <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-blue-500"></div> Coach</span>
          <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Parent</span>
        </div>
      </div>

      <div className="space-y-4">
        {events.map((event, idx) => {
          const context = currentUserContexts.find(c => c.id === event.contextId);
          // If we are filtering by context in App.tsx, context might be undefined if the event belongs to a hidden context.
          // However, for this demo, we assume the API returns relevant events.
          // We look up the context from ALL contexts to determine role if not currently active.
          
          const isCoach = context?.role === RoleType.COACH;
          const isParent = context?.role === RoleType.PARENT;
          
          // Determine color border based on context role, fallback to gray if context not currently in view list
          const borderColor = isCoach ? 'border-blue-500' : isParent ? 'border-emerald-500' : 'border-gray-300';

          // Check for conflicts with other events
          const conflict = events.find(e => 
            e.id !== event.id && hasOverlap(event.start, event.end, e.start, e.end)
          );

          return (
            <div key={event.id} className="relative group">
              {conflict && idx === 0 && ( // Just showing conflict warning once for visual cleanliness in demo
                <div className="absolute -top-3 right-4 bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full border border-red-200 flex items-center gap-1 shadow-sm z-10">
                  <AlertCircle className="w-3 h-3" /> Conflict Detected
                </div>
              )}
              
              <div className={`flex flex-col md:flex-row bg-white rounded-xl shadow-sm border-l-4 overflow-hidden ${borderColor}`}>
                
                {/* Date / Time Column */}
                <div className="p-4 md:w-32 bg-slate-50 flex flex-col justify-center items-center text-center border-b md:border-b-0 md:border-r border-slate-100">
                  <span className="text-slate-500 text-xs font-bold uppercase">{event.start.toLocaleString('default', { month: 'short' })}</span>
                  <span className="text-2xl font-bold text-slate-800">{event.start.getDate()}</span>
                  <span className="text-slate-500 text-xs">{event.start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                {/* Details Column */}
                <div className="p-4 flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg text-slate-800">{event.title}</h3>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                      event.type === 'MATCH' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {event.type}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-slate-500 mt-2">
                    <MapPin className="w-4 h-4" />
                    {event.location}
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                    <Clock className="w-4 h-4" />
                    {((event.end.getTime() - event.start.getTime()) / 60000)} mins
                  </div>

                  {/* Context Specific Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-xs text-slate-400 font-medium">{context?.label || 'Other Context'}</span>
                    
                    {isCoach && (
                      <div className="flex gap-2">
                        <button className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-100 font-medium">Manage Squad</button>
                      </div>
                    )}
                    
                    {isParent && (
                      <div className="flex gap-2">
                        <button className="flex items-center gap-1 text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg hover:bg-emerald-100 font-medium">
                          <CheckCircle className="w-3 h-3" /> Available
                        </button>
                        <button className="flex items-center gap-1 text-xs bg-red-50 text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-100 font-medium">
                          <XCircle className="w-3 h-3" /> Decline
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Schedule;
