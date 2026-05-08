#!/bin/bash
# =============================================================
# Setup script untuk Oracle VM Ubuntu 24.04
# Jalankan sekali saja saat pertama kali setup server
# Usage: bash setup-server.sh
# =============================================================

set -e

echo "======================================"
echo "  Setup Server: webgis-ptpn"
echo "======================================"

# --- 1. Update system ---
echo "[1/6] Updating system..."
sudo apt-get update -y && sudo apt-get upgrade -y

# --- 2. Install Docker ---
echo "[2/6] Installing Docker..."
sudo apt-get install -y ca-certificates curl gnupg lsb-release

sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | \
  sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update -y
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Jalankan docker tanpa sudo
sudo usermod -aG docker $USER

# --- 3. Enable Docker service ---
echo "[3/6] Enabling Docker service..."
sudo systemctl enable docker
sudo systemctl start docker

# --- 4. Buka port di firewall (iptables Oracle) ---
echo "[4/6] Configuring firewall..."
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save 2>/dev/null || sudo apt-get install -y iptables-persistent

# --- 5. Buat direktori project ---
echo "[5/6] Creating project directory..."
mkdir -p ~/webgis-ptpn/nginx

# --- 6. Buat file .env production ---
echo "[6/6] Creating .env file..."
cat > ~/webgis-ptpn/.env << 'EOF'
APP_NAME="WebGIS PTPN"
APP_ENV=production
APP_DEBUG=false
APP_KEY=        # <-- isi dengan: php artisan key:generate --show
APP_URL=http://YOUR_VM_IP

DB_DATABASE=webgis_ptpn
DB_USERNAME=root
DB_PASSWORD=GANTI_PASSWORD_KUAT_DISINI
EOF

echo ""
echo "======================================"
echo "  Setup selesai!"
echo "======================================"
echo ""
echo "LANGKAH SELANJUTNYA:"
echo "1. Logout dan login ulang agar docker bisa dipakai tanpa sudo"
echo "2. Edit file .env: nano ~/webgis-ptpn/.env"
echo "   - Isi APP_KEY (jalankan: docker run --rm php:8.2-cli php -r \"echo 'base64:'.base64_encode(random_bytes(32)).PHP_EOL;\")"
echo "   - Ganti DB_PASSWORD"
echo "   - Ganti APP_URL dengan IP publik Oracle VM kamu"
echo ""
echo "Setelah itu, push ke branch main untuk trigger deploy otomatis."
