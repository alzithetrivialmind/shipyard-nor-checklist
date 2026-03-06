import React, { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAppStore } from './store/useAppStore'
import { supabase } from './lib/supabase'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import AdminDashboard from './pages/AdminDashboard'
import InternalDashboard from './pages/InternalDashboard'
import ExternalDashboard from './pages/ExternalDashboard'
import NotificationsPage from './pages/NotificationsPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import TemplatesPage from './pages/TemplatesPage'

const App: React.FC = () => {
    const currentUser = useAppStore((s) => s.currentUser)
    // Removed Supabase session fetching for local testing
    const isLoading = false

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-surface-900">
                <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        )
    }

    return (
        <BrowserRouter>
            <Routes>
                {/* Public */}
                <Route
                    path="/login"
                    element={currentUser ? <Navigate to={`/${currentUser.role === 'admin' ? 'admin' : currentUser.role}`} replace /> : <LoginPage />}
                />

                {/* Admin Routes */}
                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/admin/projects" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<AdminDashboard />} />
                    <Route path="/admin/templates" element={<TemplatesPage />} />
                    <Route path="/admin/project/:projectId" element={<ProjectDetailPage />} />
                </Route>

                {/* Internal Routes */}
                <Route element={<ProtectedRoute allowedRoles={['internal']} />}>
                    <Route path="/internal" element={<InternalDashboard />} />
                    <Route path="/internal/checklists" element={<InternalDashboard />} />
                    <Route path="/internal/findings" element={<InternalDashboard />} />
                    <Route path="/internal/notifications" element={<NotificationsPage />} />
                    <Route path="/internal/project/:projectId" element={<ProjectDetailPage />} />
                </Route>

                {/* External Routes */}
                <Route element={<ProtectedRoute allowedRoles={['external']} />}>
                    <Route path="/external" element={<ExternalDashboard />} />
                    <Route path="/external/review" element={<ExternalDashboard />} />
                    <Route path="/external/findings" element={<ExternalDashboard />} />
                    <Route path="/external/nor" element={<ExternalDashboard />} />
                    <Route path="/external/notifications" element={<NotificationsPage />} />
                    <Route path="/external/project/:projectId" element={<ProjectDetailPage />} />
                </Route>

                {/* Unauthorized */}
                <Route
                    path="/unauthorized"
                    element={
                        <div className="min-h-screen flex items-center justify-center">
                            <div className="glass-card p-10 text-center max-w-md">
                                <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
                                <p className="text-surface-400 mb-6">You don't have permission to access this page.</p>
                                <a href="/login" className="px-6 py-2.5 rounded-xl gradient-primary text-white text-sm font-semibold inline-block hover:opacity-90 transition-opacity">
                                    Back to Login
                                </a>
                            </div>
                        </div>
                    }
                />

                {/* Default redirect */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App
