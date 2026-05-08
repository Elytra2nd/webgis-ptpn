<?php

namespace App\Http\Controllers;

use App\Models\Komoditas;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Redirect;

class KomoditasController extends Controller
{
    public function index()
    {
        return Inertia::render('Komoditas/Index', [
            'komoditas' => Komoditas::withCount('kebuns')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_komoditas' => 'required|string|max:255|unique:komoditas,nama_komoditas',
            'warna_marker'   => 'required|string|max:20',
        ]);

        Komoditas::create($validated);

        return Redirect::back()->with('message', 'Komoditas berhasil ditambahkan.');
    }

    public function update(Request $request, Komoditas $komodita)
    {
        $validated = $request->validate([
            'nama_komoditas' => 'required|string|max:255|unique:komoditas,nama_komoditas,'.$komodita->id,
            'warna_marker'   => 'required|string|max:20',
        ]);

        $komodita->update($validated);

        return Redirect::back()->with('message', 'Komoditas berhasil diperbarui.');
    }

    public function destroy(Komoditas $komodita)
    {
        // Cek jika masih ada kebun yang menggunakan komoditas ini
        if ($komodita->kebuns()->count() > 0) {
            return Redirect::back()->withErrors(['error' => 'Gagal menghapus. Masih ada data kebun yang menggunakan komoditas ini.']);
        }

        $komodita->delete();

        return Redirect::back()->with('message', 'Komoditas berhasil dihapus.');
    }
}
