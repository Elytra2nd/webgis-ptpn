import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { KebunGeoJSON, KebunFeature } from '@/types/kebun';
import MapKebun from '@/Components/MapKebun';
import { 
  Map as MapIcon, 
  RefreshCw, 
  Layers, 
  Search, 
  Filter, 
  Info,
  ChevronRight,
  Navigation,
  Trees,
  MapPin,
  Activity,
  X
} from 'lucide-react';
import { Card } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { cn } from '@/lib/utils';

export default function PetaInteraktif() {
    const [geoData, setGeoData] = useState<KebunGeoJSON | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterKomoditas, setFilterKomoditas] = useState<string>('Semua');
    const [selectedKebun, setSelectedKebun] = useState<KebunFeature | null>(null);

    const fetchData = () => {
        setLoading(true);
        axios.get('/api/kebun/geojson')
            .then(res => setGeoData(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Filter Logic
    const filteredFeatures = useMemo(() => {
        if (!geoData) return [];
        return geoData.features.filter(f => {
            const matchesSearch = f.properties.nama_kebun.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesKomoditas = filterKomoditas === 'Semua' || f.properties.komoditas === filterKomoditas;
            return matchesSearch && matchesKomoditas;
        });
    }, [geoData, searchQuery, filterKomoditas]);

    const filteredGeoData = useMemo(() => {
        if (!geoData) return null;
        return { ...geoData, features: filteredFeatures };
    }, [geoData, filteredFeatures]);

    // Metadata untuk filter
    const komoditasList = useMemo(() => {
        if (!geoData) return [];
        const list = Array.from(new Set(geoData.features.map(f => f.properties.komoditas)));
        return ['Semua', ...list];
    }, [geoData]);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm">
                            <MapIcon size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">Peta Interaktif Terpadu</h2>
                            <p className="text-xs text-slate-500">Eksplorasi data spasial dan detail operasional kebun</p>
                        </div>
                    </div>
                    <button onClick={fetchData} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50 transition-all">
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                        Sync Data
                    </button>
                </div>
            }
        >
            <Head title="Peta Interaktif" />

            <div className="relative flex h-[calc(100vh-140px)] overflow-hidden bg-slate-100">
                
                {/* Left Sidebar: Filters & Search */}
                <aside className="z-20 w-80 border-r border-slate-200 bg-white p-6 shadow-xl transition-all">
                    <div className="space-y-6 h-full flex flex-col">
                        {/* Search */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <Search size={12} /> Cari Kebun
                            </label>
                            <input 
                                type="text"
                                placeholder="Nama unit kebun..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-xl border-slate-200 text-sm focus:border-emerald-500 focus:ring-emerald-500/20"
                            />
                        </div>

                        {/* Filter Komoditas */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                                <Filter size={12} /> Filter Komoditas
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {komoditasList.map(k => (
                                    <button 
                                        key={k}
                                        onClick={() => setFilterKomoditas(k)}
                                        className={cn(
                                            "px-3 py-1.5 rounded-lg text-xs font-medium transition-all border",
                                            filterKomoditas === k 
                                                ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-100" 
                                                : "bg-white text-slate-600 border-slate-200 hover:border-emerald-300"
                                        )}
                                    >
                                        {k}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <hr className="border-slate-100" />

                        {/* Results / List */}
                        <div className="space-y-3 flex-1 overflow-hidden flex flex-col">
                            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center justify-between">
                                Hasil Pencarian <span>{filteredFeatures.length} Unit</span>
                            </label>
                            <div className="flex-1 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
                                {filteredFeatures.map(f => (
                                    <button 
                                        key={f.properties.id}
                                        onClick={() => setSelectedKebun(f)}
                                        className={cn(
                                            "w-full text-left p-3 rounded-xl border transition-all group",
                                            selectedKebun?.properties.id === f.properties.id
                                                ? "bg-emerald-50 border-emerald-200"
                                                : "bg-white border-slate-100 hover:border-emerald-200 hover:shadow-sm"
                                        )}
                                    >
                                        <p className="text-sm font-bold text-slate-800 group-hover:text-emerald-700">{f.properties.nama_kebun}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Badge variant="outline" className="text-[9px] h-4 px-1.5">{f.properties.komoditas}</Badge>
                                            <span className="text-[10px] text-slate-400">{f.properties.provinsi}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main: Map View */}
                <main className="relative flex-1 bg-slate-200 overflow-hidden">
                    <MapKebun geoData={filteredGeoData} loading={loading} selectedFeature={selectedKebun} />
                    
                    {/* Floating Stats Overlay */}
                    <div className="absolute top-6 right-6 z-[400] flex gap-3">
                        <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-2xl backdrop-blur-md flex items-center gap-4">
                            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                                <Trees size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 leading-none">Total Lahan</p>
                                <p className="text-lg font-black text-slate-800">
                                    {filteredFeatures.reduce((acc, f) => acc + Number(f.properties.luas_ha), 0).toLocaleString('id-ID')} <span className="text-xs font-medium text-slate-400 italic">Ha</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Detail Panel Popup (Overlay on Map) */}
                    {selectedKebun && (
                        <div className="absolute bottom-6 left-6 z-[400] w-96 rounded-3xl border border-slate-200 bg-white shadow-2xl animate-in slide-in-from-bottom-5 duration-300 overflow-hidden">
                            <div className="relative h-24 bg-gradient-to-br from-emerald-500 to-teal-700 p-6">
                                <button 
                                    onClick={() => setSelectedKebun(null)}
                                    className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/40 transition-all"
                                >
                                    <X size={16} />
                                </button>
                                <div className="absolute -bottom-6 left-6 h-12 w-12 rounded-2xl bg-white p-2 shadow-xl border border-slate-100 flex items-center justify-center text-emerald-600">
                                    <Trees size={28} />
                                </div>
                            </div>
                            <div className="p-6 pt-10">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-black text-slate-800">{selectedKebun.properties.nama_kebun}</h3>
                                    <Badge className="bg-emerald-500">{selectedKebun.properties.status}</Badge>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Luas Lahan</p>
                                        <p className="text-sm font-black text-slate-700">{selectedKebun.properties.luas_ha} Ha</p>
                                    </div>
                                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Komoditas</p>
                                        <p className="text-sm font-black text-slate-700">{selectedKebun.properties.komoditas}</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                                            <MapPin size={16} />
                                        </div>
                                        <span className="text-sm font-medium">{selectedKebun.properties.provinsi}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                                            <Navigation size={16} />
                                        </div>
                                        <span className="text-xs font-mono text-slate-400">
                                            {selectedKebun.geometry.coordinates[1].toFixed(6)}, {selectedKebun.geometry.coordinates[0].toFixed(6)}
                                        </span>
                                    </div>
                                </div>

                                <button className="w-full mt-6 py-3 rounded-2xl bg-slate-900 text-white text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-200">
                                    <Activity size={16} /> Buka Laporan Detail
                                </button>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </AuthenticatedLayout>
    );
}
