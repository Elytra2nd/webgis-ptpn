<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Urutan pemanggilan sangat penting agar foreign key tidak bermasalah
        $this->call([
            ProvinsiSeeder::class,
            KomoditasSeeder::class,
            KebunSeeder::class,
        ]);
    }
}
