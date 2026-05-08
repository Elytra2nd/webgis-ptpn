<?php

namespace Database\Seeders;

use App\Models\Komoditas;
use Illuminate\Database\Seeder;

class KomoditasSeeder extends Seeder
{
    public function run(): void
    {
        $komoditas = [
            ['id' => 1, 'nama_komoditas' => 'Kelapa Sawit', 'warna_marker' => '#FFA500'], // Oranye
            ['id' => 2, 'nama_komoditas' => 'Karet', 'warna_marker' => '#808080'], // Abu-abu
        ];

        foreach ($komoditas as $item) {
            Komoditas::create($item);
        }
    }
}
