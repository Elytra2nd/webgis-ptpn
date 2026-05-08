import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { KebunGeoJSON } from '@/types/kebun';
import DashboardStats from '@/Components/DashboardStats';
import DashboardCharts from '@/Components/DashboardCharts';
import KebunTable from '@/Components/KebunTable';
import { Card } from '@/Components/ui/card';
import { ChevronRight, RefreshCw, LayoutDashboard } from 'lucide-react';

export default function Dashboard() {
    const [geoData, setGeoData] = useState<KebunGeoJSON | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = () => {
        setLoading(true);
        setError(null);
        axios
            .get('/api/kebun/geojson')
            .then((response) => {
                setGeoData(response.data);
            })
            .catch((err) => {
                console.error('Gagal mengambil data:', err);
                setError('Gagal memuat data dari server.');
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-200">
                            <LayoutDashboard size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800">
                                Dashboard Ringkasan
                            </h2>
                            <p className="text-xs text-slate-400">
                                Statistik dan data operasional kebun PTPN
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={fetchData}
                        disabled={loading}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm hover:bg-slate-50 transition-all active:scale-95"
                    >
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>
            }
        >
            <Head title="Dashboard" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

                    {/* Error Alert */}
                    {error && (
                        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            <div className="h-2 w-2 rounded-full bg-red-500" />
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Statistics Cards */}
                    <DashboardStats geoData={geoData} loading={loading} />

                    {/* Data Visualization Charts */}
                    <DashboardCharts geoData={geoData} loading={loading} />

                    {/* Quick Data View */}
                    <div className="space-y-6 mt-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">Ringkasan Data Kebun</h3>
                                <p className="text-xs text-slate-400">Daftar unit kebun terbaru</p>
                            </div>
                            <Link 
                                href={route('kebun.index')}
                                className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors"
                            >
                                Kelola Data <ChevronRight size={16} />
                            </Link>
                        </div>
                        
                        <Card className="border-slate-200 shadow-sm overflow-hidden">
                            <KebunTable
                                features={geoData?.features ?? []}
                                loading={loading}
                            />
                        </Card>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
