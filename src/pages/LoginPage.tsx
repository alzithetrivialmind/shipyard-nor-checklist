import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import { Ship, LogIn, UserPlus } from 'lucide-react'

const LoginPage: React.FC = () => {
    const [isLogin, setIsLogin] = useState(true)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [role, setRole] = useState<'admin' | 'internal' | 'external'>('internal')
    const [company, setCompany] = useState('Palma Progress')

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [successMsg, setSuccessMsg] = useState('')
    const { users, setCurrentUser } = useAppStore()
    const navigate = useNavigate()

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setSuccessMsg('')
        setLoading(true)

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800))

        if (isLogin) {
            // Local login logic
            const user = users.find(u => u.email === email && password === 'password')
            if (user) {
                setCurrentUser(user)
                navigate(`/${user.role === 'admin' ? 'admin' : user.role}`)
            } else {
                setError('Invalid email or password (use "password" for demo).')
            }
        } else {
            // Local registration logic
            if (!name || !company) {
                setError('Name and Company are required for registration.')
                setLoading(false)
                return
            }

            const existingUser = users.find(u => u.email === email)
            if (existingUser) {
                setError('Email already exists. Please sign in.')
                setLoading(false)
                return
            }

            setSuccessMsg('Demo Registration successful! However, please use one of the pre-made demo accounts to sign in.')
            setIsLogin(true)
        }
        setLoading(false)
    }

    return (
        <div className="min-h-screen flex items-center justify-center w-full bg-slate-50 p-4">
            <div className="w-full max-w-md">

                {/* Logo & Header */}
                <div className="text-center mb-8">
                    <div className="w-12 h-12 rounded-lg bg-slate-900 flex items-center justify-center mx-auto mb-4">
                        <Ship className="w-6 h-6 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">NOR Checklist</h1>
                    <p className="text-slate-500 text-sm mt-1">Palma Progress Shipyard</p>
                </div>

                {/* Form Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
                    {/* Tab switcher */}
                    <div className="flex bg-slate-100 p-1 rounded-lg mb-8">
                        <button
                            type="button"
                            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${isLogin ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
                            onClick={() => { setIsLogin(true); setError(''); setSuccessMsg(''); }}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${!isLogin ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
                            onClick={() => { setIsLogin(false); setError(''); setSuccessMsg(''); }}
                        >
                            Register Demo
                        </button>
                    </div>

                    {error && (
                        <div className="mb-6 p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-600" />
                            {error}
                        </div>
                    )}

                    {successMsg && (
                        <div className="mb-6 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-start gap-2">
                            <div className="w-1.5 h-1.5 mt-2 rounded-full bg-emerald-600" />
                            <p>{successMsg}</p>
                        </div>
                    )}

                    <form onSubmit={handleAuth} className="space-y-4">
                        {!isLogin && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        className="input-base"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                                        <select
                                            value={role}
                                            onChange={e => setRole(e.target.value as any)}
                                            className="input-base"
                                        >
                                            <option value="admin">Admin</option>
                                            <option value="internal">Internal Team</option>
                                            <option value="external">External Auditor</option>
                                        </select>
                                    </div>
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Company</label>
                                        <input
                                            type="text"
                                            required
                                            value={company}
                                            onChange={e => setCompany(e.target.value)}
                                            className="input-base"
                                            placeholder="Company Co"
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="input-base"
                                placeholder="name@company.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="input-base"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full mt-2"
                        >
                            {loading ? (
                                <span className="w-5 h-5 border-2 border-slate-300 border-t-white rounded-full animate-spin flex mx-auto"></span>
                            ) : isLogin ? (
                                <>
                                    <LogIn className="w-4 h-4 mr-2" />
                                    Sign In to Dashboard
                                </>
                            ) : (
                                <>
                                    <UserPlus className="w-4 h-4 mr-2" />
                                    Create Demo Account
                                </>
                            )}
                        </button>
                    </form>

                    {isLogin && (
                        <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
                            <p className="font-semibold text-slate-800 mb-1">Demo Credentials:</p>
                            <ul className="space-y-1 text-xs">
                                <li><strong>Admin:</strong> rizal@palma-shipyard.com</li>
                                <li><strong>Internal:</strong> andi@palma-shipyard.com</li>
                                <li><strong>External:</strong> james@oceanic-marine.com</li>
                                <li className="pt-1 mt-1 border-t border-slate-200"><strong>Password:</strong> password</li>
                            </ul>
                        </div>
                    )}
                </div>

                <p className="text-center text-slate-500 text-xs mt-8">
                    © 2026 Palma Progress Shipyard. All rights reserved.
                </p>
            </div>
        </div>
    )
}

export default LoginPage
