import { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation, Link } from 'react-router-dom';
import { FiMenu, FiLogOut, FiChevronDown, FiChevronRight, FiExternalLink } from 'react-icons/fi';
import { useAppDispatch, useAppSelector } from '../hooks/useAppDispatch';
import { toggleSidebar } from '../redux/slices/uiSlice';
import { logout } from '../redux/slices/authSlice';

export interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

export interface NavGroup {
  label: string;
  icon: React.ReactNode;
  children: NavItem[];
}

interface DashboardLayoutProps {
  title: string;
  navItems: NavItem[];
  navGroups?: NavGroup[];
  roleLabel?: string;
  theme?: 'commerce' | 'default';
}

export default function DashboardLayout({
  title,
  navItems,
  navGroups = [],
  roleLabel,
  theme = 'default',
}: DashboardLayoutProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { sidebarOpen } = useAppSelector((s) => s.ui);
  const { user } = useAppSelector((s) => s.auth);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ eCommerce: true });

  const isCommerce = theme === 'commerce';

  const currentPage =
    navItems.find((item) => location.pathname === item.to || (item.end && location.pathname === item.to)) ||
    navGroups.flatMap((g) => g.children).find((item) => location.pathname === item.to);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const sidebarBg = isCommerce ? 'sv-vendor-sidebar' : 'bg-white border-r border-gray-200';
  const sidebarText = isCommerce ? 'text-white/90' : 'text-gray-600';
  const activeClass = isCommerce
    ? 'bg-[#148271] text-white shadow-sm'
    : 'bg-primary text-white shadow-sm';
  const hoverClass = isCommerce ? 'hover:bg-white/10 hover:text-white' : 'hover:bg-gray-50 hover:text-gray-900';

  const renderNavLink = (item: NavItem, nested = false) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      onClick={() => dispatch(toggleSidebar())}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg text-sm font-medium transition-all ${
          nested ? 'h-10 pl-10 pr-4' : 'h-11 px-4'
        } ${isActive ? activeClass : `${sidebarText} ${hoverClass}`}`
      }
    >
      {!nested && item.icon}
      {nested && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60 shrink-0" />}
      {item.label}
    </NavLink>
  );

  return (
    <div className={`min-h-screen flex ${isCommerce ? 'sv-vendor-shell' : 'bg-[#f1f5f9]'}`}>
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}

      <aside
        className={`sv-dashboard-sidebar fixed lg:sticky lg:top-0 lg:h-screen inset-y-0 left-0 z-40 w-[260px] shrink-0 flex flex-col transform transition-transform duration-200 ${sidebarBg} ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className={`px-6 pt-7 pb-5 border-b ${isCommerce ? 'border-white/15' : 'border-gray-100'}`}>
          <Link to="/" className="block">
            <p className={`text-lg font-extrabold tracking-tight ${isCommerce ? 'text-white' : 'text-primary'}`}>
              Shop<span className={isCommerce ? 'sv-vendor-logo-accent' : 'text-accent'}>Verse</span>
            </p>
            <p className={`text-xs mt-1 ${isCommerce ? 'text-white/70' : 'text-gray-500'}`}>{title}</p>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
          {navItems.map((item) => renderNavLink(item))}

          {navGroups.map((group) => {
            const isOpen = openGroups[group.label];
            const hasActiveChild = group.children.some((c) => location.pathname === c.to);
            return (
              <div key={group.label} className="mt-1">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.label)}
                  className={`w-full flex items-center justify-between h-11 px-4 rounded-lg text-sm font-medium transition-all ${
                    hasActiveChild ? (isCommerce ? 'bg-white/10 text-white' : 'bg-gray-100 text-gray-900') : `${sidebarText} ${hoverClass}`
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {group.icon}
                    {group.label}
                  </span>
                  {isOpen ? <FiChevronDown size={16} /> : <FiChevronRight size={16} />}
                </button>
                {isOpen && (
                  <div className="mt-1 flex flex-col gap-0.5">
                    {group.children.map((child) => renderNavLink(child, true))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className={`px-3 py-5 border-t ${isCommerce ? 'border-white/15' : 'border-gray-100'} mt-auto`}>
          <button
            type="button"
            onClick={handleLogout}
            className={`flex items-center gap-3 h-11 px-4 w-full text-sm font-medium rounded-lg transition-colors ${
              isCommerce ? 'text-red-200 hover:bg-white/10' : 'text-red-500 hover:bg-red-50'
            }`}
          >
            <FiLogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className={`px-4 md:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-20 shadow-sm ${isCommerce ? 'sv-vendor-topbar' : 'bg-white border-b border-gray-200'}`}>
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => dispatch(toggleSidebar())}
              className={`w-10 h-10 flex items-center justify-center rounded-lg shrink-0 ${
                isCommerce ? 'text-[#0a4d3c] hover:bg-teal-50' : 'hover:bg-gray-100'
              }`}
              aria-label="Toggle menu"
            >
              <FiMenu size={20} />
            </button>
            <Link
              to="/"
              target="_blank"
              className={`hidden sm:inline-flex ${isCommerce ? 'sv-vendor-view-site' : 'items-center gap-2 h-9 px-4 border-2 border-primary text-primary rounded-lg text-sm font-semibold hover:bg-teal-50 transition-colors'}`}
            >
              View Website
              <FiExternalLink size={14} />
            </Link>
            <div className="lg:hidden min-w-0">
              <p className="text-xs text-gray-500 truncate">{title}</p>
              <p className="text-sm font-semibold text-gray-900 truncate">{currentPage?.label || 'Dashboard'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-[#0a4d3c]">{roleLabel || user?.role}</p>
              <p className="text-xs text-gray-500 truncate max-w-[180px]">{user?.email}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#148271] text-white flex items-center justify-center font-bold text-sm shrink-0 ring-2 ring-[#0a4d3c]/20">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        <main className="sv-dashboard-main flex-1 overflow-auto">
          <div className="sv-dashboard-main-inner">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
