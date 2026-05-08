import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polygon, useMap } from 'react-leaflet';
import L from 'leaflet';
import { KebunGeoJSON, KebunFeature } from '@/types/kebun';
import 'leaflet/dist/leaflet.css';

// Import komponen shadcn/ui
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';

// Komponen helper untuk menggerakkan peta
function MapController({ selectedFeature }: { selectedFeature: KebunFeature | null | undefined }) {
  const map = useMap();
  
  useEffect(() => {
    if (selectedFeature) {
      map.flyTo(
        [selectedFeature.geometry.coordinates[1], selectedFeature.geometry.coordinates[0]], 
        15, // Zoom level lebih detail saat dipilih
        { duration: 1.5 }
      );
    }
  }, [selectedFeature, map]);

  return null;
}

// Fungsi untuk membuat Marker Icon SVG dinamis berdasarkan warna dari database
const createCustomIcon = (color: string) => {
  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center">
        <div class="absolute w-8 h-8 rounded-full bg-white/20 animate-ping"></div>
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="drop-shadow-lg transition-transform hover:scale-110">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
          <circle cx="12" cy="10" r="3" fill="white"></circle>
        </svg>
      </div>
    `,
    className: 'custom-div-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

interface MapKebunProps {
  geoData: KebunGeoJSON | null;
  loading: boolean;
  selectedFeature?: KebunFeature | null;
}

export default function MapKebun({ geoData, loading, selectedFeature }: MapKebunProps) {
  // Data Poligon Dummy untuk simulasi luas area (Contoh di sekitar Ngabang, Kalbar)
  const dummyPolygonCoords: [number, number][] = [
    [0.4020, 109.9475],
    [0.4020, 109.9675],
    [0.3820, 109.9675],
    [0.3820, 109.9475],
  ];

  if (loading) {
    return (
      <div className="flex h-[500px] items-center justify-center rounded-xl bg-slate-50 border border-slate-200 text-slate-400 font-medium">
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div className="h-10 w-10 rounded-full border-4 border-slate-200 border-t-blue-500 animate-spin" />
          </div>
          <span className="text-sm">Memuat Peta Spasial WebGIS...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden rounded-xl border border-slate-200 shadow-sm z-0">
      <MapContainer
        center={[-0.2787, 114.3831]} // Titik tengah Pulau Kalimantan
        zoom={6}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
        <MapController selectedFeature={selectedFeature} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* 1. Render Poligon Area Kebun */}
        <Polygon
          positions={dummyPolygonCoords}
          pathOptions={{
            color: '#16a34a',
            fillColor: '#22c55e',
            fillOpacity: 0.4,
            weight: 2
          }}
        >
          <Popup className="shadcn-popup">
            <Card className="border-0 shadow-none w-[220px] m-[-14px]">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold leading-tight text-slate-800">
                  Area HGU PTPN
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Simulasi Batas Poligon
                </CardDescription>
              </CardHeader>
            </Card>
          </Popup>
        </Polygon>

        {/* 2. Render Titik Marker Centroid */}
        {geoData && geoData.features.map((feature: KebunFeature) => (
          <Marker
            key={feature.properties.id}
            position={[
              feature.geometry.coordinates[1],
              feature.geometry.coordinates[0],
            ]}
            icon={createCustomIcon(feature.properties.warna_marker || '#3b82f6')}
          >
            <Popup className="shadcn-popup">
              <Card className="border-0 shadow-none w-[260px] m-[-14px]">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-base font-bold leading-tight text-slate-800">
                      {feature.properties.nama_kebun}
                    </CardTitle>
                  </div>
                  <CardDescription className="text-xs text-slate-500">
                    {feature.properties.provinsi}
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-2 text-sm pb-4">
                  <div className="flex justify-between items-center border-b pb-1">
                    <span className="text-slate-500">Komoditas</span>
                    <Badge variant="outline" className="font-semibold">
                      {feature.properties.komoditas}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center border-b pb-1">
                    <span className="text-slate-500">Luas Area</span>
                    <span className="font-medium text-slate-700">{feature.properties.luas_ha} Ha</span>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-slate-500">Status</span>
                    <Badge
                      className={
                        feature.properties.status === 'Aktif'
                          ? 'bg-green-600 hover:bg-green-700'
                          : 'bg-amber-500 hover:bg-amber-600'
                      }
                    >
                      {feature.properties.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
