<?php

namespace App\Http\Controllers;

use App\Models\Kebun;
use App\Models\Komoditas;
use App\Models\Provinsi;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Redirect;

class KebunController extends Controller
{
    public function index()
    {
        return Inertia::render('Kebun/Index', [
            'kebuns' => Kebun::with(['provinsi', 'komoditas'])->latest()->get(),
            'provinsis' => Provinsi::all(),
            'komoditas' => Komoditas::all(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_kebun'   => 'required|string|max:255',
            'provinsi_id'  => 'required|exists:provinsis,id',
            'komoditas_id' => 'required|exists:komoditas,id',
            'luas_ha'      => 'required|numeric|min:0',
            'latitude'     => 'required|numeric',
            'longitude'    => 'required|numeric',
            'status'       => 'required|in:Aktif,Tidak Aktif',
        ]);

        Kebun::create($validated);

        return Redirect::back()->with('message', 'Data kebun berhasil ditambahkan.');
    }

    public function update(Request $request, Kebun $kebun)
    {
        $validated = $request->validate([
            'nama_kebun'   => 'required|string|max:255',
            'provinsi_id'  => 'required|exists:provinsis,id',
            'komoditas_id' => 'required|exists:komoditas,id',
            'luas_ha'      => 'required|numeric|min:0',
            'latitude'     => 'required|numeric',
            'longitude'    => 'required|numeric',
            'status'       => 'required|in:Aktif,Tidak Aktif',
        ]);

        $kebun->update($validated);

        return Redirect::back()->with('message', 'Data kebun berhasil diperbarui.');
    }

    public function destroy(Kebun $kebun)
    {
        $kebun->delete();

        return Redirect::back()->with('message', 'Data kebun berhasil dihapus.');
    }
}
