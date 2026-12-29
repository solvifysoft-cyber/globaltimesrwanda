import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { authAPI } from "@/lib/api";
import { toast } from "sonner";
import {
  FileText, Image, Tv2, Megaphone, MessageCircle,
  LogOut, Menu, X, ChevronRight, Settings, Eye,
  Home, Newspaper,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Manage Articles",       icon: Newspaper,     path: "/admin/news" },
  { label: "Manage Media",          icon: Image,         path: "/admin/media" },
  { label: "Manage Advertisements", icon: Tv2,           path: "/admin/ads" },
  { label: "Manage Announcements",  icon: Megaphone,     path: "/admin/announcements" },
  { label: "Manage Comments",       icon: MessageCircle, path: "/admin/comments" },
];

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

const AdminLayout = ({ children, title, subtitle }: AdminLayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try { await authAPI.logout(); } catch {}
    localStorage.removeItem("isAdminLoggedIn");
    toast.success(t("auth.logoutSuccess"));
    navigate("/auth");
  };

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside className={`${mobile ? "w-full" : "w-64 min-h-screen"} bg-[#1a2744] flex flex-col flex-shrink-0`}>
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-gold flex items-center justify-center font-bold text-navy text-lg select-none">G</div>
        <div>
          <p className="text-white font-bold text-sm leading-none">Global Times</p>
          <p className="text-gold text-xs mt-0.5">Rwanda</p>
        </div>
        {mobile && (
          <button className="ml-auto text-white/60 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {/* Back to dashboard */}
        <button
          onClick={() => { navigate("/admin"); setSidebarOpen(false); }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium group ${
            location.pathname === "/admin"
              ? "bg-white/15 text-white"
              : "text-white/60 hover:text-white hover:bg-white/10"
          }`}
        >
          <Home className="h-4 w-4 flex-shrink-0" />
          <span>Dashboard</span>
        </button>

        <div className="pt-2">
          <p className="text-white/40 text-[10px] uppercase tracking-widest px-3 mb-2">Management</p>
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => { navigate(item.path); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium group ${
                  active
                    ? "bg-white/15 text-white"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                <item.icon className={`h-4 w-4 flex-shrink-0 transition-colors ${active ? "text-gold" : "group-hover:text-gold"}`} />
                <span className="truncate">{item.label}</span>
                {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-gold flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-white/10 space-y-1">
        <button
          onClick={() => { navigate("/"); setSidebarOpen(false); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors text-sm"
        >
          <Eye className="h-4 w-4" />
          View Site
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-sm"
        >
          <LogOut className="h-4 w-4" />
          {t("auth.logout")}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 z-10">
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 md:px-8 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-4">
            <button className="lg:hidden text-gray-500 hover:text-gray-800" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-gray-800">{title}</h1>
              {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
            </div>
          </div>
          <button
            onClick={() => navigate("/admin")}
            className="hidden sm:flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors"
          >
            ← Dashboard
          </button>
        </header>

        {/* Content */}
        <main className="flex-1 px-4 md:px-8 py-6 md:py-8 overflow-auto">
          {children}
        </main>

        <footer className="px-8 py-3 border-t border-gray-200 text-xs text-gray-400 text-center">
          © {new Date().getFullYear()} Global Times Rwanda — Admin Panel
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
