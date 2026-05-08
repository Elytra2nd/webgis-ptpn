import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Database, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  LogOut,
  User,
  Trees,
  Layers,
  MapPin
} from 'lucide-react';
import { cn } from '@/lib/utils';
import ApplicationLogo from './ApplicationLogo';

import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/Components/ui/alert-dialog';
import { router } from '@inertiajs/react';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean) => void;
}

export default function Sidebar({ isCollapsed, setIsCollapsed }: SidebarProps) {
  const { url } = usePage();

  const handleLogout = () => {
    router.post(route('logout'));
  };

  const menuItems = [
    { 
      group: 'Utama',
      items: [
        { name: 'Dashboard', href: route('dashboard'), icon: LayoutDashboard, active: url === '/dashboard' },
        { name: 'Peta Interaktif', href: route('peta.interaktif'), icon: MapIcon, active: url === '/peta-interaktif' },
      ]
    },
    { 
      group: 'Manajemen Data',
      items: [
        { name: 'Data Kebun', href: route('kebun.index'), icon: Trees, active: url.startsWith('/kebun') },
        { name: 'Komoditas', href: route('komoditas.index'), icon: Layers, active: url.startsWith('/komoditas') },
        { name: 'Wilayah/Provinsi', href: route('provinsi.index'), icon: MapPin, active: url.startsWith('/provinsi') },
      ]
    },
    { 
      group: 'Sistem',
      items: [
        { name: 'Pengaturan', href: route('profile.edit'), icon: Settings, active: url === '/profile' },
      ]
    }
  ];

  return (
    <aside 
      className={cn(
        "fixed left-0 top-0 z-40 h-screen border-r border-slate-200 bg-white transition-all duration-300 ease-in-out",
        isCollapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo Section */}
      <div className="flex h-16 items-center border-b border-slate-100 px-6">
        <Link href="/" className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">
            <Trees size={20} />
          </div>
          {!isCollapsed && (
            <span className="text-lg font-bold tracking-tight text-slate-800 whitespace-nowrap">
              WebGIS PTPN
            </span>
          )}
        </Link>
      </div>

      {/* Navigation Links */}
      <div className="flex flex-col h-[calc(100vh-64px)] justify-between py-6">
        <nav className="space-y-6 px-4 overflow-y-auto overflow-x-hidden custom-scrollbar flex-1">
          {menuItems.map((group, i) => (
            <div key={i} className="space-y-2">
              {!isCollapsed && (
                <h4 className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {group.group}
                </h4>
              )}
              <div className="space-y-1">
                {group.items.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all group",
                      item.active 
                        ? "bg-emerald-50 text-emerald-700" 
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                    )}
                    title={isCollapsed ? item.name : ''}
                  >
                    <item.icon size={20} className={cn(
                      "flex-shrink-0",
                      item.active ? "text-emerald-600" : "text-slate-400 group-hover:text-slate-600"
                    )} />
                    {!isCollapsed && <span className="whitespace-nowrap">{item.name}</span>}
                    {item.active && !isCollapsed && (
                      <div className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    )}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Action Buttons Section */}
        <div className="px-4 space-y-2 pt-4 border-t border-slate-100">
          {/* Logout with Confirmation */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                className={cn(
                  "flex items-center gap-3 w-full rounded-lg px-3 py-2 text-sm font-medium transition-all text-slate-500 hover:bg-red-50 hover:text-red-600 group",
                  isCollapsed && "justify-center"
                )}
                title={isCollapsed ? 'Log Out' : ''}
              >
                <LogOut size={20} className="flex-shrink-0 text-slate-400 group-hover:text-red-500" />
                {!isCollapsed && <span className="whitespace-nowrap">Keluar Sesi</span>}
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Konfirmasi Keluar</AlertDialogTitle>
                <AlertDialogDescription>
                  Apakah Anda yakin ingin mengakhiri sesi ini? Anda perlu login kembali untuk mengakses sistem.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Batal</AlertDialogCancel>
                <AlertDialogAction onClick={handleLogout} className="bg-red-600 hover:bg-red-700">
                  Ya, Keluar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {/* Collapse Toggle */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="flex w-full items-center justify-center rounded-lg border border-slate-100 bg-slate-50 py-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-all"
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
      </div>
    </aside>
  );
}
