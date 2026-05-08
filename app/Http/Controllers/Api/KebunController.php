<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Kebun;
use Illuminate\Http\JsonResponse;

class KebunController extends Controller
{
    /**
     * Mengambil seluruh data kebun beserta relasinya dan memformatnya menjadi GeoJSON.
     */
    public function getGeoJson(): JsonResponse
    {
        // Menggunakan "with" untuk Eager Loading relasi tabel
        $kebuns = Kebun::with(['provinsi', 'komoditas'])->get();
        $features = [];

        foreach ($kebuns as $kebun) {
            $features[] = [
                'type' => 'Feature',
                'properties' => [
                    'id' => $kebun->id,
                    'nama_kebun' => $kebun->nama_kebun,
                    // Mengambil nama dari tabel relasi
                    'provinsi' => $kebun->provinsi->nama_provinsi,
                    'komoditas' => $kebun->komoditas->nama_komoditas,
                    'warna_marker' => $kebun->komoditas->warna_marker,
                    'luas_ha' => $kebun->luas_ha,
                    'status' => $kebun->status,
                ],
                'geometry' => [
                    'type' => 'Point',
                    // Format baku GeoJSON adalah [Longitude, Latitude]
                    'coordinates' => [
                        (float) $kebun->longitude,
                        (float) $kebun->latitude
                    ],
                ]
            ];
        }

        return response()->json([
            'type' => 'FeatureCollection',
            'features' => $features
        ]);
    }
}
