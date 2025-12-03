import React, { useState } from 'react';
import { Send, Sparkles, RefreshCw, MessageSquare } from 'lucide-react';
import { draftBroadcastMessage } from '../services/geminiService';

const Messaging: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [details, setDetails] = useState('');
  const [tone, setTone] = useState<'Professional' | 'Urgent' | 'Friendly'>('Professional');
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAIDraft = async () => {
    if (!topic || !details) return;
    setIsLoading(true);
    const result = await draftBroadcastMessage(topic, tone, details);
    setDraft(result);
    setIsLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-brand-600" />
          Broadcast Center
        </h2>
        <p className="text-slate-500 text-sm">Send one-way alerts to your team or club members.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <h3 className="font-semibold text-slate-800 mb-4">Message Details</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Topic</label>
              <input 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full border-slate-300 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                placeholder="e.g. Sunday Match Cancelled"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tone</label>
              <div className="flex gap-2">
                {['Professional', 'Urgent', 'Friendly'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTone(t as any)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                      tone === t ? 'bg-brand-100 text-brand-700 ring-1 ring-brand-500' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Key Details</label>
              <textarea 
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={4}
                className="w-full border-slate-300 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none resize-none"
                placeholder="Briefly describe what happened..."
              ></textarea>
            </div>

            <button 
              onClick={handleAIDraft}
              disabled={isLoading || !topic || !details}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium py-2 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Draft with AI
            </button>
          </div>
        </div>

        {/* Preview Section */}
        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col h-full">
          <h3 className="font-semibold text-slate-800 mb-4">Preview</h3>
          
          <div className="flex-1 bg-white border border-slate-200 rounded-lg p-4 shadow-sm text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
            {draft || <span className="text-slate-400 italic">Generated message will appear here...</span>}
          </div>

          <div className="mt-4 flex gap-2">
            <button className="flex-1 bg-brand-600 text-white font-medium py-2 rounded-lg hover:bg-brand-700 transition flex items-center justify-center gap-2">
              <Send className="w-4 h-4" /> Send Broadcast
            </button>
             <button className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition">
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messaging;