

// ============================================================================
// 5. SUB-COMPONENTS & VIEWS
// ============================================================================

export function SidebarItem({ icon, label, active, collapsed, onClick }) {
  return (
    <button
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={`w-full flex items-center ${
        collapsed ? 'justify-center px-2' : 'px-3.5'
      } py-3 rounded-xl text-sm font-extrabold transition-all ${
        active
          ? `${collapsed ? 'bg-[#043D32] text-white' : 'bg-[#043D32] text-white -mr-3'} shadow-md`
          : 'text-emerald-100 hover:bg-white/10 hover:text-white'
      }`}
    >
      <span className="shrink-0">{icon}</span>
      {!collapsed && <span className="ml-3 truncate text-xs uppercase">{label}</span>}
    </button>
  );
}
