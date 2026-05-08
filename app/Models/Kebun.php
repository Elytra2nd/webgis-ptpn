<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Kebun extends Model
{
    protected $fillable = [
        'provinsi_id',
        'komoditas_id',
        'nama_kebun',
        'luas_ha',
        'status',
        'latitude',
        'longitude'
    ];

    // Kebun dimiliki oleh satu provinsi (Belongs To)
    public function provinsi()
    {
        return $this->belongsTo(Provinsi::class);
    }

    public function komoditas()
    {
        return $this->belongsTo(Komoditas::class);
    }
}
