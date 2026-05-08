import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { KebunGeoJSON, KebunFeature } from '@/types/kebun';

interface StatsProps {
  geoData: KebunGeoJSON | null;
  loading: boolean;
}

// Animated counter hook
function useAnimatedCounter(target: number, duration: number = 1200) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (target === 0) return;
    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [target, duration]);

  return count;
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  gradient,
  delay = 0,
}: {
  title: string;
  value: number | string;
  subtitle: string;
  icon: React.ReactNode;
  gradient: string;
  delay?: number;
}) {
  const [visible, setVisible] = useState(false);
  const numValue = typeof value === 'number' ? value : 0;
  const animatedValue = useAnimatedCounter(numValue);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={`transform transition-all duration-700 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}
    >
      <div className={`relative overflow-hidden rounded-2xl ${gradient} p-[1px]`}>
        <div className="rounded-2xl bg-white p-5 h-full">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-500">{title}</p>
              <p className="text-3xl font-bold tracking-tight text-slate-800">
                {typeof value === 'number' ? animatedValue.toLocaleString('id-ID') : value}
              </p>
              <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${gradient} text-white shadow-lg`}>
              {icon}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardStats({ geoData, loading }: StatsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-2xl bg-slate-100 h-[120px] animate-pulse" />
        ))}
      </div>
    );
  }

  const features = geoData?.features ?? [];
  const totalKebun = features.length;
  const totalLuas = features.reduce((sum, f) => sum + Number(f.properties.luas_ha || 0), 0);
  const aktifCount = features.filter((f) => f.properties.status === 'Aktif').length;

  // Komoditas breakdown
  const komoditasMap = new Map<string, number>();
  features.forEach((f) => {
    const k = f.properties.komoditas;
    komoditasMap.set(k, (komoditasMap.get(k) || 0) + 1);
  });
  const totalKomoditas = komoditasMap.size;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard
        title="Total Kebun"
        value={totalKebun}
        subtitle="Unit kebun terdaftar"
        gradient="bg-gradient-to-br from-blue-500 to-indigo-600"
        delay={0}
        icon={
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        }
      />
      <StatCard
        title="Total Luas"
        value={`${totalLuas.toLocaleString('id-ID')} Ha`}
        subtitle="Hektar area kebun"
        gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
        delay={100}
        icon={
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        }
      />
      <StatCard
        title="Status Aktif"
        value={aktifCount}
        subtitle={`dari ${totalKebun} kebun (${totalKebun > 0 ? Math.round((aktifCount / totalKebun) * 100) : 0}%)`}
        gradient="bg-gradient-to-br from-amber-500 to-orange-600"
        delay={200}
        icon={
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />
      <StatCard
        title="Jenis Komoditas"
        value={totalKomoditas}
        subtitle={Array.from(komoditasMap.keys()).join(', ') || '-'}
        gradient="bg-gradient-to-br from-violet-500 to-purple-600"
        delay={300}
        icon={
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
        }
      />
    </div>
  );
}
