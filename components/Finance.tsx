import React, { useState, useRef, useEffect } from 'react';
import { CreditCard, Camera, Upload, Check, AlertCircle, RefreshCw, X, Loader2 } from 'lucide-react';
import { RoleType, UserContext, Invoice, Expense } from '../types';
import { categorizeExpense } from '../services/geminiService';
import { dataService } from '../services/dataService';

interface FinanceProps {
  currentUserContexts: UserContext[];
}

const Finance: React.FC<FinanceProps> = ({ currentUserContexts }) => {
  const [activeTab, setActiveTab] = useState<'PAY' | 'CLAIM'>('PAY');
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [suggestedCategory, setSuggestedCategory] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // Camera State
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingData(true);
      try {
        const [fetchedInvoices, fetchedExpenses] = await Promise.all([
          dataService.getInvoices(),
          dataService.getExpenses()
        ]);
        setInvoices(fetchedInvoices);
        setExpenses(fetchedExpenses);
      } catch (err) {
        console.error("Error loading finance data", err);
      } finally {
        setIsLoadingData(false);
      }
    };
    fetchData();
  }, [currentUserContexts]);

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Unable to access camera. Please check permissions.");
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setReceiptImage(dataUrl);
        stopCamera();
      }
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleExpenseDescChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setExpenseDesc(val);
    if (val.length > 5) {
        setIsAnalyzing(true);
        // Debounce in real app
        const cat = await categorizeExpense(val);
        setSuggestedCategory(cat);
        setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if(file) {
        const reader = new FileReader();
        reader.onloadend = () => setReceiptImage(reader.result as string);
        reader.readAsDataURL(file);
    }
  };

  if (isLoadingData) {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-slate-800">My Wallet</h2>
        <div className="bg-white rounded-lg p-1 shadow-sm border border-slate-200 flex">
          <button 
            onClick={() => setActiveTab('PAY')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'PAY' ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Pay Bills
          </button>
          <button 
             onClick={() => setActiveTab('CLAIM')}
             className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'CLAIM' ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            Claim Expenses
          </button>
        </div>
      </div>

      {activeTab === 'PAY' && (
        <div className="space-y-4">
          {invoices.map(invoice => (
            <div key={invoice.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                    invoice.status === 'OVERDUE' ? 'bg-red-100 text-red-700' : 
                    invoice.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {invoice.status}
                  </span>
                  <span className="text-xs text-slate-400">Due: {invoice.dueDate.toLocaleDateString()}</span>
                </div>
                <h3 className="font-semibold text-slate-800">{invoice.title}</h3>
                <p className="text-sm text-slate-500">For: {invoice.childName}</p>
              </div>
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <span className="text-xl font-bold text-slate-800">£{invoice.amount.toFixed(2)}</span>
                {invoice.status !== 'PAID' && (
                  <button className="flex-1 sm:flex-none bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 flex items-center justify-center gap-2">
                    <CreditCard className="w-4 h-4" /> Pay
                  </button>
                )}
              </div>
            </div>
          ))}
          {invoices.length === 0 && (
            <p className="text-center text-slate-500 py-8">No invoices found. You're all paid up!</p>
          )}
        </div>
      )}

      {activeTab === 'CLAIM' && (
        <div className="space-y-6">
          {/* Submission Form */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Camera className="w-5 h-5 text-brand-500" /> New Claim
            </h3>
            <div className="space-y-4">
              
              {/* Receipt Photo Section */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Receipt Photo</label>
                
                {isCameraOpen ? (
                  <div className="relative bg-black rounded-lg overflow-hidden aspect-video mb-2 shadow-inner">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      className="w-full h-full object-cover"
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    
                    {/* Camera Controls */}
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center items-center gap-6 z-10">
                       <button 
                        onClick={stopCamera}
                        className="bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 transition"
                      >
                        <X className="w-6 h-6" />
                      </button>
                      <button 
                        onClick={capturePhoto}
                        className="w-16 h-16 bg-white rounded-full border-4 border-slate-300 flex items-center justify-center hover:scale-105 active:scale-95 transition"
                      >
                         <div className="w-12 h-12 bg-slate-100 rounded-full border-2 border-slate-400"></div>
                      </button>
                    </div>
                  </div>
                ) : receiptImage ? (
                  <div className="relative mb-2 group">
                    <img src={receiptImage} alt="Receipt" className="w-full h-48 object-cover rounded-lg border border-slate-200 shadow-sm" />
                    <button 
                      onClick={() => setReceiptImage(null)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 shadow-sm transition opacity-0 group-hover:opacity-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm flex items-center gap-1">
                      <Check className="w-3 h-3 text-green-400" /> Attached
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* File Upload */}
                    <div className="relative border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 hover:border-brand-400 transition cursor-pointer group">
                      <Upload className="w-8 h-8 mb-2 group-hover:text-brand-500 transition" />
                      <span className="text-sm">Upload File</span>
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                    </div>

                    {/* Camera Button */}
                    <button 
                      onClick={startCamera}
                      className="bg-slate-100 rounded-lg p-6 flex flex-col items-center justify-center text-slate-600 border-2 border-transparent hover:border-brand-400 hover:bg-brand-50 hover:text-brand-600 transition"
                    >
                      <Camera className="w-8 h-8 mb-2" />
                      <span className="text-sm font-bold">Use Camera</span>
                    </button>
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <input 
                    type="text" 
                    value={expenseDesc}
                    onChange={handleExpenseDescChange}
                    className="w-full border-slate-300 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" 
                    placeholder="e.g. Footballs for U14" 
                  />
                  {isAnalyzing && <p className="text-xs text-brand-600 mt-1 flex items-center gap-1"><RefreshCw className="w-3 h-3 animate-spin"/> AI categorizing...</p>}
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Amount (£)</label>
                   <input 
                    type="number" 
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    className="w-full border-slate-300 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none" 
                    placeholder="0.00" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select 
                  className="w-full border-slate-300 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none bg-white"
                  value={suggestedCategory || 'Other'}
                  onChange={(e) => setSuggestedCategory(e.target.value)}
                >
                  <option>Equipment</option>
                  <option>Travel</option>
                  <option>Refreshments</option>
                  <option>Facility Hire</option>
                  <option>Medical</option>
                  <option>Other</option>
                </select>
                {suggestedCategory && !isAnalyzing && (
                  <p className="text-xs text-brand-600 mt-1 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Auto-selected by AI
                  </p>
                )}
              </div>

              <button className="w-full bg-brand-600 text-white font-medium py-2 rounded-lg hover:bg-brand-700 transition shadow-sm shadow-brand-200 disabled:opacity-50" disabled={!receiptImage || !expenseDesc || !expenseAmount}>
                Submit Claim
              </button>
            </div>
          </div>

          {/* History */}
          <div>
            <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Recent Claims</h4>
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
               {expenses.map(exp => (
                 <div key={exp.id} className="p-4 border-b border-slate-100 last:border-0 flex justify-between items-center">
                   <div>
                     <p className="font-medium text-slate-800">{exp.category}</p>
                     <p className="text-xs text-slate-400">{exp.date.toLocaleDateString()}</p>
                   </div>
                   <div className="text-right">
                     <p className="font-bold text-slate-800">£{exp.amount.toFixed(2)}</p>
                     <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        exp.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
                        exp.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100'
                     }`}>
                       {exp.status}
                     </span>
                   </div>
                 </div>
               ))}
               {expenses.length === 0 && (
                 <div className="p-4 text-center text-slate-500 text-sm">No recent claims.</div>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Finance;
