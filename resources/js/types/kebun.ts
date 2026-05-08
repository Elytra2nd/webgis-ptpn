export interface KebunProperties {
  id: number;
  nama_kebun: string;
  provinsi: string;
  komoditas: string;
  warna_marker: string;
  luas_ha: string | number;
  status: string;
}

export interface KebunFeature {
  type: 'Feature';
  properties: KebunProperties;
  geometry: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
}

export interface KebunGeoJSON {
  type: 'FeatureCollection';
  features: KebunFeature[];
}
