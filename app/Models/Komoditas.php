<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Komoditas extends Model
{
    protected $fillable = ['nama_komoditas', 'warna_marker'];

    public function kebuns()
    {
        return $this->hasMany(Kebun::class);
    }
}
