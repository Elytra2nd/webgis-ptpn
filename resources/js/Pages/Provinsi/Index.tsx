import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Search, 
  MapPin, 
  X,
  Map as MapIcon,
  Trees
} from 'lucide-react';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Card } from '@/Components/ui/card';
import { cn } from '@/lib/utils';

interface Provinsi {
  id: number;
  nama_provinsi: string;
  kode_wilayah: string;
  kebuns_count?: number;
}

interface Props {
  provinsis: Provinsi[];
}

export default function Index({ provinsis }: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProvinsi, setEditingProvinsi] = useState<Provinsi | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { data, setData, post, put, delete: destroy, processing, errors, reset, clearErrors } = useForm({
    nama_provinsi: '',
    kode_wilayah: '',
  });

  const openAddModal = () => {
    setEditingProvinsi(null);
    reset();
    clearErrors();
    setIsModalOpen(true);
  };

  const openEditModal = (item: Provinsi) => {
    setEditingProvinsi(item);
    setData({
      nama_provinsi: item.nama_provinsi,
      kode_wilayah: item.kode_wilayah,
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
    if (editingProvinsi) {
      put(route('provinsi.update', editingProvinsi.id), {
        onSuccess: () => closeModal(),
      });
    } else {
      post(route('provinsi.store'), {
        onSuccess: () => closeModal(),
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm('Apakah Anda yakin ingin menghapus data provinsi ini?')) {
      destroy(route('provinsi.destroy', id));
    }
  };

  const filtered = provinsis.filter(p => 
    p.nama_provinsi.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.kode_wilayah.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AuthenticatedLayout
      header={
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Manajemen Wilayah / Provinsi</h2>
            <p className="text-xs text-slate-500">Kelola daftar provinsi cakupan operasional WebGIS</p>
          </div>
          <Button onClick={openAddModal} className="bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200">
            <Plus size={18} className="mr-2" /> Tambah Provinsi
          </Button>
        </div>
      }
    >
      <Head title="Manajemen Provinsi" />

      <div className="py-8 px-4 sm:px-6 lg:px-8">
        {/* Toolbar */}
        <div className="mb-6 flex items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Cari nama provinsi atau kode wilayah..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-11 w-full rounded-xl border-slate-200 bg-white pl-10 text-sm focus:border-emerald-500 focus:ring-emerald-500/20 shadow-sm"
            />
          </div>
        </div>

        {/* Table List */}
        <Card className="overflow-hidden border-slate-200 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Kode Wilayah</th>
                  <th className="px-6 py-4">Nama Provinsi</th>
                  <th className="px-6 py-4">Jumlah Kebun</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length > 0 ? (
                  filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-emerald-600 bg-emerald-50/30 w-32 text-center rounded-lg m-2">
                        {item.kode_wilayah}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800">
                        {item.nama_provinsi}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Trees size={14} className="text-slate-400" />
                          <span className="font-medium">{item.kebuns_count} Unit</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => openEditModal(item)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                            <Pencil size={18} />
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-20 text-center text-slate-400">
                      <MapIcon size={48} className="mx-auto mb-4 opacity-10" />
                      Tidak ada data provinsi ditemukan.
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">{editingProvinsi ? 'Edit Provinsi' : 'Tambah Provinsi'}</h3>
                <p className="text-xs text-slate-500">Gunakan Kode Wilayah sesuai standar BPS/ISO</p>
              </div>
              <button onClick={closeModal} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 transition-all">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">Kode Wilayah</label>
                  <input 
                    type="text" 
                    value={data.kode_wilayah}
                    onChange={e => setData('kode_wilayah', e.target.value)}
                    placeholder="Contoh: KALBAR, KALTENG"
                    className={cn("w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500/20 uppercase font-mono", errors.kode_wilayah && "border-red-500")}
                  />
                  {errors.kode_wilayah && <p className="text-xs text-red-500">{errors.kode_wilayah}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700">Nama Provinsi</label>
                  <input 
                    type="text" 
                    value={data.nama_provinsi}
                    onChange={e => setData('nama_provinsi', e.target.value)}
                    placeholder="Contoh: Kalimantan Barat"
                    className={cn("w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500/20", errors.nama_provinsi && "border-red-500")}
                  />
                  {errors.nama_provinsi && <p className="text-xs text-red-500">{errors.nama_provinsi}</p>}
                </div>
              </div>

              <div className="mt-8 flex items-center justify-end gap-3 border-t border-slate-100 pt-6">
                <Button type="button" variant="outline" onClick={closeModal} disabled={processing}>Batal</Button>
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 min-w-[120px]" disabled={processing}>
                  {processing ? 'Menyimpan...' : (editingProvinsi ? 'Simpan Perubahan' : 'Tambah Provinsi')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuthenticatedLayout>
  );
}
