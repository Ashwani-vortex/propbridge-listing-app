import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown, Loader2, Search, Trash2, UserCheck,
  ChevronLeft, ChevronRight, LogIn, ShieldCheck, X
} from 'lucide-react';
import { useAdminUsers, useImpersonate, useDeleteAdminUser, useUpdateUserRole } from '../../hooks/useAdmin';
import useConfirm from '../../hooks/useConfirm';

// ── Available roles ────────────────────────────────────────────────────────────
const ROLES = [
  { value: 'superadmin',     label: 'Super Admin',    color: 'text-red-500',     bg: 'hover:bg-red-50    dark:hover:bg-red-500/10'     },
  { value: 'admin',          label: 'Admin',           color: 'text-orange-500',  bg: 'hover:bg-orange-50 dark:hover:bg-orange-500/10'  },
  { value: 'agent',          label: 'Listing Agent',   color: 'text-blue-500',    bg: 'hover:bg-blue-50   dark:hover:bg-blue-500/10'    },
  { value: 'listing owner',  label: 'Listing Owner',   color: 'text-emerald-500', bg: 'hover:bg-emerald-50 dark:hover:bg-emerald-500/10' },
];

// ── Role Badge colour helper ───────────────────────────────────────────────────
const getRoleStyle = (roleName = '') => {
  const r = roleName.toLowerCase();
  if (r.includes('super admin') || r === 'superadmin') return 'text-red-500     border-red-300     bg-red-50/60     dark:bg-red-500/5';
  if (r.includes('admin'))     return 'text-orange-500  border-orange-300  bg-orange-50/60  dark:bg-orange-500/5';
  if (r.includes('agent'))     return 'text-blue-500    border-blue-300    bg-blue-50/60    dark:bg-blue-500/5';
  if (r.includes('owner'))     return 'text-emerald-500 border-emerald-300 bg-emerald-50/60 dark:bg-emerald-500/5';
  return 'text-slate-500 border-slate-300 bg-slate-50 dark:bg-slate-800/50';
};

