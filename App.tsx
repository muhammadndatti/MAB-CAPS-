import React, { useState, useEffect, useRef } from 'react';
import { User, LayoutDashboard, FileText, History, LogOut, Menu, X, Loader2, Download, Printer, CheckCircle } from 'lucide-react';
import { StorageService } from './services/storageService';
import { ServiceRecord, ViewState, AnalyticsData } from './types';
import { ServiceSlip } from './components/ServiceSlip';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
// @ts-ignore
import { jsPDF } from 'jspdf';
// @ts-ignore
import html2canvas from 'html2canvas';

// --- Sub-Components defined here for single-file portability preference ---

// 1. Loading Screen
const LoadingScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + 2;
      });
    }, 40);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-green-600 to-green-900 flex flex-col items-center justify-center z-50 text-white">
      <div className="mb-8 animate-pulse">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-green-800 font-bold text-3xl shadow-lg">
          MAB
        </div>
      </div>
      <h1 className="text-2xl font-bold mb-8 tracking-wider">MAB CAPS & LAUNDRY</h1>
      <div className="w-64 h-4 bg-green-900/50 rounded-full overflow-hidden border border-green-400/30">
        <div 
          className="h-full bg-green-400 transition-all duration-75 ease-out shadow-[0_0_10px_rgba(74,222,128,0.7)]" 
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-2 text-sm text-green-200 font-mono">{progress}% Loading Resources...</p>
    </div>
  );
};

