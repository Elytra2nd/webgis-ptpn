import React, { useState, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Search, 
  MapPin, 
  Trees, 
  MoreVertical,
  X,
  Check,
  AlertCircle,
  Eye,
  BadgeCheck,
  Activity,
  Calendar,
  Navigation
} from 'lucide-react';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/Components/ui/alert-dialog';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { cn } from '@/lib/utils';

interface Kebun {
  id: number;
  nama_kebun: string;
  provinsi_id: number;
  komoditas_id: number;
  luas_ha: number;
  latitude: number;
  longitude: number;
  status: string;
  provinsi: { id: number; nama_provinsi: string };
  komoditas: { id: number; nama_komoditas: string };
}

interface Props {
  kebuns: Kebun[];
  provinsis: { id: number; nama_provinsi: string }[];
  komoditas: { id: number; nama_komoditas: string }[];
}

// Marker Icon Fix for Leaflet
const customIcon = L.divIcon({
  html: `<div class="text-emerald-500"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor" stroke="white" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3" fill="white"></circle></svg></div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

function MapPicker({ lat, lng, onChange }: { lat: number, lng: number, onChange: (lat: number, lng: number) => void }) {
  function LocationMarker() {
    useMapEvents({
      click(e) {
        onChange(e.latlng.lat, e.latlng.lng);
      },
    });

    return lat && lng ? (
      <Marker position={[lat, lng]} icon={customIcon} />
    ) : null;
  }

  return (
    <div className="h-64 w-full overflow-hidden rounded-xl border border-slate-200">
      <MapContainer center={[lat || -0.2787, lng || 114.3831]} zoom={lat ? 13 : 5} className="h-full w-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <LocationMarker />
      </MapContainer>
    </div>
  );
}

export default function Index({ kebuns, provinsis, komoditas }: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [viewingKebun, setViewingKebun] = useState<Kebun | null>(null);
  const [editingKebun, setEditingKebun] = useState<Kebun | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProvinsi, setFilterProvinsi] = useState<string>('all');
  const [filterKomoditas, setFilterKomoditas] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const { data, setData, post, put, delete: destroy, processing, errors, reset, clearErrors } = useForm({
    nama_kebun: '',
    provinsi_id: '',
    komoditas_id: '',
    luas_ha: '',
    latitude: '',
    longitude: '',
    status: 'Aktif',
  });

  const openAddModal = () => {
    setEditingKebun(null);
    reset();
    clearErrors();
    setIsModalOpen(true);
  };

  const openEditModal = (kebun: Kebun) => {
    setEditingKebun(kebun);
    setData({
      nama_kebun: kebun.nama_kebun,
      provinsi_id: String(kebun.provinsi_id),
      komoditas_id: String(kebun.komoditas_id),
      luas_ha: String(kebun.luas_ha),
      latitude: String(kebun.latitude),
      longitude: String(kebun.longitude),
      status: kebun.status,
    });
    clearErrors();
    setIsModalOpen(true);
  };

  const openDetailModal = (kebun: Kebun) => {
    setViewingKebun(kebun);
    setIsDetailOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsDetailOpen(false);
    reset();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingKebun) {
      put(route('kebun.update', editingKebun.id), {
        onSuccess: () => closeModal(),
      });
    } else {
      post(route('kebun.store'), {
        onSuccess: () => closeModal(),
      });
    }
  };

  const handleDelete = (id: number) => {
    destroy(route('kebun.destroy', id));
  };

  const filteredKebuns = kebuns.filter(k => {
    const matchesSearch = k.nama_kebun.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         k.provinsi.nama_provinsi.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesProvinsi = filterProvinsi === 'all' || String(k.provinsi_id) === filterProvinsi;
    const matchesKomoditas = filterKomoditas === 'all' || String(k.komoditas_id) === filterKomoditas;
    const matchesStatus = filterStatus === 'all' || k.status === filterStatus;

    return matchesSearch && matchesProvinsi && matchesKomoditas && matchesStatus;
  });

  return (
    <AuthenticatedLayout
      header={
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Manajemen Data Kebun</h2>
            <p className="text-xs text-slate-500">Kelola informasi detail unit kebun dan lokasi spasialnya</p>
          </div>
          <Button onClick={openAddModal} className="bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200">
            <Plus size={18} className="mr-2" /> Tambah Kebun
          </Button>
        </div>
      }
    >
      <Head title="Manajemen Kebun" />

      <div className="py-8 px-4 sm:px-6 lg:px-8">
        {/* Toolbar & Filters */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:w-96">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Cari kebun..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 w-full rounded-xl border-slate-200 bg-white pl-10 text-sm focus:border-emerald-500 focus:ring-emerald-500/20 transition-all shadow-sm"
              />
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              <select 
                value={filterProvinsi}
                onChange={(e) => setFilterProvinsi(e.target.value)}
                className="h-11 rounded-xl border-slate-200 bg-white text-xs font-medium text-slate-600 focus:border-emerald-500 focus:ring-emerald-500/20 shadow-sm min-w-[140px]"
              >
                <option value="all">Semua Provinsi</option>
                {provinsis.map(p => <option key={p.id} value={p.id}>{p.nama_provinsi}</option>)}
              </select>

              <select 
                value={filterKomoditas}
                onChange={(e) => setFilterKomoditas(e.target.value)}
                className="h-11 rounded-xl border-slate-200 bg-white text-xs font-medium text-slate-600 focus:border-emerald-500 focus:ring-emerald-500/20 shadow-sm min-w-[140px]"
              >
                <option value="all">Semua Komoditas</option>
                {komoditas.map(k => <option key={k.id} value={k.id}>{k.nama_komoditas}</option>)}
              </select>

              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="h-11 rounded-xl border-slate-200 bg-white text-xs font-medium text-slate-600 focus:border-emerald-500 focus:ring-emerald-500/20 shadow-sm min-w-[120px]"
              >
                <option value="all">Semua Status</option>
                <option value="Aktif">Aktif</option>
                <option value="Tidak Aktif">Tidak Aktif</option>
              </select>

              {(filterProvinsi !== 'all' || filterKomoditas !== 'all' || filterStatus !== 'all' || searchQuery !== '') && (
                <button 
                  onClick={() => {
                    setFilterProvinsi('all');
                    setFilterKomoditas('all');
                    setFilterStatus('all');
                    setSearchQuery('');
                  }}
                  className="h-11 px-4 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl transition-all"
                >
                  Reset Filter
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Table Card */}
        <Card className="overflow-hidden border-slate-200 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Nama Kebun</th>
                  <th className="px-6 py-4">Wilayah</th>
                  <th className="px-6 py-4">Komoditas</th>
                  <th className="px-6 py-4">Luas (Ha)</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredKebuns.length > 0 ? (
                  filteredKebuns.map((kebun) => (
                    <tr key={kebun.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                            <Trees size={20} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{kebun.nama_kebun}</p>
                            <p className="text-[10px] text-slate-400 uppercase tracking-tighter">ID: #{kebun.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <MapPin size={14} className="text-slate-400" />
                          {kebun.provinsi.nama_provinsi}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="bg-slate-50">{kebun.komoditas.nama_komoditas}</Badge>
                      </td>
                      <td className="px-6 py-4 font-mono text-slate-600">{Number(kebun.luas_ha).toLocaleString('id-ID')}</td>
                      <td className="px-6 py-4">
                        <Badge className={kebun.status === 'Aktif' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-amber-500 hover:bg-amber-600'}>
                          {kebun.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openDetailModal(kebun)} className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" title="Detail">
                            <Eye size={18} />
                          </button>
                          <button onClick={() => openEditModal(kebun)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Edit">
                            <Pencil size={18} />
                          </button>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Hapus">
                                <Trash2 size={18} />
                              </button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Konfirmasi Hapus</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Apakah Anda yakin ingin menghapus unit kebun <strong>{kebun.nama_kebun}</strong>? Tindakan ini tidak dapat dibatalkan.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => handleDelete(kebun.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Hapus Permanen
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center text-slate-400">
                      <Trees size={48} className="mx-auto mb-4 opacity-20" />
                      Tidak ada data kebun ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Modal CRUD */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">{editingKebun ? 'Edit Data Kebun' : 'Tambah Kebun Baru'}</h3>
                <p className="text-xs text-slate-500">Lengkapi informasi detail unit kebun di bawah ini</p>
              </div>
              <button onClick={closeModal} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                {/* Left Side: Form Fields */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-slate-700">Nama Kebun</label>
                    <input 
                      type="text" 
                      value={data.nama_kebun}
                      onChange={e => setData('nama_kebun', e.target.value)}
                      placeholder="Contoh: Kebun Ngabang"
                      className={cn("w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500/20", errors.nama_kebun && "border-red-500")}
                    />
                    {errors.nama_kebun && <p className="text-xs text-red-500">{errors.nama_kebun}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700">Provinsi</label>
                      <select 
                        value={data.provinsi_id}
                        onChange={e => setData('provinsi_id', e.target.value)}
                        className="w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500/20"
                      >
                        <option value="">Pilih Provinsi</option>
                        {provinsis.map(p => <option key={p.id} value={p.id}>{p.nama_provinsi}</option>)}
                      </select>
                      {errors.provinsi_id && <p className="text-xs text-red-500">{errors.provinsi_id}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700">Komoditas</label>
                      <select 
                        value={data.komoditas_id}
                        onChange={e => setData('komoditas_id', e.target.value)}
                        className="w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500/20"
                      >
                        <option value="">Pilih Komoditas</option>
                        {komoditas.map(k => <option key={k.id} value={k.id}>{k.nama_komoditas}</option>)}
                      </select>
                      {errors.komoditas_id && <p className="text-xs text-red-500">{errors.komoditas_id}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700">Luas (Ha)</label>
                      <input 
                        type="number" 
                        value={data.luas_ha}
                        onChange={e => setData('luas_ha', e.target.value)}
                        placeholder="0"
                        className="w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500/20"
                      />
                      {errors.luas_ha && <p className="text-xs text-red-500">{errors.luas_ha}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700">Status</label>
                      <select 
                        value={data.status}
                        onChange={e => setData('status', e.target.value)}
                        className="w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500/20"
                      >
                        <option value="Aktif">Aktif</option>
                        <option value="Tidak Aktif">Tidak Aktif</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700">Latitude</label>
                      <input 
                        type="text" 
                        readOnly
                        value={data.latitude}
                        className="w-full rounded-xl border-slate-100 bg-slate-50 text-sm text-slate-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-bold text-slate-700">Longitude</label>
                      <input 
                        type="text" 
                        readOnly
                        value={data.longitude}
                        className="w-full rounded-xl border-slate-100 bg-slate-50 text-sm text-slate-500"
                      />
                    </div>
                  </div>
                  {(errors.latitude || errors.longitude) && <p className="text-xs text-red-500 flex items-center gap-1"><AlertCircle size={12} /> Silakan tentukan titik di peta</p>}
                </div>

                {/* Right Side: Map Picker */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 flex items-center justify-between">
                    <span>Pilih Lokasi di Peta</span>
                    {data.latitude && <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1"><Check size={10} /> Koordinat Terpilih</span>}
                  </label>
                  <MapPicker 
                    lat={Number(data.latitude)} 
                    lng={Number(data.longitude)} 
                    onChange={(lat, lng) => {
                      setData(prev => ({ ...prev, latitude: String(lat), longitude: String(lng) }));
                    }}
                  />
                  <p className="text-[10px] text-slate-400">Klik pada peta untuk mengambil titik koordinat unit kebun.</p>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="mt-8 flex items-center justify-end gap-3 border-t border-slate-100 pt-6">
                <Button type="button" variant="outline" onClick={closeModal} disabled={processing}>Batal</Button>
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 min-w-[120px]" disabled={processing}>
                  {processing ? 'Menyimpan...' : (editingKebun ? 'Simpan Perubahan' : 'Tambah Kebun')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Detail */}
      {isDetailOpen && viewingKebun && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Header Detail */}
            <div className="relative h-32 bg-gradient-to-br from-emerald-600 to-teal-700 p-8">
              <button onClick={closeModal} className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/40 transition-all">
                <X size={18} />
              </button>
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-white p-3 shadow-xl flex items-center justify-center text-emerald-600">
                  <Trees size={32} />
                </div>
                <div className="text-white">
                  <h3 className="text-2xl font-black">{viewingKebun.nama_kebun}</h3>
                  <p className="text-emerald-50 text-sm opacity-80 flex items-center gap-1.5">
                    <MapPin size={14} /> {viewingKebun.provinsi?.nama_provinsi}
                  </p>
                </div>
              </div>
            </div>

            {/* Content Detail */}
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <BadgeCheck size={12} /> Status Operasional
                    </label>
                    <div className="flex items-center gap-2">
                      <Badge className={viewingKebun.status === 'Aktif' ? 'bg-emerald-500' : 'bg-amber-500'}>
                        {viewingKebun.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <Activity size={12} /> Luas Total Lahan
                    </label>
                    <p className="text-lg font-black text-slate-800">{Number(viewingKebun.luas_ha).toLocaleString('id-ID')} <span className="text-xs text-slate-400 italic font-normal">Hektar (Ha)</span></p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <Navigation size={12} /> Koordinat Spasial
                    </label>
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 font-mono text-xs text-slate-600">
                      <div>LAT: {viewingKebun.latitude}</div>
                      <div className="mt-1">LNG: {viewingKebun.longitude}</div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <Trees size={12} /> Jenis Komoditas
                    </label>
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                      <Badge variant="outline" className="bg-white border-emerald-200 text-emerald-700 font-bold">
                        {viewingKebun.komoditas?.nama_komoditas}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-slate-100 flex justify-end">
                <Button onClick={closeModal} variant="outline" className="rounded-xl px-8 h-11">Tutup Detail</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AuthenticatedLayout>
  );
}
