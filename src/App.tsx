import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Users, 
  CreditCard, 
  Plus, 
  Trash2, 
  Edit2,
  Send, 
  CheckCircle, 
  XCircle, 
  Menu, 
  X,
  Phone,
  Mail,
  Info,
  ChevronRight,
  LayoutDashboard,
  Wifi,
  Wind,
  Bath,
  Bed,
  Coffee,
  Camera,
  Image as ImageIcon,
  Grid,
  Eye,
  Calendar,
  AlertTriangle,
  Bell,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Room, Customer, Payment } from './types';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'rooms' | 'customers' | 'payments' | 'gallery'>('dashboard');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Form States
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedCustomerForHistory, setSelectedCustomerForHistory] = useState<Customer | null>(null);
  const [showRoomHistoryModal, setShowRoomHistoryModal] = useState(false);
  const [selectedRoomForHistory, setSelectedRoomForHistory] = useState<Room | null>(null);
  const [roomHistory, setRoomHistory] = useState<any[]>([]);
  
  // Confirmation & Notification States
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmData, setConfirmData] = useState<{ title: string, message: string, onConfirm: () => void } | null>(null);
  const [notifications, setNotifications] = useState<{ id: number, message: string, type: 'success' | 'error' }[]>([]);

  const [newRoom, setNewRoom] = useState<Partial<Room>>({ type: 'Kos', status: 'Available', facilities: '' });
  const [editingRoomId, setEditingRoomId] = useState<number | null>(null);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [newCustomer, setNewCustomer] = useState<Partial<Customer>>({});
  const [newPayment, setNewPayment] = useState<Partial<Payment>>({ date: new Date().toISOString().split('T')[0] });

  const facilityOptions = [
    { id: 'ac', label: 'AC', icon: Wind },
    { id: 'km', label: 'KM Dalam', icon: Bath },
    { id: 'wifi', label: 'WiFi', icon: Wifi },
    { id: 'bed', label: 'Kasur', icon: Bed },
    { id: 'cupboard', label: 'Lemari', icon: Coffee },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [roomsRes, customersRes, paymentsRes] = await Promise.all([
        fetch('/api/rooms'),
        fetch('/api/customers'),
        fetch('/api/payments')
      ]);
      setRooms(await roomsRes.json());
      setCustomers(await customersRes.json());
      setPayments(await paymentsRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
      addNotification('Gagal mengambil data', 'error');
    }
  };

  const addNotification = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  const confirmAction = (title: string, message: string, onConfirm: () => void) => {
    setConfirmData({ title, message, onConfirm });
    setShowConfirmModal(true);
  };

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const roomData = {
      ...newRoom,
      facilities: selectedFacilities.join(',')
    };
    
    try {
      if (editingRoomId) {
        await fetch(`/api/rooms/${editingRoomId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(roomData)
        });
        addNotification('Kamar berhasil diperbarui');
      } else {
        await fetch('/api/rooms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(roomData)
        });
        addNotification('Kamar baru berhasil ditambahkan');
      }
      
      setShowRoomModal(false);
      setEditingRoomId(null);
      setNewRoom({ type: 'Kos', status: 'Available', facilities: '' });
      setSelectedFacilities([]);
      fetchData();
    } catch (error) {
      addNotification('Terjadi kesalahan saat menyimpan kamar', 'error');
    }
  };

  const handleEditRoom = (room: Room) => {
    setEditingRoomId(room.id);
    setNewRoom({
      name: room.name,
      type: room.type,
      price: room.price,
      description: room.description,
      status: room.status,
      image_url: room.image_url,
      facilities: room.facilities
    });
    setSelectedFacilities(room.facilities ? room.facilities.split(',') : []);
    setShowRoomModal(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewRoom({ ...newRoom, image_url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCustomerFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'ktp_photo' | 'customer_photo' | 'kk_photo') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewCustomer({ ...newCustomer, [field]: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomer)
      });
      setShowCustomerModal(false);
      setNewCustomer({});
      addNotification('Pelanggan berhasil ditambahkan');
      fetchData();
    } catch (error) {
      addNotification('Gagal menambahkan pelanggan', 'error');
    }
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPayment)
      });
      setShowPaymentModal(false);
      setNewPayment({ date: new Date().toISOString().split('T')[0] });
      addNotification('Pembayaran berhasil dicatat');
      fetchData();
    } catch (error) {
      addNotification('Gagal mencatat pembayaran', 'error');
    }
  };

  const sendWA = (phone: string, message: string) => {
    const encodedMsg = encodeURIComponent(message);
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const finalPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;
    window.open(`https://wa.me/${finalPhone}?text=${encodedMsg}`, '_blank');
  };

  const sendInvoice = (payment: Payment) => {
    const msg = `Halo ${payment.customer_name},\n\nIni adalah tagihan sewa Anda sebesar ${formatCurrency(payment.amount)}.\nTanggal: ${payment.date}\nKeterangan: ${payment.notes || '-'}\n\nMohon segera melakukan pembayaran. Terima kasih.`;
    sendWA(payment.customer_phone || '', msg);
  };

  const sendReceipt = (payment: Payment) => {
    const msg = `Halo ${payment.customer_name},\n\nTerima kasih! Pembayaran sewa Anda sebesar ${formatCurrency(payment.amount)} telah kami terima pada tanggal ${payment.date}.\nKeterangan: ${payment.notes || '-'}\n\nSemoga hari Anda menyenangkan!`;
    sendWA(payment.customer_phone || '', msg);
  };

  const deleteRoom = async (id: number) => {
    confirmAction(
      'Hapus Kamar?',
      'Tindakan ini tidak dapat dibatalkan. Data kamar akan dihapus secara permanen.',
      async () => {
        try {
          await fetch(`/api/rooms/${id}`, { method: 'DELETE' });
          addNotification('Kamar berhasil dihapus');
          fetchData();
        } catch (error) {
          addNotification('Gagal menghapus kamar', 'error');
        }
      }
    );
  };

  const deleteCustomer = async (id: number) => {
    confirmAction(
      'Hapus Pelanggan?',
      'Tindakan ini akan menghapus data pelanggan secara permanen. Unit yang ditempati akan menjadi tersedia kembali.',
      async () => {
        try {
          await fetch(`/api/customers/${id}`, { method: 'DELETE' });
          addNotification('Pelanggan berhasil dihapus');
          fetchData();
        } catch (error) {
          addNotification('Gagal menghapus pelanggan', 'error');
        }
      }
    );
  };

  const togglePaymentStatus = async (payment: Payment) => {
    const newStatus = payment.status === 'Paid' ? 'Pending' : 'Paid';
    try {
      await fetch(`/api/payments/${payment.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      addNotification(`Status pembayaran diubah menjadi ${newStatus}`);
      fetchData();
    } catch (error) {
      addNotification('Gagal mengubah status pembayaran', 'error');
    }
  };

  const deletePayment = async (id: number) => {
    confirmAction(
      'Hapus Riwayat Pembayaran?',
      'Tindakan ini akan menghapus catatan pembayaran ini secara permanen.',
      async () => {
        try {
          await fetch(`/api/payments/${id}`, { method: 'DELETE' });
          addNotification('Riwayat pembayaran berhasil dihapus');
          fetchData();
        } catch (error) {
          addNotification('Gagal menghapus riwayat pembayaran', 'error');
        }
      }
    );
  };

  const fetchRoomHistory = async (room: Room) => {
    try {
      const res = await fetch(`/api/rooms/${room.id}/history`);
      const data = await res.json();
      setRoomHistory(data);
      setSelectedRoomForHistory(room);
      setShowRoomHistoryModal(true);
    } catch (error) {
      addNotification('Gagal mengambil riwayat kamar', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans text-slate-900">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen z-20"
      >
        <div className="p-6 flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <Home className="text-white w-6 h-6" />
          </div>
          {isSidebarOpen && <span className="font-bold text-xl tracking-tight whitespace-nowrap">SewaKu</span>}
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'rooms', icon: Home, label: 'Kamar & Unit' },
            { id: 'gallery', icon: Eye, label: 'Tampilan Rumah' },
            { id: 'customers', icon: Users, label: 'Pelanggan' },
            { id: 'payments', icon: CreditCard, label: 'Pembayaran' },
          ].map((item, idx) => (
            <button
              key={`nav-${item.id}-${idx}`}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                activeTab === item.id 
                  ? 'bg-emerald-50 text-emerald-700 font-semibold' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {isSidebarOpen && <span className="whitespace-nowrap">{item.label}</span>}
            </button>
          ))}
        </nav>

        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-4 border-t border-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600"
        >
          {isSidebarOpen ? <ChevronRight className="rotate-180" /> : <ChevronRight />}
        </button>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              {activeTab === 'dashboard' && 'Ringkasan Properti'}
              {activeTab === 'rooms' && 'Manajemen Kamar'}
              {activeTab === 'gallery' && 'Katalog Properti'}
              {activeTab === 'customers' && 'Data Pelanggan'}
              {activeTab === 'payments' && 'Riwayat Pembayaran'}
            </h1>
            <p className="text-slate-500 mt-1">Kelola penyewaan Anda dengan mudah dan cepat.</p>
          </div>
          
          <div className="flex gap-3">
            {activeTab === 'rooms' && (
              <button 
                onClick={() => setShowRoomModal(true)}
                className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <Plus className="w-5 h-5" /> Tambah Kamar
              </button>
            )}
            {activeTab === 'customers' && (
              <button 
                onClick={() => setShowCustomerModal(true)}
                className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <Plus className="w-5 h-5" /> Tambah Pelanggan
              </button>
            )}
            {activeTab === 'payments' && (
              <button 
                onClick={() => setShowPaymentModal(true)}
                className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <Plus className="w-5 h-5" /> Catat Pembayaran
              </button>
            )}
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                    <Home className="w-6 h-6" />
                  </div>
                  <span className="text-slate-500 font-medium">Total Unit</span>
                </div>
                <div className="text-4xl font-bold">{rooms.length}</div>
                <div className="mt-2 text-sm text-slate-400">
                  {rooms.filter(r => r.status === 'Available').length} Tersedia
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                    <Users className="w-6 h-6" />
                  </div>
                  <span className="text-slate-500 font-medium">Pelanggan Aktif</span>
                </div>
                <div className="text-4xl font-bold">{customers.length}</div>
                <div className="mt-2 text-sm text-slate-400">Menempati unit</div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <span className="text-slate-500 font-medium">Pendapatan Bulan Ini</span>
                </div>
                <div className="text-4xl font-bold">
                  {formatCurrency(payments.reduce((acc, curr) => acc + curr.amount, 0))}
                </div>
                <div className="mt-2 text-sm text-slate-400">Total transaksi tercatat</div>
              </div>

              <div className="md:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-bold text-lg">Aktivitas Terakhir</h3>
                </div>
                <div className="divide-y divide-slate-50">
                  {payments.slice(-5).reverse().map((p, idx) => (
                    <div key={`dash-pay-${p.id}-${idx}`} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500">
                          <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-semibold">{p.customer_name}</div>
                          <div className="text-sm text-slate-400">{p.date}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-emerald-600">+{formatCurrency(p.amount)}</div>
                        <div className="text-xs text-slate-400">{p.notes}</div>
                      </div>
                    </div>
                  ))}
                  {payments.length === 0 && (
                    <div className="p-10 text-center text-slate-400">Belum ada aktivitas pembayaran.</div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'rooms' && (
            <motion.div 
              key="rooms"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {rooms.map((room, idx) => (
                <div key={`room-card-${room.id}-${idx}`} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col group">
                  <div className="h-48 bg-slate-100 relative overflow-hidden">
                    <img 
                      src={room.image_url || `https://picsum.photos/seed/room-${room.id}/400/300`} 
                      alt={room.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm ${
                      room.status === 'Available' ? 'bg-emerald-500 text-white' : 'bg-slate-500 text-white'
                    }`}>
                      {room.status === 'Available' ? 'Tersedia' : 'Terisi'}
                    </div>
                  </div>
                  <div className="p-6 flex-1">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded">{room.type}</span>
                        <h3 className="text-xl font-bold mt-1">{room.name}</h3>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-slate-900">{formatCurrency(room.price)}</div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">per bulan</div>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {room.facilities && Array.from(new Set(room.facilities.split(',').map(f => f.trim()))).filter(Boolean).map(f => {
                        const option = facilityOptions.find(opt => opt.id === f);
                        if (!option) return null;
                        return (
                          <div key={`room-${room.id}-fac-${f}`} className="flex items-center gap-1 text-[10px] bg-slate-50 text-slate-600 px-2 py-1 rounded-md border border-slate-100">
                            <option.icon className="w-3 h-3" />
                            {option.label}
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-slate-500 text-sm line-clamp-2 mb-4 leading-relaxed">{room.description || 'Tidak ada deskripsi.'}</p>
                    
                    <div className="flex gap-2 mt-auto pt-4 border-t border-slate-50">
                      <button 
                        onClick={() => fetchRoomHistory(room)}
                        className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all"
                        title="Riwayat Sewa"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleEditRoom(room)}
                        className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                        title="Edit Kamar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteRoom(room.id)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all ml-auto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {rooms.length === 0 && (
                <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-slate-300 text-slate-400">
                  <Home className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Belum ada data kamar. Silakan tambah kamar baru.</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'gallery' && (
            <motion.div 
              key="gallery"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-12"
            >
              <div className="relative h-[400px] rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="https://picsum.photos/seed/house/1200/600" 
                  className="w-full h-full object-cover"
                  alt="Rumah View"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-12">
                  <h2 className="text-5xl font-bold text-white mb-4">Hunian Nyaman & Strategis</h2>
                  <p className="text-white/80 text-xl max-w-2xl">Temukan berbagai pilihan kamar, kos, dan kontrakan terbaik untuk kebutuhan tempat tinggal Anda.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {rooms.filter(r => r.status === 'Available').map((room, idx) => (
                  <div key={`gal-card-${room.id}-${idx}`} className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-slate-100 flex flex-col group">
                    <div className="h-64 relative overflow-hidden">
                      <img 
                        src={room.image_url || `https://picsum.photos/seed/room-${room.id}/400/300`} 
                        alt={room.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-6 left-6">
                        <span className="bg-white/90 backdrop-blur-md text-emerald-700 px-4 py-1.5 rounded-full text-xs font-bold shadow-sm uppercase tracking-widest">
                          {room.type}
                        </span>
                      </div>
                    </div>
                    <div className="p-8 flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-2xl font-bold text-slate-900">{room.name}</h3>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-emerald-600">{formatCurrency(room.price)}</div>
                          <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">per bulan</div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 mb-6">
                        {room.facilities && Array.from(new Set(room.facilities.split(',').map(f => f.trim()))).filter(Boolean).map(f => {
                          const option = facilityOptions.find(opt => opt.id === f);
                          if (!option) return null;
                          return (
                            <div key={`gal-${room.id}-fac-${f}`} className="flex items-center gap-2 text-xs bg-slate-50 text-slate-600 px-3 py-1.5 rounded-full border border-slate-100">
                              <option.icon className="w-3.5 h-3.5" />
                              {option.label}
                            </div>
                          );
                        })}
                      </div>

                      <p className="text-slate-500 text-sm leading-relaxed mb-8">{room.description || 'Hunian nyaman dengan fasilitas lengkap siap huni.'}</p>
                      
                      <button 
                        onClick={() => setActiveTab('customers')}
                        className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 mt-auto"
                      >
                        Pesan Sekarang <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'customers' && (
            <motion.div 
              key="customers"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
            >
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-widest">
                    <th className="px-6 py-4">Nama Pelanggan</th>
                    <th className="px-6 py-4">Kontak</th>
                    <th className="px-6 py-4">Unit / Kamar</th>
                    <th className="px-6 py-4">Tgl Gabung</th>
                    <th className="px-6 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers.map((c, idx) => (
                    <tr key={`cust-row-${c.id}-${idx}`} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden border border-slate-200 flex-shrink-0">
                            {c.customer_photo ? (
                              <img src={c.customer_photo} className="w-full h-full object-cover" alt={c.name} />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-300">
                                <Users className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">{c.name}</div>
                            <div className="text-xs text-slate-400">{c.email || '-'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-600">
                          <Phone className="w-4 h-4" />
                          <span>{c.phone}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold">
                          {c.room_name || 'Belum ada unit'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm">{c.join_date}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button 
                          onClick={() => {
                            setSelectedCustomerForHistory(c);
                            setShowHistoryModal(true);
                          }}
                          title="Detail & Riwayat"
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => sendWA(c.phone, `Halo ${c.name}, apa kabar?`)}
                          title="Kirim Pesan WA"
                          className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => deleteCustomer(c.id)}
                          title="Hapus Pelanggan"
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {customers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-20 text-center text-slate-400">
                        Belum ada data pelanggan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </motion.div>
          )}

          {activeTab === 'payments' && (
            <motion.div 
              key="payments"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {payments.map((p, idx) => (
                <div key={`pay-card-${p.id}-${idx}`} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 flex flex-col hover:shadow-md transition-all group">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                        <Users className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 text-lg">{p.customer_name}</div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest flex items-center gap-1.5">
                          <Calendar className="w-3 h-3" /> {p.date}
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => togglePaymentStatus(p)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-sm ${
                        p.status === 'Paid' 
                          ? 'bg-emerald-500 text-white' 
                          : 'bg-orange-500 text-white'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                      {p.status || 'Pending'}
                    </button>
                  </div>

                  <div className="mb-8 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Jumlah Bayar</div>
                    <div className="text-3xl font-black text-emerald-600">{formatCurrency(p.amount)}</div>
                    <div className="text-sm text-slate-500 mt-3 italic line-clamp-2">"{p.notes || 'Pembayaran sewa'}"</div>
                  </div>

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => deletePayment(p.id)}
                        title="Hapus Riwayat"
                        className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => sendInvoice(p)}
                        title="Kirim Tagihan"
                        className="p-2.5 text-orange-600 hover:bg-orange-50 rounded-xl transition-all border border-transparent hover:border-orange-100"
                      >
                        <Info className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => sendReceipt(p)}
                        title="Kirim Struk"
                        className="p-2.5 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all border border-transparent hover:border-emerald-100"
                      >
                        <CheckCircle className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {payments.length === 0 && (
                <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-slate-300 text-slate-400">
                  <CreditCard className="w-16 h-16 mx-auto mb-4 opacity-10" />
                  <p className="font-medium">Belum ada riwayat pembayaran.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showRoomModal && (
          <div key="modal-room" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">{editingRoomId ? 'Edit Kamar' : 'Tambah Kamar Baru'}</h2>
                <button 
                  onClick={() => {
                    setShowRoomModal(false);
                    setEditingRoomId(null);
                    setNewRoom({ type: 'Kos', status: 'Available', facilities: '' });
                    setSelectedFacilities([]);
                  }} 
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleAddRoom} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Nama / Nomor Kamar</label>
                    <input 
                      required
                      type="text" 
                      value={newRoom.name || ''}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="Contoh: Kamar A1"
                      onChange={e => setNewRoom({...newRoom, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Tipe</label>
                    <select 
                      value={newRoom.type || 'Kos'}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      onChange={e => setNewRoom({...newRoom, type: e.target.value as any})}
                    >
                      <option value="Kos">Kos</option>
                      <option value="Kontrakan">Kontrakan</option>
                      <option value="Kamar">Kamar</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Harga / Bulan</label>
                    <input 
                      required
                      type="number" 
                      value={newRoom.price || ''}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="Contoh: 1500000"
                      onChange={e => setNewRoom({...newRoom, price: parseInt(e.target.value)})}
                    />
                  </div>
                </div>

                {editingRoomId && (
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Status</label>
                    <select 
                      value={newRoom.status || 'Available'}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      onChange={e => setNewRoom({...newRoom, status: e.target.value as any})}
                    >
                      <option value="Available">Tersedia</option>
                      <option value="Occupied">Terisi</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-3">Fasilitas</label>
                  <div className="grid grid-cols-2 gap-3">
                    {facilityOptions.map((opt, idx) => (
                      <label key={`fac-opt-${opt.id}-${idx}`} className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                        <input 
                          type="checkbox" 
                          className="w-5 h-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                          checked={selectedFacilities.includes(opt.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedFacilities([...selectedFacilities, opt.id]);
                            } else {
                              setSelectedFacilities(selectedFacilities.filter(f => f !== opt.id));
                            }
                          }}
                        />
                        <div className="flex items-center gap-2">
                          <opt.icon className="w-4 h-4 text-slate-400" />
                          <span className="text-sm font-medium text-slate-600">{opt.label}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Foto Kamar</label>
                  <div className="relative h-32 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer overflow-hidden">
                    {newRoom.image_url ? (
                      <img src={newRoom.image_url} className="w-full h-full object-cover" alt="Preview" />
                    ) : (
                      <>
                        <Camera className="w-8 h-8 text-slate-300 mb-2" />
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Upload Foto</span>
                      </>
                    )}
                    <input 
                      type="file" 
                      accept="image/*"
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      onChange={handleImageUpload}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Deskripsi</label>
                  <textarea 
                    value={newRoom.description || ''}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none h-24"
                    placeholder="Fasilitas tambahan, ukuran, dll."
                    onChange={e => setNewRoom({...newRoom, description: e.target.value})}
                  ></textarea>
                </div>
                <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200">
                  {editingRoomId ? 'Update Kamar' : 'Simpan Kamar'}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {showCustomerModal && (
          <div key="modal-customer" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-xl shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Tambah Pelanggan</h2>
                <button onClick={() => setShowCustomerModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleAddCustomer} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Nama Lengkap</label>
                  <input 
                    required
                    type="text" 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Nomor WhatsApp</label>
                    <input 
                      required
                      type="text" 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="0812..."
                      onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">NIK (Sesuai KTP)</label>
                    <input 
                      required
                      type="text" 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="16 digit NIK"
                      onChange={e => setNewCustomer({...newCustomer, nik: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Email (Opsional)</label>
                    <input 
                      type="email" 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="email@example.com"
                      onChange={e => setNewCustomer({...newCustomer, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Kontak Darurat</label>
                    <input 
                      required
                      type="text" 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="Nama & No. Telp"
                      onChange={e => setNewCustomer({...newCustomer, emergency_contact: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Alamat Asal (Sesuai KTP)</label>
                  <textarea 
                    required
                    rows={2}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                    placeholder="Alamat lengkap..."
                    onChange={e => setNewCustomer({...newCustomer, address: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Pilih Kamar</label>
                  <select 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    onChange={e => setNewCustomer({...newCustomer, room_id: parseInt(e.target.value)})}
                  >
                    <option value="">Pilih Kamar</option>
                    {rooms.filter(r => r.status === 'Available').map((r, idx) => (
                      <option key={`room-opt-${r.id}-${idx}`} value={r.id}>{r.name} - {formatCurrency(r.price)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Tanggal Gabung</label>
                  <input 
                    required
                    type="date" 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    onChange={e => setNewCustomer({...newCustomer, join_date: e.target.value})}
                  />
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className="font-bold text-sm text-slate-900">Dokumen Pelanggan</h3>
                  
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Foto KTP</label>
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 bg-slate-100 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                          {newCustomer.ktp_photo ? (
                            <img src={newCustomer.ktp_photo} className="w-full h-full object-cover" alt="KTP" />
                          ) : (
                            <Camera className="w-6 h-6 text-slate-300" />
                          )}
                        </div>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                          onChange={e => handleCustomerFileUpload(e, 'ktp_photo')}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Foto Pelanggan</label>
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 bg-slate-100 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                          {newCustomer.customer_photo ? (
                            <img src={newCustomer.customer_photo} className="w-full h-full object-cover" alt="Customer" />
                          ) : (
                            <Users className="w-6 h-6 text-slate-300" />
                          )}
                        </div>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                          onChange={e => handleCustomerFileUpload(e, 'customer_photo')}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Foto KK (Opsional)</label>
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 bg-slate-100 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                          {newCustomer.kk_photo ? (
                            <img src={newCustomer.kk_photo} className="w-full h-full object-cover" alt="KK" />
                          ) : (
                            <ImageIcon className="w-6 h-6 text-slate-300" />
                          )}
                        </div>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                          onChange={e => handleCustomerFileUpload(e, 'kk_photo')}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 mt-6">
                  Simpan Pelanggan
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {showPaymentModal && (
          <div key="modal-payment" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Catat Pembayaran</h2>
                <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleAddPayment} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Pilih Pelanggan</label>
                  <select 
                    required
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    onChange={e => {
                      const customer = customers.find(c => c.id === parseInt(e.target.value));
                      const room = rooms.find(r => r.id === customer?.room_id);
                      setNewPayment({
                        ...newPayment, 
                        customer_id: parseInt(e.target.value),
                        amount: room?.price || 0
                      });
                    }}
                  >
                    <option value="">Pilih Pelanggan</option>
                    {customers.map((c, idx) => (
                      <option key={`cust-opt-${c.id}-${idx}`} value={c.id}>{c.name} ({c.room_name})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Jumlah Bayar</label>
                  <input 
                    required
                    type="number" 
                    value={newPayment.amount || ''}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    onChange={e => setNewPayment({...newPayment, amount: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Tanggal Bayar</label>
                  <input 
                    required
                    type="date" 
                    value={newPayment.date}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    onChange={e => setNewPayment({...newPayment, date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Keterangan</label>
                  <input 
                    type="text" 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    placeholder="Contoh: Sewa Maret 2024"
                    onChange={e => setNewPayment({...newPayment, notes: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Status Awal</label>
                  <select 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                    onChange={e => setNewPayment({...newPayment, status: e.target.value as any})}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Lunas (Paid)</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200">
                  Simpan Pembayaran
                </button>
              </form>
            </motion.div>
          </div>
        )}

          {showRoomHistoryModal && selectedRoomForHistory && (
            <div key="modal-room-history" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl"
              >
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold">Riwayat Sewa</h2>
                    <p className="text-slate-500 font-medium">{selectedRoomForHistory.name} - {selectedRoomForHistory.type}</p>
                  </div>
                  <button onClick={() => setShowRoomHistoryModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                  {roomHistory.length > 0 ? (
                    roomHistory.map((h, idx) => (
                      <div key={`room-hist-${h.id}-${idx}`} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                        <div>
                          <div className="font-bold text-slate-900">{h.customer_name}</div>
                          <div className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                            <Phone className="w-3 h-3" /> {h.customer_phone}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">Periode</div>
                          <div className="text-sm font-medium text-slate-600">
                            {h.start_date} s/d {h.end_date || 'Sekarang'}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-12 text-center text-slate-400 italic bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                      Belum ada riwayat penyewa untuk kamar ini.
                    </div>
                  )}
                </div>
                
                <button 
                  onClick={() => setShowRoomHistoryModal(false)}
                  className="mt-8 w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all"
                >
                  Tutup
                </button>
              </motion.div>
            </div>
          )}

          {showHistoryModal && selectedCustomerForHistory && (
          <div key="modal-history" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-4xl shadow-2xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Detail & Riwayat Pelanggan</h2>
                  <p className="text-slate-500">{selectedCustomerForHistory.name}</p>
                </div>
                <button onClick={() => setShowHistoryModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 space-y-8">
                {/* Info Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
                      <Home className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Kamar</div>
                      <div className="font-bold text-slate-900">{selectedCustomerForHistory.room_name}</div>
                    </div>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Telepon</div>
                      <div className="font-bold text-slate-900">{selectedCustomerForHistory.phone}</div>
                    </div>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-orange-600 shadow-sm">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Email</div>
                      <div className="font-bold text-slate-900 truncate max-w-[120px]">{selectedCustomerForHistory.email || '-'}</div>
                    </div>
                  </div>
                </div>

                {/* Personal Details & Documents */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                      <Info className="w-4 h-4 text-emerald-600" /> Informasi Pribadi
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">NIK</div>
                        <div className="text-slate-900 font-medium">{selectedCustomerForHistory.nik || '-'}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Kontak Darurat</div>
                        <div className="text-slate-900 font-medium">{selectedCustomerForHistory.emergency_contact || '-'}</div>
                      </div>
                      <div className="md:col-span-2">
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Alamat Asal</div>
                        <div className="text-slate-900 text-sm leading-relaxed">{selectedCustomerForHistory.address || '-'}</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                      <ImageIcon className="w-4 h-4 text-emerald-600" /> Dokumen Terlampir
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { field: 'ktp_photo', label: 'KTP' },
                        { field: 'customer_photo', label: 'PELANGGAN' },
                        { field: 'kk_photo', label: 'KK' }
                      ].map((item) => (
                        <div key={item.field} className="space-y-1.5">
                          <div className="text-[8px] text-slate-400 uppercase font-bold text-center tracking-widest">
                            {item.label}
                          </div>
                          <div className="aspect-[3/4] bg-slate-100 rounded-xl overflow-hidden border border-slate-200 group relative shadow-sm">
                            {selectedCustomerForHistory[item.field as keyof Customer] ? (
                              <>
                                <img 
                                  src={selectedCustomerForHistory[item.field as keyof Customer] as string} 
                                  className="w-full h-full object-cover" 
                                  alt={item.label} 
                                />
                                <button 
                                  onClick={() => window.open(selectedCustomerForHistory[item.field as keyof Customer] as string, '_blank')}
                                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                                >
                                  <Eye className="w-5 h-5" />
                                </button>
                              </>
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-1">
                                <ImageIcon className="w-5 h-5" />
                                <span className="text-[8px] font-bold">TIDAK ADA</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Payment History */}
                <div className="space-y-4">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
                    <CreditCard className="w-4 h-4 text-emerald-600" /> Riwayat Pembayaran
                  </h3>
                  <div className="space-y-3">
                    {payments.filter(p => p.customer_id === selectedCustomerForHistory.id).length > 0 ? (
                      payments.filter(p => p.customer_id === selectedCustomerForHistory.id).reverse().map((p, idx) => (
                        <div key={`hist-pay-${p.id}-${idx}`} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center hover:bg-white transition-colors">
                          <div>
                            <div className="font-bold text-slate-900">{formatCurrency(p.amount)}</div>
                            <div className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                              <Calendar className="w-3 h-3" /> {p.date}
                            </div>
                            <div className="text-sm text-slate-600 mt-1">{p.notes || 'Pembayaran sewa'}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              p.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
                            }`}>
                              {p.status}
                            </div>
                            <button 
                              onClick={() => deletePayment(p.id)}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                              title="Hapus Riwayat"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-12 text-center text-slate-400 italic bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                        Belum ada riwayat pembayaran untuk pelanggan ini.
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <button 
                onClick={() => setShowHistoryModal(false)}
                className="mt-6 w-full bg-slate-100 text-slate-600 py-3 rounded-xl font-bold hover:bg-slate-200 transition-all"
              >
                Tutup
              </button>
            </motion.div>
          </div>
        )}

        {/* Confirmation Modal */}
        {showConfirmModal && confirmData && (
          <div key="modal-confirm" className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold mb-2">{confirmData.title}</h2>
              <p className="text-slate-500 mb-8">{confirmData.message}</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                >
                  Batal
                </button>
                <button 
                  onClick={() => {
                    confirmData.onConfirm();
                    setShowConfirmModal(false);
                  }}
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-200"
                >
                  Hapus
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Notifications */}
        <div className="fixed bottom-8 right-8 z-[70] space-y-3 pointer-events-none">
          <AnimatePresence>
            {notifications.map((n, idx) => (
              <motion.div 
                key={`notif-${n.id}-${idx}`}
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 100, opacity: 0 }}
                className={`p-4 rounded-2xl shadow-xl flex items-center gap-3 pointer-events-auto min-w-[280px] ${
                  n.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                }`}
              >
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  {n.type === 'success' ? <Check className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                </div>
                <span className="font-semibold">{n.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </AnimatePresence>
    </div>
  );
}
