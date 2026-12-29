import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import {
  FileText, Image, BarChart3, Tv2, LogOut, Megaphone,
  Eye, EyeOff, MessageCircle, Users, TrendingUp,
  Newspaper, ChevronRight, Settings, Menu, X, Shield,
} from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { statsAPI, StatsResponse, authAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogDescription,
} from "@/components/ui/dialog";

// ── Sidebar nav items ───────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: "Manage Articles",      icon: Newspaper,     path: "/admin/news" },
  { label: "Manage Media",         icon: Image,         path: "/admin/media" },
  { label: "Manage Advertisements",icon: Tv2,           path: "/admin/ads" },
  { label: "Manage Announcements", icon: Megaphone,     path: "/admin/announcements" },
  { label: "Manage Comments",      icon: MessageCircle, path: "/admin/comments" },
];

// ── Stat card data ──────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;   // tailwind bg class
  textColor: string;
}

const StatCard = ({ label, value, icon: Icon, color, textColor }: StatCardProps) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-4 hover:shadow-md transition-shadow">
    <div className={`${color} h-14 w-14 rounded-xl flex items-center justify-center flex-shrink-0`}>
      <Icon className={`h-7 w-7 ${textColor}`} />
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <p className="text-3xl font-bold text-gray-800 mt-0.5">{value}</p>
    </div>
  </div>
);