// ── Inline Role Selector ───────────────────────────────────────────────────────
const RoleSelector = ({ user, onChangeRole, isChanging }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const currentRole = user.role || 'User';

  return (
    <div className="relative" ref={ref}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => !isChanging && setOpen(v => !v)}
        disabled={isChanging}
        className={`flex items-center justify-between gap-2 px-3 py-1.5 border rounded-lg min-w-[148px] transition-all
          ${getRoleStyle(currentRole)}
          ${isChanging ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:opacity-90'}
        `}
      >
        <span className="text-[11px] font-bold uppercase tracking-wider truncate">
          {currentRole}
        </span>
        {isChanging
          ? <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
          : <ChevronDown className={`w-3.5 h-3.5 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
        }
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute left-0 top-full mt-1.5 z-50 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="px-3 py-2 border-b border-slate-100 dark:border-white/5">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Assign Role</p>
          </div>
          {ROLES.map((role) => {
            const isActive = currentRole.toLowerCase() === role.value.toLowerCase()
              || currentRole.toLowerCase() === role.label.toLowerCase();
            return (
              <button
                key={role.value}
                type="button"
                onClick={() => {
                  setOpen(false);
                  onChangeRole(user, role.label);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-[12px] font-bold transition-colors
                  ${isActive ? `${role.color} bg-slate-50 dark:bg-white/5 cursor-default` : `text-slate-600 dark:text-slate-300 ${role.bg}`}
                `}
              >
                {isActive && <ShieldCheck className={`w-3.5 h-3.5 ${role.color} flex-shrink-0`} />}
                {!isActive && <span className="w-3.5 h-3.5 flex-shrink-0" />}
                <span className={isActive ? role.color : ''}>{role.label}</span>
                {isActive && (
                  <span className="ml-auto text-[8px] font-black text-slate-400 uppercase">Active</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ── Main Component ─────────────────────────────────────────────────────────────
const UserTable = () => {
  const [params, setParams] = useState({ page: 1, search: '', role: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [impersonatingId, setImpersonatingId] = useState(null);
  const [changingRoleId,  setChangingRoleId]  = useState(null);

  const { data, isLoading, isFetching } = useAdminUsers(params);
  const { mutateAsync: impersonate, isPending: isImpersonating } = useImpersonate();
  const deleteMutation  = useDeleteAdminUser();
  const roleMutation    = useUpdateUserRole();
  const { confirm, ConfirmDialogPortal } = useConfirm();

  const usersList = data?.data || [];
  const meta = data?.meta || { current_page: 1, last_page: 1, total: 0, from: 0, to: 0 };

  // Debounce search term changes to prevent spamming backend on every keypress
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setParams(prev => {
        if (prev.search === searchTerm) return prev;
        return { ...prev, search: searchTerm, page: 1 };
      });
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleRoleChange   = (role) => setParams(p => ({ ...p, page: 1, role }));
  const handlePageChange   = (newPage) => setParams(p => ({ ...p, page: newPage }));

  // ── Login As (Impersonation) ─────────────────────────────────────────────────
  const handleLoginAs = async (user) => {
    const ok = await confirm({
      title: `Login as ${user.name}?`,
      description: `You are about to enter an impersonated session as "${user.name}" (${user.email}). The ImpersonationBanner will appear at the top. Click "Exit Session" to restore your admin account.`,
      variant: 'info',
      confirmLabel: 'Login As User',
    });
    if (!ok) return;
    setImpersonatingId(user.id);
    try {
      await impersonate(user.id);
    } catch { /* toast handled in hook */ }
    finally { setImpersonatingId(null); }
  };

  // ── Delete User ──────────────────────────────────────────────────────────────
  const handleDelete = async (user) => {
    const ok = await confirm({
      title: `Delete ${user.name}'s account?`,
      description: `This will permanently delete the profile for "${user.name}" (${user.email}). This action cannot be undone.`,
      variant: 'danger',
      confirmLabel: 'Delete Permanently',
    });
    if (!ok) return;
    deleteMutation.mutate(user.id);
  };

  // ── Change Role ──────────────────────────────────────────────────────────────
  const handleChangeRole = async (user, newRole) => {
    if (newRole.toLowerCase() === (user.role || '').toLowerCase()) return; // same role, skip

    const ok = await confirm({
      title: `Change role to "${newRole}"?`,
      description: `You are about to change ${user.name}'s role from "${user.role || 'User'}" to "${newRole}". This will immediately affect their permissions and access level.`,
      variant: 'info',
      confirmLabel: `Set as ${newRole}`,
    });
    if (!ok) return;

    setChangingRoleId(user.id);
    try {
      await roleMutation.mutateAsync({ userId: user.id, role: newRole });
    } catch { /* toast handled in hook */ }
    finally { setChangingRoleId(null); }
  };

  const isTableBusy = isLoading || isFetching || deleteMutation.isPending;

  return (
    <>
      <div className="bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-sm overflow-hidden animate-in fade-in duration-700">

        {/* Header */}
        <div className="p-8 border-b border-slate-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/20">
          <div>
            <h3 className="text-slate-900 dark:text-white font-serif font-bold text-xl flex items-center gap-2">
              System User Directory
              <span className="text-slate-400 font-sans text-sm ml-1">({meta.total || 0})</span>
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-1">
              Manage broker accounts, switch login sessions, and assign roles.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="p-8 pb-4 flex flex-col md:flex-row gap-4 items-center border-b border-slate-100/50 dark:border-white/5">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search users by name, email, or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 rounded-xl text-xs font-bold focus:ring-[3px] focus:ring-[#ccab59]/10 focus:border-[#ccab59]/40 transition-all outline-none text-slate-800 dark:text-white placeholder:text-slate-400"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <select
            value={params.role}
            onChange={(e) => handleRoleChange(e.target.value)}
            className="w-full md:w-56 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 rounded-xl px-4 py-2.5 text-xs font-bold focus:outline-none text-slate-800 dark:text-white cursor-pointer"
          >
            <option value="">All Roles</option>
            <option value="superadmin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="agent">Listing Agent</option>
            <option value="listing owner">Listing Owner</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto relative min-h-[300px]">
          {isTableBusy && (
            <div className="absolute inset-0 bg-white/60 dark:bg-slate-950/60 z-10 flex items-center justify-center">
              <div className="flex items-center gap-2 text-[#ccab59]">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-xs font-black uppercase tracking-wider">Syncing User Registry…</span>
              </div>
            </div>
          )}

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/10">
                {['Name', 'Email', 'Role', 'Company', 'Actions'].map((h, i) => (
                  <th key={h} className={`px-8 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-white/5 ${i === 4 ? 'text-right' : ''}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {usersList.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-8 py-16 text-center text-slate-500 font-medium">
                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-3 mx-auto text-slate-400">
                      <UserCheck size={18} />
                    </div>
                    No active users match this query.
                  </td>
                </tr>
              ) : (
                usersList.map((user) => {
                  const isThisImpersonating = impersonatingId === user.id;
                  const isThisChangingRole  = changingRoleId  === user.id;

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/20 transition-colors group">
                      {/* Name */}
                      <td className="px-8 py-5">
                        <span className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#ccab59] transition-colors whitespace-nowrap">
                          {user.name}
                        </span>
                      </td>
                      {/* Email */}
                      <td className="px-8 py-5">
                        <span className="text-sm text-slate-500 dark:text-slate-400 italic">{user.email}</span>
                      </td>
                      {/* Role — inline selector */}
                      <td className="px-8 py-5">
                        {user.hasActions ? (
                          <RoleSelector
                            user={user}
                            onChangeRole={handleChangeRole}
                            isChanging={isThisChangingRole}
                          />
                        ) : (
                          <div className={`flex items-center gap-2 px-3 py-1.5 border rounded-lg min-w-[148px] ${getRoleStyle(user.role || '')}`}>
                            <span className="text-[11px] font-bold uppercase tracking-wider">{user.role || 'User'}</span>
                          </div>
                        )}
                      </td>
                      {/* Company */}
                      <td className="px-8 py-5">
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                          {user.company || '—'}
                        </span>
                      </td>
                      {/* Actions */}
                      <td className="px-8 py-5 text-right">
                        {user.hasActions ? (
                          <div className="flex items-center justify-end gap-2.5">
                            {/* Login As */}
                            <button
                              onClick={() => handleLoginAs(user)}
                              disabled={isThisImpersonating || isImpersonating}
                              className="text-[11px] font-bold text-[#ccab59] hover:text-black bg-[#ccab59]/8 hover:bg-[#ccab59] px-3.5 py-1.5 rounded-lg border border-[#ccab59]/30 hover:border-transparent transition-all uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isThisImpersonating ? (
                                <><Loader2 className="w-3 h-3 animate-spin" /> Switching…</>
                              ) : (
                                <><LogIn className="w-3 h-3" /> Login As</>
                              )}
                            </button>
                            {/* Delete */}
                            {/* <button
                              onClick={() => handleDelete(user)}
                              disabled={deleteMutation.isPending}
                              className="text-[11px] font-bold text-red-500 hover:text-white bg-red-500/5 hover:bg-red-500 px-3.5 py-1.5 rounded-lg border border-red-500/25 hover:border-transparent transition-all uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {deleteMutation.isPending
                                ? <Loader2 className="w-3 h-3 animate-spin" />
                                : <Trash2 className="w-3 h-3" />
                              }
                              Delete
                            </button> */}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-600 italic select-none">Protected Account</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta.last_page > 1 && (
          <div className="px-8 py-5 border-t border-slate-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/10">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
              Showing <span className="text-slate-800 dark:text-slate-300">{meta.from}</span> to{' '}
              <span className="text-slate-800 dark:text-slate-300">{meta.to}</span> of{' '}
              <span className="text-[#ccab59] font-black">{meta.total}</span> users
            </span>
            <div className="flex gap-2">
              <button
                disabled={params.page === 1}
                onClick={() => handlePageChange(params.page - 1)}
                className="p-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/10 disabled:opacity-40 rounded-xl text-slate-600 dark:text-slate-400 transition cursor-pointer"
              >
                <ChevronLeft size={15} />
              </button>
              <span className="flex items-center px-3 text-xs font-black text-slate-800 dark:text-slate-300 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-white/5">
                Page {params.page} of {meta.last_page}
              </span>
              <button
                disabled={params.page === meta.last_page}
                onClick={() => handlePageChange(params.page + 1)}
                className="p-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/10 disabled:opacity-40 rounded-xl text-slate-600 dark:text-slate-400 transition cursor-pointer"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}

      </div>

      <ConfirmDialogPortal />
    </>
  );
};

export default UserTable;
