import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import type { UserRole } from '../types'
import Sidebar from './Sidebar'

interface ProtectedRouteProps {
    allowedRoles: UserRole[]
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
    const currentUser = useAppStore((s) => s.currentUser)

    if (!currentUser) {
        return <Navigate to="/login" replace />
    }

    if (!allowedRoles.includes(currentUser.role)) {
        return <Navigate to="/unauthorized" replace />
    }

    return (
        <div className="flex min-h-screen bg-slate-50">
            <Sidebar />
            <main className="flex-1 w-full lg:ml-64 relative z-0">
                <div className="p-4 pt-20 lg:pt-8 lg:px-8 max-w-[1600px] mx-auto w-full">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}

export default ProtectedRoute