// ── Main component ──────────────────────────────────────────────────────────
const Admin = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "", newPassword: "", confirmPassword: "",
  });
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    statsAPI.get()
      .then(setStats)
      .catch(() => toast.error("Failed to load stats"))
      .finally(() => setLoading(false));
  }, []);

  const fmt = useMemo(() => (v?: number) => {
    if (!v) return "0";
    if (v < 1000) return String(v);
    return Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(v);
  }, []);

  const handleLogout = async () => {
    try { await authAPI.logout(); } catch {}
    localStorage.removeItem("isAdminLoggedIn");
    toast.success(t("auth.logoutSuccess"));
    navigate("/auth");
  };

  const submitPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) {
      await Swal.fire({ icon: "error", title: "Too short", text: "Password must be at least 6 characters.", confirmButtonColor: "#1e3a8a" });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      await Swal.fire({ icon: "error", title: "Mismatch", text: "Passwords do not match.", confirmButtonColor: "#1e3a8a" });
      return;
    }
    setUpdatingPassword(true);
    try {
      const r = await authAPI.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      await Swal.fire({ icon: "success", title: "Updated!", text: r.message, timer: 2000, showConfirmButton: false });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setChangePasswordOpen(false);
    } catch (err) {
      await Swal.fire({ icon: "error", title: "Failed", text: err instanceof Error ? err.message : "Try again.", confirmButtonColor: "#1e3a8a" });
    } finally { setUpdatingPassword(false); }
  };

  const statCards: StatCardProps[] = [
    { label: t("admin.totalArticles"),  value: loading ? "…" : fmt(stats?.articles),      icon: FileText,       color: "bg-blue-50",   textColor: "text-blue-600" },
    { label: t("admin.totalViews"),     value: loading ? "…" : fmt(stats?.totalViews),    icon: TrendingUp,     color: "bg-green-50",  textColor: "text-green-600" },
    { label: t("admin.totalComments"),  value: loading ? "…" : fmt(stats?.totalComments), icon: MessageCircle,  color: "bg-purple-50", textColor: "text-purple-600" },
    { label: t("admin.activeUsers"),    value: loading ? "…" : fmt(stats?.admins),         icon: Users,          color: "bg-orange-50", textColor: "text-orange-600" },
  ];

  // ── Sidebar ───────────────────────────────────────────────────────────────
  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside className={`${mobile ? "w-full" : "w-64 min-h-screen"} bg-[#1a2744] flex flex-col`}>
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-gold flex items-center justify-center font-bold text-navy text-lg">G</div>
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
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="text-white/40 text-[10px] uppercase tracking-widest px-3 mb-2">Management</p>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.path}
            onClick={() => { navigate(item.path); setSidebarOpen(false); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors text-sm font-medium group"
          >
            <item.icon className="h-4 w-4 flex-shrink-0 group-hover:text-gold transition-colors" />
            <span>{item.label}</span>
            <ChevronRight className="h-3 w-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-white/10 space-y-1">
        <button
          onClick={() => { setSidebarOpen(false); setChangePasswordOpen(true); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors text-sm"
        >
          <Settings className="h-4 w-4" />
          Change Password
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

  // ── Layout ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 flex">

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 z-10">
            <Sidebar mobile />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 md:px-8 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-4">
            {/* Mobile menu toggle */}
            <button className="lg:hidden text-gray-500 hover:text-gray-800" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">{t("admin.title")}</h1>
              <p className="text-xs text-gray-500 hidden sm:block">{t("admin.welcome")}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Go to site */}
            <button
              onClick={() => navigate("/")}
              className="hidden sm:flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors"
            >
              <Eye className="h-3.5 w-3.5" />
              View Site
            </button>
            {/* Avatar */}
            <button
              onClick={() => setProfileDialogOpen(true)}
              className="h-9 w-9 rounded-full bg-[#1a2744] text-white font-bold text-sm flex items-center justify-center shadow hover:bg-navy/90 transition-colors"
            >
              A
            </button>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 px-4 md:px-8 py-6 md:py-8">

          {/* Greeting */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800">Welcome back, Admin 👋</h2>
            <p className="text-gray-500 text-sm mt-1">Here's what's happening with your news today.</p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
            {statCards.map((card) => (
              <StatCard key={card.label} {...card} />
            ))}
          </div>

          {/* Quick Actions */}
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: t("admin.manageNews"),          desc: t("admin.createEdit"),              icon: Newspaper,     path: "/admin/news",          color: "border-blue-200 hover:border-blue-400 hover:bg-blue-50",   iconBg: "bg-blue-100 text-blue-600" },
              { label: t("admin.manageMedia"),         desc: t("admin.uploadMedia"),             icon: Image,         path: "/admin/media",         color: "border-green-200 hover:border-green-400 hover:bg-green-50", iconBg: "bg-green-100 text-green-600" },
              { label: t("admin.manageAds"),           desc: t("admin.controlAds"),              icon: Tv2,           path: "/admin/ads",           color: "border-yellow-200 hover:border-yellow-400 hover:bg-yellow-50", iconBg: "bg-yellow-100 text-yellow-600" },
              { label: t("admin.manageAnnouncements"), desc: t("admin.manageAnnouncementsDesc"), icon: Megaphone,     path: "/admin/announcements", color: "border-orange-200 hover:border-orange-400 hover:bg-orange-50", iconBg: "bg-orange-100 text-orange-600" },
              { label: t("admin.manageComments"),      desc: t("admin.manageCommentsDesc"),      icon: MessageCircle, path: "/admin/comments",      color: "border-purple-200 hover:border-purple-400 hover:bg-purple-50", iconBg: "bg-purple-100 text-purple-600" },
              { label: "Security",                     desc: "Manage password & sessions",       icon: Shield,        path: null,                   color: "border-gray-200 hover:border-gray-400 hover:bg-gray-50",   iconBg: "bg-gray-100 text-gray-600" },
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => item.path ? navigate(item.path) : setChangePasswordOpen(true)}
                className={`w-full text-left p-5 rounded-2xl border-2 bg-white transition-all duration-200 group ${item.color}`}
              >
                <div className={`h-11 w-11 rounded-xl flex items-center justify-center mb-4 ${item.iconBg}`}>
                  <item.icon className="h-5 w-5" />
                </div>
                <p className="font-semibold text-gray-800 text-sm">{item.label}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.desc}</p>
                <div className="flex items-center gap-1 mt-3 text-xs font-medium text-gray-400 group-hover:text-gray-600 transition-colors">
                  Open <ChevronRight className="h-3 w-3" />
                </div>
              </button>
            ))}
          </div>
        </main>

        {/* Footer */}
        <footer className="px-8 py-4 border-t border-gray-200 text-xs text-gray-400 text-center">
          © {new Date().getFullYear()} Global Times Rwanda — Admin Panel
        </footer>
      </div>

      {/* Profile Dialog */}
      <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Account Settings</DialogTitle>
            <DialogDescription>Manage your administrator account</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <Button className="w-full gap-2" onClick={() => { setProfileDialogOpen(false); setChangePasswordOpen(true); }}>
              <Settings className="h-4 w-4" /> Change Password
            </Button>
            <Button variant="outline" className="w-full gap-2 text-red-500 border-red-200 hover:bg-red-50" onClick={() => { setProfileDialogOpen(false); handleLogout(); }}>
              <LogOut className="h-4 w-4" /> {t("auth.logout")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>Update your administrator password securely.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4 pt-2" onSubmit={submitPasswordChange}>
            {[
              { label: "Current Password", field: "currentPassword" as const, show: showCurrent, toggle: () => setShowCurrent(p => !p) },
              { label: "New Password",     field: "newPassword"     as const, show: showNew,     toggle: () => setShowNew(p => !p) },
              { label: "Confirm Password", field: "confirmPassword" as const, show: showConfirm, toggle: () => setShowConfirm(p => !p) },
            ].map(({ label, field, show, toggle }) => (
              <div key={field} className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700">{label}</label>
                <div className="relative">
                  <Input
                    type={show ? "text" : "password"}
                    placeholder={`Enter ${label.toLowerCase()}`}
                    value={passwordForm[field]}
                    onChange={(e) => setPasswordForm(p => ({ ...p, [field]: e.target.value }))}
                    required
                    minLength={field !== "currentPassword" ? 6 : undefined}
                    className="pr-10"
                  />
                  <button type="button" className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600" onClick={toggle}>
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            ))}
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setChangePasswordOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={updatingPassword}>
                {updatingPassword ? "Updating…" : "Save Password"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
