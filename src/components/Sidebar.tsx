import React, { useState } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import { supabase } from '../lib/supabase'
import {
    LayoutDashboard,
    ClipboardList,
    AlertTriangle,
    Bell,
    LogOut,
    Ship,
    Users,
    FolderOpen,
    Search,
    FileCheck,
    FileText,
    Menu,
    X,
} from 'lucide-react'

const Sidebar: React.FC = () => {
    const currentUser = useAppStore((s) => s.currentUser)
    const setCurrentUser = useAppStore((s) => s.setCurrentUser)
    const getUnreadNotifications = useAppStore((s) => s.getUnreadNotifications)
    const navigate = useNavigate()
    const location = useLocation()
    const [mobileOpen, setMobileOpen] = useState(false)

    if (!currentUser) return null

    const unreadCount = getUnreadNotifications().length

    const handleLogout = async () => {
        await supabase.auth.signOut()
        setCurrentUser(null)
        navigate('/login')
    }

    const roleLabel = (role: string) => {
        if (role === 'admin') return 'Admin'
        if (role === 'internal') return 'Internal'
        return 'External Auditor'
    }

    const roleBadgeColor = (role: string) => {
        if (role === 'admin') return 'bg-slate-100 text-slate-700 border-slate-200'
        if (role === 'internal') return 'bg-blue-50 text-blue-700 border-blue-200'
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }

    const baseUrl = `/${currentUser.role === 'admin' ? 'admin' : currentUser.role}`

    interface NavItem {
        to: string
        icon: React.ReactNode
        label: string
        badge?: number
    }

    const navItems: NavItem[] = (() => {
        if (currentUser.role === 'admin') {
            return [
                { to: '/admin', icon: <LayoutDashboard className="w-4 h-4" />, label: 'Dashboard' },
                { to: '/admin/projects', icon: <FolderOpen className="w-4 h-4" />, label: 'Projects' },
                { to: '/admin/templates', icon: <FileText className="w-4 h-4" />, label: 'Templates' },
                { to: '/admin/users', icon: <Users className="w-4 h-4" />, label: 'Users' },
            ]
        }
        if (currentUser.role === 'internal') {
            return [
                { to: '/internal', icon: <LayoutDashboard className="w-4 h-4" />, label: 'Dashboard' },
                { to: '/internal/checklists', icon: <ClipboardList className="w-4 h-4" />, label: 'My Checklists' },
                { to: '/internal/findings', icon: <AlertTriangle className="w-4 h-4" />, label: 'Issues & Findings' },
                { to: '/internal/notifications', icon: <Bell className="w-4 h-4" />, label: 'Notifications', badge: unreadCount },
            ]
        }
        return [
            { to: '/external', icon: <LayoutDashboard className="w-4 h-4" />, label: 'Dashboard' },
            { to: '/external/review', icon: <Search className="w-4 h-4" />, label: 'Review Checklists' },
            { to: '/external/findings', icon: <AlertTriangle className="w-4 h-4" />, label: 'Findings' },
            { to: '/external/nor', icon: <FileCheck className="w-4 h-4" />, label: 'NOR Status' },
            { to: '/external/notifications', icon: <Bell className="w-4 h-4" />, label: 'Notifications', badge: unreadCount },
        ]
    })()

    const sidebarContent = (
        <>
            {/* Header */}
            <div className="p-6 border-b border-slate-200">
                <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <div className="w-8 h-8 rounded bg-slate-900 flex items-center justify-center">
                            <Ship className="w-4 h-4 text-white" />
                        </div>
                        <button
                            onClick={() => setMobileOpen(false)}
                            className="lg:hidden text-slate-400 hover:text-slate-600"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <div>
                        <h1 className="text-base font-bold text-slate-900 tracking-tight">NOR Checklist</h1>
                        <p className="text-xs text-slate-500 font-medium">Palma Progress</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto w-full">
                <p className="text-xs font-semibold text-slate-400 mb-3 px-2 uppercase tracking-wider">Menu</p>
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === baseUrl}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive
                                ? 'bg-slate-100 text-slate-900'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`
                        }
                    >
                        {item.icon}
                        <span className="flex-1">{item.label}</span>
                        {item.badge && item.badge > 0 ? (
                            <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-slate-900 text-white text-[10px] font-bold">
                                {item.badge}
                            </span>
                        ) : null}
                    </NavLink>
                ))}
            </nav>

            {/* User Info */}
            <div className="p-4 border-t border-slate-200 w-full">
                <div className="bg-slate-50 rounded-lg p-3 mb-2 border border-slate-100">
                    <p className="text-sm font-medium text-slate-900 truncate">{currentUser.name}</p>
                    <div className="mt-1">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border ${roleBadgeColor(currentUser.role)}`}>
                            {roleLabel(currentUser.role)}
                        </span>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                </button>
            </div>
        </>
    )

    const getPageTitle = () => {
        const match = navItems.find((item) => location.pathname === item.to)
        return match?.label || 'Dashboard'
    }

    return (
        <>
            {/* Mobile Top Bar */}
            <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-200">
                <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="text-slate-500 hover:text-slate-700"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded bg-slate-900 flex items-center justify-center">
                                <Ship className="w-3 h-3 text-white" />
                            </div>
                            <span className="text-sm font-semibold text-slate-900">{getPageTitle()}</span>
                        </div>
                    </div>
                    {unreadCount > 0 && (
                        <NavLink
                            to={`${baseUrl}/notifications`}
                            className="relative text-slate-500 hover:text-slate-700"
                        >
                            <Bell className="w-5 h-5" />
                            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[8px] font-bold flex items-center justify-center">
                                {unreadCount}
                            </span>
                        </NavLink>
                    )}
                </div>
            </div>

            {/* Mobile Overlay */}
            {mobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-sm"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Mobile/Desktop Sidebar (Fixed) */}
            <aside
                className={`fixed top-0 left-0 bottom-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                {sidebarContent}
            </aside>
        </>
    )
}

export default Sidebar
