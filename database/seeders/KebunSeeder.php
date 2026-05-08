<?php

namespace Database\Seeders;

use App\Models\Kebun;
use Illuminate\Database\Seeder;

class KebunSeeder extends Seeder
{
    public function run(): void
    {
        $kebuns = [
            [
                'provinsi_id' => 1, // Kalimantan Barat
                'komoditas_id' => 1, // Kelapa Sawit
                'nama_kebun' => 'PTPN IV Regional V - Kebun Ngabang',
                'luas_ha' => 4500.50,
                'status' => 'Aktif',
                'latitude' => 0.39200000,
                'longitude' => 109.95750000,
            ],
            [
                'provinsi_id' => 3, // Kalimantan Selatan
                'komoditas_id' => 2, // Karet
                'nama_kebun' => 'PTPN IV - Kebun Danau Salak',
                'luas_ha' => 3200.00,
                'status' => 'Aktif',
                'latitude' => -3.29500000,
                'longitude' => 114.99220000,
            ],
            [
                'provinsi_id' => 4, // Kalimantan Timur
                'komoditas_id' => 1, // Kelapa Sawit
                'nama_kebun' => 'PTPN XIII - Kebun Longkali',
                'luas_ha' => 5100.75,
                'status' => 'Peremajaan',
                'latitude' => -1.48330000,
                'longitude' => 116.20000000,
            ]
        ];

        foreach ($kebuns as $kebun) {
            Kebun::create($kebun);
        }
    }
}
