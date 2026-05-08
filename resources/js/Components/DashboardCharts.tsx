import React from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card';
import { KebunGeoJSON } from '@/types/kebun';

interface Props {
  geoData: KebunGeoJSON | null;
  loading: boolean;
}

export default function DashboardCharts({ geoData, loading }: Props) {
  if (loading || !geoData) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {[1, 2].map((i) => (
          <Card key={i} className="animate-pulse border-slate-200">
            <div className="h-[300px] bg-slate-50" />
          </Card>
        ))}
      </div>
    );
  }

  // 1. Data untuk Distribusi Komoditas (Pie)
  const commodityData = geoData.features.reduce((acc: any[], f) => {
    const name = f.properties.komoditas;
    const existing = acc.find(i => i.name === name);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name, value: 1, color: f.properties.warna_marker });
    }
    return acc;
  }, []);

  // 2. Data untuk Luas Lahan per Provinsi (Bar)
  const provinceData = geoData.features.reduce((acc: any[], f) => {
    const name = f.properties.provinsi;
    const area = Number(f.properties.luas_ha);
    const existing = acc.find(i => i.name === name);
    if (existing) {
      existing.area += area;
    } else {
      acc.push({ name, area });
    }
    return acc;
  }, []).sort((a, b) => b.area - a.area);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      {/* Chart 1: Donut Chart Komoditas */}
      <Card className="border-slate-200 shadow-sm overflow-hidden bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold text-slate-800">Distribusi Komoditas</CardTitle>
          <CardDescription className="text-xs">Persentase jumlah unit kebun per jenis tanaman</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={commodityData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                animationBegin={0}
                animationDuration={1500}
              >
                {commodityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Chart 2: Bar Chart Luas Wilayah */}
      <Card className="border-slate-200 shadow-sm overflow-hidden bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold text-slate-800">Luas Lahan per Wilayah</CardTitle>
          <CardDescription className="text-xs">Perbandingan total luas (Ha) antar provinsi</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={provinceData} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                tick={{ fontSize: 11, fontWeight: 500, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                width={80}
              />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                formatter={(value) => [`${Number(value).toLocaleString('id-ID')} Ha`, 'Total Luas']}
              />
              <Bar 
                dataKey="area" 
                fill="#10b981" 
                radius={[0, 4, 4, 0]} 
                barSize={20}
                animationDuration={1500}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
