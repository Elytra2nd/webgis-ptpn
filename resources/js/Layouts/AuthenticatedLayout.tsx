import React, { PropsWithChildren, ReactNode, useState, useEffect } from 'react';
import Sidebar from '@/Components/Sidebar';
import Dropdown from '@/Components/Dropdown';
import { 
    Breadcrumb, 
    BreadcrumbItem, 
    BreadcrumbLink, 
    BreadcrumbList, 
    BreadcrumbPage, 
    BreadcrumbSeparator 
} from '@/Components/ui/breadcrumb';
import { Link, usePage } from '@inertiajs/react';
import { Bell, User, LogOut, Settings, Menu, X, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Authenticated({
    header,
    children,
}: PropsWithChildren<{ header?: ReactNode }>) {
    const { url } = usePage();
    const { auth } = usePage().props as any;
    const user = auth.user;
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    // Breadcrumb logic
    const pathnames = (url || '').split('/').filter((x) => x);
    
    useEffect(() => {
        setIsMobileOpen(false);
    }, [url]);

    return (
        <div className="min-h-screen bg-slate-50/50 font-sans">
            {/* Sidebar Desktop */}
            <div className="hidden lg:block">
                <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
            </div>

            {/* Sidebar Mobile Overlay */}
            {isMobileOpen && (
                <div 
                    className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm lg:hidden"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar Mobile */}
            <div className={cn(
                "fixed inset-y-0 left-0 z-50 w-64 transform bg-white transition-transform duration-300 ease-in-out lg:hidden",
                isMobileOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <Sidebar isCollapsed={false} setIsCollapsed={() => {}} />
                <button 
                    onClick={() => setIsMobileOpen(false)}
                    className="absolute top-4 right-[-45px] flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-500 shadow-lg"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Main Content Area */}
            <div className={cn(
                "flex flex-col transition-all duration-300 ease-in-out",
                isCollapsed ? "lg:pl-20" : "lg:pl-64"
            )}>
                {/* Top Header */}
                <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setIsMobileOpen(true)}
                            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 lg:hidden"
                        >
                            <Menu size={20} />
                        </button>
                        
                        {/* Dynamic Breadcrumb */}
                        <Breadcrumb className="hidden md:block">
                            <BreadcrumbList>
                                <BreadcrumbItem>
                                    <BreadcrumbLink asChild>
                                        <Link href={route('dashboard')} className="flex items-center gap-1.5">
                                            <Home size={14} />
                                            <span>Home</span>
                                        </Link>
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                {pathnames.map((value, index) => {
                                    const last = index === pathnames.length - 1;
                                    const to = `/${pathnames.slice(0, index + 1).join('/')}`;
                                    
                                    // Mapping nama menu yang lebih cantik
                                    const labels: Record<string, string> = {
                                        'dashboard': 'Dashboard',
                                        'peta-interaktif': 'Peta Interaktif',
                                        'kebun': 'Manajemen Kebun',
                                        'komoditas': 'Master Komoditas',
                                        'provinsi': 'Master Wilayah',
                                        'profile': 'Profil Pengguna'
                                    };
                                    
                                    const label = labels[value] || value.charAt(0).toUpperCase() + value.slice(1).replace(/-/g, ' ');

                                    return (
                                        <React.Fragment key={to}>
                                            <BreadcrumbSeparator />
                                            <BreadcrumbItem>
                                                {last ? (
                                                    <BreadcrumbPage>{label}</BreadcrumbPage>
                                                ) : (
                                                    <BreadcrumbLink asChild>
                                                        <Link href={to}>{label}</Link>
                                                    </BreadcrumbLink>
                                                )}
                                            </BreadcrumbItem>
                                        </React.Fragment>
                                    );
                                })}
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-4">
                        <button className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all">
                            <Bell size={20} />
                            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                        </button>

                        <div className="h-8 w-[1px] bg-slate-200 mx-1" />

                        <Dropdown>
                            <Dropdown.Trigger>
                                <button className="flex items-center gap-3 rounded-xl p-1 pr-3 hover:bg-slate-50 transition-all">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600 font-bold border border-slate-200 shadow-sm">
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="hidden text-left sm:block text-slate-800">
                                        <p className="text-sm font-bold leading-none">{user.name}</p>
                                        <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-wider">Administrator</p>
                                    </div>
                                </button>
                            </Dropdown.Trigger>

                            <Dropdown.Content align="right" width="48">
                                <Dropdown.Link href={route('profile.edit')} className="flex items-center gap-2">
                                    <User size={16} /> Profile
                                </Dropdown.Link>
                                <Dropdown.Link href={route('profile.edit')} className="flex items-center gap-2">
                                    <Settings size={16} /> Pengaturan
                                </Dropdown.Link>
                                <div className="my-1 border-t border-slate-100" />
                                <Dropdown.Link href={route('logout')} method="post" as="button" className="flex items-center gap-2 text-red-600 font-bold">
                                    <LogOut size={16} /> Log Out
                                </Dropdown.Link>
                            </Dropdown.Content>
                        </Dropdown>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1">
                    {/* Secondary Header (Breadcrumbs/Title) */}
                    {header && (
                        <div className="border-b border-slate-200 bg-white">
                            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                                {header}
                            </div>
                        </div>
                    )}

                    <div className="mx-auto max-w-7xl">
                        {children}
                    </div>
                </main>

                {/* Footer */}
                <footer className="border-t border-slate-200 bg-white py-6">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <p className="text-center text-sm text-slate-400">
                            &copy; {new Date().getFullYear()} WebGIS PTPN. All rights reserved.
                        </p>
                    </div>
                </footer>
            </div>
        </div>
    );
}

