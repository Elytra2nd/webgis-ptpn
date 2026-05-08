import React, { useState, useMemo } from 'react';
import { Badge } from '@/Components/ui/badge';
import { KebunFeature } from '@/types/kebun';

interface KebunTableProps {
  features: KebunFeature[];
  loading: boolean;
}

export default function KebunTable({ features, loading }: KebunTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Semua');
  const [komoditasFilter, setKomoditasFilter] = useState<string>('Semua');
  const [sortField, setSortField] = useState<'nama_kebun' | 'luas_ha' | 'provinsi'>('nama_kebun');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // Extract unique values for filters
  const komoditasList = useMemo(() => {
    const set = new Set(features.map((f) => f.properties.komoditas));
    return ['Semua', ...Array.from(set)];
  }, [features]);

  const statusList = useMemo(() => {
    const set = new Set(features.map((f) => f.properties.status));
    return ['Semua', ...Array.from(set)];
  }, [features]);

  // Filter & sort
  const filtered = useMemo(() => {
    let data = [...features];

    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(
        (f) =>
          f.properties.nama_kebun.toLowerCase().includes(q) ||
          f.properties.provinsi.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'Semua') {
      data = data.filter((f) => f.properties.status === statusFilter);
    }

    if (komoditasFilter !== 'Semua') {
      data = data.filter((f) => f.properties.komoditas === komoditasFilter);
    }

    data.sort((a, b) => {
      let valA: string | number = a.properties[sortField];
      let valB: string | number = b.properties[sortField];
      if (sortField === 'luas_ha') {
        valA = Number(valA);
        valB = Number(valB);
      } else {
        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();
      }
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return data;
  }, [features, search, statusFilter, komoditasFilter, sortField, sortDir]);

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }: { field: typeof sortField }) => {
    if (sortField !== field) {
      return (
        <svg className="inline ml-1 h-3 w-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    return sortDir === 'asc' ? (
      <svg className="inline ml-1 h-3 w-3 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="inline ml-1 h-3 w-3 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6">
        <div className="h-6 w-48 bg-slate-200 rounded animate-pulse mb-4" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 bg-slate-100 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      {/* Header & Filters */}
      <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
              Data Kebun
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {filtered.length} dari {features.length} data ditampilkan
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Cari kebun..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none w-44 transition-all"
              />
            </div>

            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs rounded-lg border border-slate-200 px-2.5 py-1.5 bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
            >
              {statusList.map((s) => (
                <option key={s} value={s}>{s === 'Semua' ? '⚡ Semua Status' : s}</option>
              ))}
            </select>

            {/* Komoditas filter */}
            <select
              value={komoditasFilter}
              onChange={(e) => setKomoditasFilter(e.target.value)}
              className="text-xs rounded-lg border border-slate-200 px-2.5 py-1.5 bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
            >
              {komoditasList.map((k) => (
                <option key={k} value={k}>{k === 'Semua' ? '🌿 Semua Komoditas' : k}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50/80 text-left">
              <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">No</th>
              <th
                className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-blue-600 transition-colors select-none"
                onClick={() => toggleSort('nama_kebun')}
              >
                Nama Kebun <SortIcon field="nama_kebun" />
              </th>
              <th
                className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-blue-600 transition-colors select-none"
                onClick={() => toggleSort('provinsi')}
              >
                Provinsi <SortIcon field="provinsi" />
              </th>
              <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Komoditas</th>
              <th
                className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-blue-600 transition-colors select-none"
                onClick={() => toggleSort('luas_ha')}
              >
                Luas (Ha) <SortIcon field="luas_ha" />
              </th>
              <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Tidak ada data yang cocok
                </td>
              </tr>
            ) : (
              filtered.map((feature, index) => (
                <tr
                  key={feature.properties.id}
                  className="hover:bg-blue-50/50 transition-colors group"
                >
                  <td className="px-5 py-3 text-slate-400 font-mono text-xs">{index + 1}</td>
                  <td className="px-5 py-3 font-medium text-slate-700 group-hover:text-blue-700 transition-colors">
                    {feature.properties.nama_kebun}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{feature.properties.provinsi}</td>
                  <td className="px-5 py-3">
                    <Badge variant="outline" className="font-medium text-xs">
                      {feature.properties.komoditas}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-slate-600 font-mono">
                    {Number(feature.properties.luas_ha).toLocaleString('id-ID')}
                  </td>
                  <td className="px-5 py-3">
                    <Badge
                      className={
                        feature.properties.status === 'Aktif'
                          ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                          : 'bg-amber-500 hover:bg-amber-600 text-white'
                      }
                    >
                      {feature.properties.status}
                    </Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
