<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Provinsi extends Model
{
    protected $fillable = ['nama_provinsi', 'kode_wilayah'];

    // Satu provinsi memiliki banyak kebun (One to Many)
    public function kebuns()
    {
        return $this->hasMany(Kebun::class);
    }
}
