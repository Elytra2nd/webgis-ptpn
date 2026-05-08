<?php

namespace App\Http\Controllers;

use App\Models\Provinsi;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Redirect;

class ProvinsiController extends Controller
{
    public function index()
    {
        return Inertia::render('Provinsi/Index', [
            'provinsis' => Provinsi::withCount('kebuns')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_provinsi' => 'required|string|max:255|unique:provinsis,nama_provinsi',
            'kode_wilayah'  => 'required|string|max:10|unique:provinsis,kode_wilayah',
        ]);

        Provinsi::create($validated);

        return Redirect::back()->with('message', 'Provinsi berhasil ditambahkan.');
    }

    public function update(Request $request, Provinsi $provinsi)
    {
        $validated = $request->validate([
            'nama_provinsi' => 'required|string|max:255|unique:provinsis,nama_provinsi,'.$provinsi->id,
            'kode_wilayah'  => 'required|string|max:10|unique:provinsis,kode_wilayah,'.$provinsi->id,
        ]);

        $provinsi->update($validated);

        return Redirect::back()->with('message', 'Provinsi berhasil diperbarui.');
    }

    public function destroy(Provinsi $provinsi)
    {
        if ($provinsi->kebuns()->count() > 0) {
            return Redirect::back()->withErrors(['error' => 'Gagal menghapus. Wilayah ini masih memiliki data kebun.']);
        }

        $provinsi->delete();

        return Redirect::back()->with('message', 'Provinsi berhasil dihapus.');
    }
}
