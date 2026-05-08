#!/bin/bash
set -e

echo "🚀 Memulai proses deployment..."

# 1. Menarik kode terbaru dari repository
echo "📥 Pulling latest code from Git..."
git pull origin main

# 2. Memastikan container berjalan
echo "🔄 Restarting containers..."
docker-compose up -d

# 3. Instalasi dependensi PHP (Produksi)
echo "📦 Installing Composer dependencies..."
docker-compose exec -T app composer install --no-dev --optimize-autoloader --no-interaction

# 4. Menjalankan migrasi database
echo "🗄️ Running migrations..."
docker-compose exec -T app php artisan migrate --force

# 5. Instalasi dependensi Node & Build Assets
echo "🌐 Building frontend assets..."
docker-compose exec -T app npm install
docker-compose exec -T app npm run build

# 6. Membersihkan cache Laravel
echo "🧹 Optimizing Laravel cache..."
docker-compose exec -T app php artisan config:cache
docker-compose exec -T app php artisan route:cache
docker-compose exec -T app php artisan view:cache

echo "✅ Deployment selesai! Aplikasi WebGIS PTPN sudah diperbarui."
