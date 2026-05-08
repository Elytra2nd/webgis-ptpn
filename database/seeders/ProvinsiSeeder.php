<?php

namespace Database\Seeders;

use App\Models\Provinsi;
use Illuminate\Database\Seeder;

class ProvinsiSeeder extends Seeder
{
    public function run(): void
    {
        $provinsis = [
            ['id' => 1, 'nama_provinsi' => 'Kalimantan Barat', 'kode_wilayah' => 'KB'],
            ['id' => 2, 'nama_provinsi' => 'Kalimantan Tengah', 'kode_wilayah' => 'KTG'],
            ['id' => 3, 'nama_provinsi' => 'Kalimantan Selatan', 'kode_wilayah' => 'KS'],
            ['id' => 4, 'nama_provinsi' => 'Kalimantan Timur', 'kode_wilayah' => 'KTM'],
            ['id' => 5, 'nama_provinsi' => 'Kalimantan Utara', 'kode_wilayah' => 'KU'],
        ];

        foreach ($provinsis as $provinsi) {
            Provinsi::create($provinsi);
        }
    }
}