// 2. Login Screen
const LoginScreen = ({ onLogin }: { onLogin: () => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'AbbaBukarBaba2025' && password === 'Abba@2025') {
      onLogin();
    } else {
      setError('Invalid Username or Password');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 to-green-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-green-700" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Staff Login</h2>
          <p className="text-gray-500 text-sm">Offline Access Only</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
              placeholder="Enter Username"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
              placeholder="Enter Password"
            />
          </div>
          {error && <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">{error}</div>}
          <button 
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg shadow-lg transition-transform transform hover:scale-[1.02] active:scale-95"
          >
            Secure Login
          </button>
        </form>
        <div className="mt-8 text-center text-xs text-gray-400">
          © 2025 SKYLINK INNOVATION HUB
        </div>
      </div>
    </div>
  );
};

// 3. Success Modal
const SuccessModal = ({ onOk }: { onOk: () => void }) => (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
    <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-sm text-center transform transition-all scale-100 animate-in zoom-in-95 duration-300 border-4 border-green-50">
      <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
        <CheckCircle className="w-12 h-12 text-green-600 drop-shadow-sm" />
      </div>
      <h3 className="text-2xl font-extrabold text-gray-800 mb-2">Success!</h3>
      <p className="text-gray-500 mb-8 font-medium">Service request has been submitted successfully.</p>
      <button
        onClick={onOk}
        className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transform transition-all active:scale-95 focus:ring-4 focus:ring-green-200 outline-none"
      >
        OK, New Request
      </button>
    </div>
  </div>
);

// 4. Slip Preview Modal
interface SlipPreviewModalProps {
  record: ServiceRecord;
  onClose: () => void;
}

const SlipPreviewModal = ({ record, onClose }: SlipPreviewModalProps) => {
  const slipRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleSavePDF = async () => {
    if (!slipRef.current) return;
    setIsGenerating(true);
    try {
      const element = slipRef.current;
      const canvas = await html2canvas(element, {
        scale: 2, // Higher resolution
        backgroundColor: '#ffffff',
        logging: false
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      // Fixed width for receipt in PDF (80mm roughly like the visual)
      const printWidth = 120; 
      const printHeight = (imgHeight * printWidth) / imgWidth;
      const x = (pdfWidth - printWidth) / 2;
      const y = 20; // top margin

      pdf.addImage(imgData, 'PNG', x, y, printWidth, printHeight);
      pdf.save(`Receipt_${record.fullName.replace(/\s+/g, '_')}_${Date.now()}.pdf`);
    } catch (error) {
      console.error("PDF Generation Error:", error);
      alert("Failed to generate PDF. Please try printing instead.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm">
      <div className="relative w-full max-w-2xl flex flex-col items-center">
        <button 
          onClick={onClose}
          className="absolute -top-12 right-0 text-white hover:text-green-300 transition-colors"
        >
          <X size={32} />
        </button>

        <div className="bg-white p-1 rounded-lg shadow-2xl mb-6 w-full max-w-[400px] overflow-hidden">
          {/* This div is what gets captured for PDF */}
          <div className="bg-white">
            <ServiceSlip ref={slipRef} record={record} />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-[400px]">
          <button
            onClick={handleSavePDF}
            disabled={isGenerating}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? <Loader2 className="animate-spin" /> : <Download size={20} />}
            <span>Save PDF</span>
          </button>
          
          <button
            onClick={handlePrint}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg transition-transform active:scale-95"
          >
            <Printer size={20} />
            <span>Print Save</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App Content ---

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [printRecord, setPrintRecord] = useState<ServiceRecord | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    // Load data on mount
    setServices(StorageService.getServices());
  }, [currentView]); // Reload when view changes to ensure freshness

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentView('dashboard');
  };

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState | 'logout', icon: any, label: string }) => (
    <button
      onClick={() => {
        if (view === 'logout') handleLogout();
        else setCurrentView(view as ViewState);
        setIsSidebarOpen(false);
      }}
      className={`w-full flex items-center space-x-3 px-6 py-4 transition-colors ${
        view !== 'logout' && currentView === view
          ? 'bg-green-700 text-white border-l-4 border-white' 
          : 'text-green-100 hover:bg-green-800 hover:text-white'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  // --- Feature Components ---

  const Dashboard = () => (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-green-50/50">
        <div className="bg-white p-8 rounded-full shadow-2xl mb-8 ring-4 ring-green-100">
          <div className="w-32 h-32 bg-gradient-to-tr from-green-500 to-green-700 rounded-full flex items-center justify-center text-white font-bold text-5xl shadow-inner">
            MAB
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-green-900 mb-4 leading-tight">
          MAB CAPS AND<br/>LAUNDRY SERVICES
        </h1>
        <p className="text-green-700 text-lg max-w-lg mx-auto mb-12">
          MAB CAPS SERVICES Tracking, Payment, and Customer Records
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
          <button 
            onClick={() => setCurrentView('form')}
            className="bg-green-600 hover:bg-green-700 text-white p-6 rounded-xl shadow-lg flex items-center justify-center space-x-4 transition-transform hover:-translate-y-1"
          >
            <FileText size={32} />
            <span className="text-xl font-bold">New Service Request</span>
          </button>
          <button 
             onClick={() => setCurrentView('history')}
             className="bg-white hover:bg-gray-50 text-green-800 border-2 border-green-600 p-6 rounded-xl shadow-lg flex items-center justify-center space-x-4 transition-transform hover:-translate-y-1"
          >
            <History size={32} />
            <span className="text-xl font-bold">View Service History</span>
          </button>
        </div>
      </div>
    </div>
  );

  const ServiceForm = () => {
    const [formData, setFormData] = useState({
      fullName: '',
      address: '',
      serviceType: 'Wanki Da Guga',
      customServiceType: '',
      unitCost: 0,
      numberOfUnits: 1,
      phoneNumber: '',
      paymentMethod: 'Cash' as 'Cash' | 'Transfer' | 'Card'
    });
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.fullName || !formData.unitCost) return;

      StorageService.saveService(formData);
      setShowSuccess(true);
      setFormData({
        fullName: '',
        address: '',
        serviceType: 'Wanki Da Guga',
        customServiceType: '',
        unitCost: 0,
        numberOfUnits: 1,
        phoneNumber: '',
        paymentMethod: 'Cash'
      });
    };

    return (
      <div className="p-6 max-w-4xl mx-auto relative">
        {showSuccess && <SuccessModal onOk={() => setShowSuccess(false)} />}
        
        <h2 className="text-3xl font-bold text-green-800 mb-6 flex items-center">
          <FileText className="mr-3" /> New Service Request
        </h2>
        <div className="bg-white rounded-xl shadow-xl p-8 border-t-4 border-green-600">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Customer Full Name</label>
              <input 
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                placeholder="e.g. Abba Damagum"
                value={formData.fullName}
                onChange={e => setFormData({...formData, fullName: e.target.value})}
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Address</label>
              <textarea 
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                placeholder="Customer Address"
                rows={3}
                value={formData.address}
                onChange={e => setFormData({...formData, address: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Service Type</label>
              <select 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                value={formData.serviceType}
                onChange={e => setFormData({...formData, serviceType: e.target.value})}
              >
                <option>Wanki Da Guga</option>
                <option>Wankin Hula</option>
                <option>Other</option>
              </select>
            </div>

            {formData.serviceType === 'Other' && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Specify Service</label>
                <input 
                  required
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  placeholder="e.g. Ironing Only"
                  value={formData.customServiceType}
                  onChange={e => setFormData({...formData, customServiceType: e.target.value})}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Unit Cost (NGN)</label>
              <input 
                type="number"
                required
                min="0"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                value={formData.unitCost || ''}
                onChange={e => setFormData({...formData, unitCost: Number(e.target.value)})}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Number of Units</label>
              <input 
                type="number"
                required
                min="1"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                value={formData.numberOfUnits}
                onChange={e => setFormData({...formData, numberOfUnits: Number(e.target.value)})}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
              <input 
                type="tel"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                placeholder="080..."
                value={formData.phoneNumber}
                onChange={e => setFormData({...formData, phoneNumber: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Payment Method</label>
              <select 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                value={formData.paymentMethod}
                onChange={e => setFormData({...formData, paymentMethod: e.target.value as any})}
              >
                <option>Cash</option>
                <option>Transfer</option>
                <option>Card</option>
              </select>
            </div>

            <div className="md:col-span-2 mt-4">
              <div className="bg-green-50 p-4 rounded-lg mb-6 flex justify-between items-center">
                 <span className="font-bold text-gray-700">Estimated Total:</span>
                 <span className="text-2xl font-bold text-green-700">₦{(formData.unitCost * formData.numberOfUnits).toLocaleString()}</span>
              </div>

              <button 
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-95"
              >
                Submit Service Request
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const ServiceHistory = () => {
    const [localServices, setLocalServices] = useState<ServiceRecord[]>([]);

    useEffect(() => {
      setLocalServices(StorageService.getServices());
    }, []);

    const handlePrintClick = (record: ServiceRecord) => {
      setPrintRecord(record);
      setShowPreview(true);
    };

    // Analytics Calculation
    const today = new Date().toLocaleDateString();
    const todaysRecords = localServices.filter(s => s.date.includes(today.split(',')[0])); // Rough date match

    const analytics: AnalyticsData = localServices.reduce((acc, curr) => ({
      totalWankiDaGuga: acc.totalWankiDaGuga + (curr.serviceType === 'Wanki Da Guga' ? 1 : 0),
      totalWankinHula: acc.totalWankinHula + (curr.serviceType === 'Wankin Hula' ? 1 : 0),
      totalOther: acc.totalOther + (curr.serviceType === 'Other' ? 1 : 0),
      totalRevenue: acc.totalRevenue + curr.totalAmount
    }), { totalWankiDaGuga: 0, totalWankinHula: 0, totalOther: 0, totalRevenue: 0 });

    const chartData = [
      { name: 'Wanki Da Guga', value: analytics.totalWankiDaGuga },
      { name: 'Wankin Hula', value: analytics.totalWankinHula },
      { name: 'Other', value: analytics.totalOther },
    ].filter(d => d.value > 0);

    const COLORS = ['#16a34a', '#15803d', '#86efac'];

    return (
      <div className="p-6 max-w-7xl mx-auto space-y-8">
        
        {/* Analytics Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-md border-l-4 border-green-500">
             <p className="text-gray-500 text-xs uppercase font-bold">Total Revenue</p>
             <p className="text-2xl font-bold text-green-800">₦{analytics.totalRevenue.toLocaleString()}</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-md border-l-4 border-green-400">
             <p className="text-gray-500 text-xs uppercase font-bold">Wanki Da Guga</p>
             <p className="text-2xl font-bold text-gray-800">{analytics.totalWankiDaGuga}</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-md border-l-4 border-green-300">
             <p className="text-gray-500 text-xs uppercase font-bold">Wankin Hula</p>
             <p className="text-2xl font-bold text-gray-800">{analytics.totalWankinHula}</p>
          </div>
           <div className="bg-white p-4 rounded-xl shadow-md border-l-4 border-gray-300">
             <p className="text-gray-500 text-xs uppercase font-bold">Other Services</p>
             <p className="text-2xl font-bold text-gray-800">{analytics.totalOther}</p>
          </div>
        </div>

        {/* Charts Section */}
        {chartData.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h3 className="font-bold text-gray-700 mb-4">Service Distribution (Bar)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical">
                     <CartesianGrid strokeDasharray="3 3" />
                     <XAxis type="number" />
                     <YAxis dataKey="name" type="category" width={100}/>
                     <Tooltip />
                     <Bar dataKey="value" fill="#16a34a" barSize={30} radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h3 className="font-bold text-gray-700 mb-4">Service Distribution (Pie)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* List Section */}
        <h2 className="text-2xl font-bold text-green-800 flex items-center">
          <History className="mr-3" /> Service History
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {localServices.map((record) => (
            <div key={record.id} className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col hover:shadow-xl transition-shadow">
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-gray-800">{record.fullName}</h3>
                    <p className="text-xs text-gray-500">{record.date}</p>
                  </div>
                  <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded-full">
                    {record.paymentMethod}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Service:</span>
                    <span className="font-medium text-gray-800">
                      {record.serviceType === 'Other' ? record.customServiceType : record.serviceType}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Units:</span>
                    <span className="font-medium text-gray-800">{record.numberOfUnits}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-100">
                    <span className="font-bold text-gray-700">Total:</span>
                    <span className="font-bold text-green-700 text-lg">₦{record.totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 border-t border-gray-100 flex space-x-3">
                <button 
                  onClick={() => handlePrintClick(record)}
                  className="flex-1 bg-gray-800 hover:bg-gray-900 text-white py-2 px-4 rounded-lg text-sm font-semibold flex items-center justify-center transition-colors"
                >
                  Print Slip / Save PDF
                </button>
              </div>
            </div>
          ))}
          {localServices.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-400">
              No service records found. Add a new service to get started.
            </div>
          )}
        </div>
      </div>
    );
  };

  // --- Render Logic ---

  if (isLoading) {
    return <LoadingScreen onComplete={() => setIsLoading(false)} />;
  }

  if (!isAuthenticated) {
    return <LoginScreen onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
      {/* Printable Area (Hidden unless printing via Window Print) */}
      <div id="printable-area">
        {printRecord && <ServiceSlip record={printRecord} />}
      </div>

      {/* Preview Modal */}
      {showPreview && printRecord && (
        <SlipPreviewModal 
          record={printRecord} 
          onClose={() => {
            setShowPreview(false);
            setPrintRecord(null);
          }} 
        />
      )}

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-gradient-to-b from-green-800 to-green-900 text-white transform transition-transform duration-300 shadow-2xl
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-green-700/50 text-center">
           <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg text-green-800 font-bold text-xl">
            MAB
          </div>
          <h2 className="font-bold text-lg leading-tight">MAB CAPS &<br/>LAUNDRY</h2>
        </div>
        
        <nav className="mt-6 space-y-2">
          <NavItem view="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem view="form" icon={FileText} label="New Service" />
          <NavItem view="history" icon={History} label="View Service History" />
          <div className="border-t border-green-700/50 my-4 pt-4">
            <NavItem view="logout" icon={LogOut} label="Exit App" />
          </div>
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 text-center text-green-400 text-xs">
          <p>v1.0.0</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative no-print">
        {/* Header */}
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6 lg:px-8">
          <button 
            className="lg:hidden text-gray-600 hover:text-green-700"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          
          <div className="flex items-center space-x-2 ml-auto lg:ml-0">
             <span className="hidden md:block text-sm text-gray-500 font-medium">Current User: </span>
             <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold">AbbaBukarBaba2025</span>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-0">
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'form' && <ServiceForm />}
          {currentView === 'history' && <ServiceHistory />}
          
          {/* Sticky Footer */}
          <footer className="bg-gray-200 text-gray-600 text-center text-xs py-4 mt-auto">
            © 2025 DEVELOPED BY SKYLINK INNOVATION HUB
          </footer>
        </div>
      </main>
    </div>
  );
}