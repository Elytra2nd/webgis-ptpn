import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Search, 
  Layers, 
  X,
  Check,
  Palette,
  Trees
} from 'lucide-react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import { cn } from '@/lib/utils';

interface Komoditas {
  id: number;
  nama_komoditas: string;
  warna_marker: string;
  kebuns_count?: number;
}

interface Props {
  komoditas: Komoditas[];
}

export default function Index({ komoditas }: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKomoditas, setEditingKomoditas] = useState<Komoditas | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { data, setData, post, put, delete: destroy, processing, errors, reset, clearErrors } = useForm({
    nama_komoditas: '',
    warna_marker: '#3b82f6',
  });

  const openAddModal = () => {
    setEditingKomoditas(null);
    reset();
    clearErrors();
    setIsModalOpen(true);
  };

  const openEditModal = (item: Komoditas) => {
    setEditingKomoditas(item);
    setData({
      nama_komoditas: item.nama_komoditas,
      warna_marker: item.warna_marker,
    });
    clearErrors();
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    reset();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingKomoditas) {
      put(route('komoditas.update', editingKomoditas.id), {
        onSuccess: () => closeModal(),
      });
    } else {
      post(route('komoditas.store'), {
        onSuccess: () => closeModal(),
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm('Apakah Anda yakin ingin menghapus komoditas ini?')) {
      destroy(route('komoditas.destroy', id));
    }
  };

  const filtered = komoditas.filter(k => 
    k.nama_komoditas.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AuthenticatedLayout
      header={
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Manajemen Komoditas</h2>
            <p className="text-xs text-slate-500">Atur jenis tanaman dan warna marker visualisasi pada peta</p>
          </div>
          <Button onClick={openAddModal} className="bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200">
            <Plus size={18} className="mr-2" /> Tambah Komoditas
          </Button>
        </div>
      }
    >
      <Head title="Manajemen Komoditas" />

      <div className="py-8 px-4 sm:px-6 lg:px-8">
        {/* Toolbar */}
        <div className="mb-6 flex items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Cari komoditas..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 w-full rounded-xl border-slate-200 bg-white pl-10 text-sm focus:border-emerald-500 focus:ring-emerald-500/20 shadow-sm"
            />
          </div>
        </div>

        {/* Grid Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.length > 0 ? (
            filtered.map((item) => (
              <Card key={item.id} className="relative overflow-hidden border-slate-200 p-5 shadow-sm transition-all hover:shadow-md group">
                {/* Color Strip */}
                <div 
                  className="absolute left-0 top-0 h-full w-1.5" 
                  style={{ backgroundColor: item.warna_marker }}
                />
                
                <div className="flex flex-col h-full justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 text-slate-400 group-hover:bg-white group-hover:shadow-sm transition-all">
                        <Layers size={20} style={{ color: item.warna_marker }} />
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => openEditModal(item)} className="p-1.5 text-slate-400 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-all">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-all">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-800">{item.nama_komoditas}</h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.warna_marker }} />
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">{item.warna_marker}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <div className="flex items-center gap-1 text-slate-500">
                      <Trees size={14} />
                      <span className="text-xs font-medium">{item.kebuns_count} Kebun</span>
                    </div>
                    <Badge variant="outline" className="text-[10px] bg-slate-50 border-slate-100">ID: #{item.id}</Badge>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <div className="col-span-full py-20 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
              <Layers size={48} className="mx-auto mb-4 opacity-10" />
              Tidak ada data komoditas ditemukan.
            </div>
          )}
        </div>
      </div>

      {/* Modal CRUD */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-800">{editingKomoditas ? 'Edit Komoditas' : 'Tambah Komoditas'}</h3>
              <button onClick={closeModal} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 transition-all">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">Nama Komoditas</label>
                  <input 
                    type="text" 
                    value={data.nama_komoditas}
                    onChange={e => setData('nama_komoditas', e.target.value)}
                    placeholder="Contoh: Kelapa Sawit"
                    className={cn("w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500/20", errors.nama_komoditas && "border-red-500")}
                    autoFocus
                  />
                  {errors.nama_komoditas && <p className="text-xs text-red-500">{errors.nama_komoditas}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <Palette size={14} /> Warna Marker Peta
                  </label>
                  <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-white shadow-sm ring-1 ring-slate-200">
                      <input 
                        type="color" 
                        value={data.warna_marker}
                        onChange={e => setData('warna_marker', e.target.value)}
                        className="absolute -inset-2 h-[200%] w-[200%] cursor-pointer border-none p-0"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-700 uppercase">{data.warna_marker}</p>
                      <p className="text-[10px] text-slate-400">Pilih warna untuk identitas di peta</p>
                    </div>
                  </div>
                  {errors.warna_marker && <p className="text-xs text-red-500">{errors.warna_marker}</p>}
                </div>

                {/* Preview Marker */}
                <div className="flex items-center justify-center p-6 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                   <div className="text-center">
                     <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-3 font-bold">Preview Marker</p>
                     <div className="flex justify-center">
                       <div className="relative">
                         <div className="absolute w-8 h-8 rounded-full animate-ping opacity-20" style={{ backgroundColor: data.warna_marker }}></div>
                         <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill={data.warna_marker} stroke="white" strokeWidth="2" className="drop-shadow-lg relative z-10">
                           <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                           <circle cx="12" cy="10" r="3" fill="white"></circle>
                         </svg>
                       </div>
                     </div>
                   </div>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-end gap-3 border-t border-slate-100 pt-6">
                <Button type="button" variant="outline" onClick={closeModal} disabled={processing}>Batal</Button>
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 min-w-[120px]" disabled={processing}>
                  {processing ? 'Menyimpan...' : (editingKomoditas ? 'Simpan Perubahan' : 'Tambah Komoditas')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuthenticatedLayout>
  );
}
