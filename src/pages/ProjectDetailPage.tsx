import React, { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import {
    ArrowLeft,
    Ship,
    ClipboardList,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Search,
    Users,
    Calendar,
    MapPin,
    Send,
    Flag,
    FileText,
    Activity,
    Filter,
} from 'lucide-react'

const ProjectDetailPage: React.FC = () => {
    const { projectId } = useParams<{ projectId: string }>()
    const navigate = useNavigate()
    const getProjectById = useAppStore((s) => s.getProjectById)
    const checklistItems = useAppStore((s) => s.checklistItems)
    const findings = useAppStore((s) => s.findings)
    const getProjectActivity = useAppStore((s) => s.getProjectActivity)
    const getUserById = useAppStore((s) => s.getUserById)
    const users = useAppStore((s) => s.users)
    const canGenerateNOR = useAppStore((s) => s.canGenerateNOR)

    const [activeTab, setActiveTab] = useState<'overview' | 'checklists' | 'findings' | 'timeline'>('overview')
    const [searchQuery, setSearchQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [categoryFilter, setCategoryFilter] = useState<string>('all')
    const [severityFilter, setSeverityFilter] = useState<string>('all')

    if (!projectId) return null
    const project = getProjectById(projectId)
    if (!project) {
        return (
            <div className="glass-card p-12 text-center">
                <Ship className="w-12 h-12 text-surface-600 mx-auto mb-4" />
                <p className="text-surface-400">Project not found.</p>
                <button onClick={() => navigate(-1)} className="mt-4 text-primary-400 text-sm hover:underline cursor-pointer">Go back</button>
            </div>
        )
    }

    const projectChecklists = checklistItems.filter((c) => c.projectId === projectId)
    const projectFindings = findings.filter((f) => f.projectId === projectId)
    const activityLog = getProjectActivity(projectId)
    const norReady = canGenerateNOR(projectId)

    // Checklist stats
    const stats = {
        total: projectChecklists.length,
        pending: projectChecklists.filter((c) => c.status === 'pending').length,
        submitted: projectChecklists.filter((c) => c.status === 'submitted').length,
        accepted: projectChecklists.filter((c) => c.status === 'accepted').length,
        issue: projectChecklists.filter((c) => c.status === 'issue').length,
    }
    const progress = stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0

    // Categories
    const categories = useMemo(() => {
        const cats = new Set(projectChecklists.map((c) => c.category))
        return ['all', ...Array.from(cats)]
    }, [projectChecklists])

    // Filtered checklists
    const filteredChecklists = useMemo(() => {
        return projectChecklists.filter((c) => {
            const matchSearch = searchQuery === '' ||
                c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                c.description.toLowerCase().includes(searchQuery.toLowerCase())
            const matchStatus = statusFilter === 'all' || c.status === statusFilter
            const matchCategory = categoryFilter === 'all' || c.category === categoryFilter
            return matchSearch && matchStatus && matchCategory
        })
    }, [projectChecklists, searchQuery, statusFilter, categoryFilter])

    // Filtered findings
    const filteredFindings = useMemo(() => {
        return projectFindings.filter((f) => {
            const matchSearch = searchQuery === '' ||
                f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                f.location.toLowerCase().includes(searchQuery.toLowerCase())
            const matchSeverity = severityFilter === 'all' || f.severity === severityFilter
            const matchStatus = statusFilter === 'all' || f.status === statusFilter
            return matchSearch && matchSeverity && matchStatus
        })
    }, [projectFindings, searchQuery, severityFilter, statusFilter])

    // Team members
    const internalTeam = project.assignedInternal.map((id) => getUserById(id)).filter(Boolean)
    const externalTeam = project.assignedExternal.map((id) => getUserById(id)).filter(Boolean)

    const statusBadge = (status: string) => {
        if (status === 'pending') return 'bg-surface-700/50 text-surface-300 border border-surface-600/30'
        if (status === 'submitted') return 'badge-info'
        if (status === 'accepted') return 'badge-success'
        return 'badge-warning'
    }

    const severityBadge = (s: string) => {
        if (s === 'critical') return 'badge-danger'
        if (s === 'high') return 'badge-warning'
        if (s === 'medium') return 'badge-info'
        return 'bg-surface-700/50 text-surface-300 border border-surface-600/30'
    }

    const activityIcon = (action: string) => {
        if (action.includes('submitted')) return <Send className="w-3.5 h-3.5 text-primary-400" />
        if (action.includes('accepted')) return <CheckCircle2 className="w-3.5 h-3.5 text-success-400" />
        if (action.includes('issue')) return <Flag className="w-3.5 h-3.5 text-warning-400" />
        if (action.includes('finding') || action.includes('reported')) return <AlertTriangle className="w-3.5 h-3.5 text-danger-400" />
        if (action.includes('resolved') || action.includes('closed')) return <CheckCircle2 className="w-3.5 h-3.5 text-success-400" />
        if (action.includes('followup') || action.includes('follow')) return <FileText className="w-3.5 h-3.5 text-blue-400" />
        if (action.includes('created')) return <Ship className="w-3.5 h-3.5 text-accent-400" />
        return <Activity className="w-3.5 h-3.5 text-surface-400" />
    }

    return (
        <div>
            {/* Back + Header */}
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-sm text-surface-400 hover:text-white mb-4 cursor-pointer"
            >
                <ArrowLeft className="w-4 h-4" />
                Back
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                            <Ship className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold text-white">{project.vesselName}</h1>
                            <p className="text-xs text-surface-400">{project.name}</p>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <span className={`badge ${project.status === 'active' ? 'badge-info' : project.status === 'completed' ? 'badge-success' : 'bg-surface-700/50 text-surface-400 border border-surface-600/30'}`}>
                        {project.status}
                    </span>
                    <span className={`badge ${norReady ? 'badge-success' : 'badge-warning'}`}>
                        NOR: {norReady ? 'Ready' : 'Blocked'}
                    </span>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-6 bg-surface-800/50 rounded-xl p-1 overflow-x-auto">
                {[
                    { key: 'overview', label: 'Overview', icon: <Ship className="w-4 h-4" /> },
                    { key: 'checklists', label: `Checklists (${stats.total})`, icon: <ClipboardList className="w-4 h-4" /> },
                    { key: 'findings', label: `Findings (${projectFindings.length})`, icon: <AlertTriangle className="w-4 h-4" /> },
                    { key: 'timeline', label: 'Timeline', icon: <Activity className="w-4 h-4" /> },
                ].map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => { setActiveTab(tab.key as typeof activeTab); setSearchQuery(''); setStatusFilter('all'); setCategoryFilter('all'); setSeverityFilter('all') }}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${activeTab === tab.key ? 'bg-primary-500/20 text-primary-400' : 'text-surface-400 hover:text-white'}`}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* Progress */}
                    <div className="glass-card p-6">
                        <h3 className="text-sm font-semibold text-surface-400 uppercase tracking-wider mb-4">Checklist Progress</h3>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="flex-1 h-3 rounded-full bg-surface-700/50 overflow-hidden">
                                <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-500" style={{ width: `${progress}%` }} />
                            </div>
                            <span className="text-lg font-bold text-white">{progress}%</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="text-center p-3 rounded-xl bg-surface-800/30">
                                <p className="text-lg font-bold text-surface-300">{stats.pending}</p>
                                <p className="text-xs text-surface-500">Pending</p>
                            </div>
                            <div className="text-center p-3 rounded-xl bg-primary-500/10">
                                <p className="text-lg font-bold text-primary-400">{stats.submitted}</p>
                                <p className="text-xs text-surface-500">Submitted</p>
                            </div>
                            <div className="text-center p-3 rounded-xl bg-warning-500/10">
                                <p className="text-lg font-bold text-warning-400">{stats.issue}</p>
                                <p className="text-xs text-surface-500">Issues</p>
                            </div>
                            <div className="text-center p-3 rounded-xl bg-success-500/10">
                                <p className="text-lg font-bold text-success-400">{stats.accepted}</p>
                                <p className="text-xs text-surface-500">Accepted</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Description */}
                        <div className="glass-card p-6">
                            <h3 className="text-sm font-semibold text-surface-400 uppercase tracking-wider mb-3">Description</h3>
                            <p className="text-sm text-surface-300 leading-relaxed">{project.description}</p>
                            <div className="flex items-center gap-4 mt-4 text-xs text-surface-500">
                                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Created: {new Date(project.createdAt).toLocaleDateString()}</span>
                                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Updated: {new Date(project.updatedAt).toLocaleDateString()}</span>
                            </div>
                        </div>

                        {/* Team */}
                        <div className="glass-card p-6">
                            <h3 className="text-sm font-semibold text-surface-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Users className="w-4 h-4" /> Assigned Team
                            </h3>
                            <div className="space-y-3">
                                {internalTeam.length > 0 && (
                                    <div>
                                        <p className="text-xs text-surface-500 mb-1.5">Shipyard (Internal)</p>
                                        {internalTeam.map((u) => u && (
                                            <div key={u.id} className="flex items-center gap-2 py-1.5">
                                                <div className="w-7 h-7 rounded-full bg-primary-500/20 flex items-center justify-center text-xs font-bold text-primary-400">
                                                    {u.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                                                </div>
                                                <div>
                                                    <p className="text-sm text-white">{u.name}</p>
                                                    <p className="text-[10px] text-surface-500">{u.company}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {externalTeam.length > 0 && (
                                    <div>
                                        <p className="text-xs text-surface-500 mb-1.5">Surveyor (External)</p>
                                        {externalTeam.map((u) => u && (
                                            <div key={u.id} className="flex items-center gap-2 py-1.5">
                                                <div className="w-7 h-7 rounded-full bg-success-500/20 flex items-center justify-center text-xs font-bold text-success-400">
                                                    {u.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                                                </div>
                                                <div>
                                                    <p className="text-sm text-white">{u.name}</p>
                                                    <p className="text-[10px] text-surface-500">{u.company}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* CHECKLISTS TAB */}
            {activeTab === 'checklists' && (
                <div>
                    {/* Search & Filters */}
                    <div className="flex flex-col sm:flex-row gap-3 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                            <input
                                type="text"
                                placeholder="Search checklists..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50"
                            />
                        </div>
                        <div className="flex gap-2">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-3 py-2.5 rounded-xl bg-surface-800/80 border border-surface-600/50 text-white text-sm focus:outline-none focus:border-primary-500/50 cursor-pointer"
                            >
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="submitted">Submitted</option>
                                <option value="accepted">Accepted</option>
                                <option value="issue">Issue</option>
                            </select>
                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className="px-3 py-2.5 rounded-xl bg-surface-800/80 border border-surface-600/50 text-white text-sm focus:outline-none focus:border-primary-500/50 cursor-pointer"
                            >
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {filteredChecklists.length === 0 ? (
                        <div className="glass-card p-12 text-center">
                            <Filter className="w-10 h-10 text-surface-600 mx-auto mb-3" />
                            <p className="text-surface-400">No checklists match your filters.</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {filteredChecklists.map((item) => (
                                <div key={item.id} className="flex items-center justify-between px-4 py-3 rounded-xl bg-surface-800/30 border border-surface-700/20 hover:border-surface-600/40 transition-colors">
                                    <div className="flex items-center gap-3 min-w-0">
                                        {item.status === 'accepted' ? <CheckCircle2 className="w-4 h-4 text-success-400 shrink-0" /> :
                                            item.status === 'issue' ? <AlertTriangle className="w-4 h-4 text-warning-400 shrink-0" /> :
                                                item.status === 'submitted' ? <Send className="w-4 h-4 text-primary-400 shrink-0" /> :
                                                    <Clock className="w-4 h-4 text-surface-500 shrink-0" />}
                                        <div className="min-w-0">
                                            <p className="text-sm text-white truncate">{item.title}</p>
                                            <p className="text-xs text-surface-500">{item.category}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 ml-3">
                                        {item.submittedBy && (
                                            <span className="text-xs text-surface-500 hidden sm:inline">{getUserById(item.submittedBy)?.name}</span>
                                        )}
                                        <span className={`badge ${statusBadge(item.status)}`}>{item.status}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* FINDINGS TAB */}
            {activeTab === 'findings' && (
                <div>
                    {/* Search & Filters */}
                    <div className="flex flex-col sm:flex-row gap-3 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
                            <input
                                type="text"
                                placeholder="Search findings..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50"
                            />
                        </div>
                        <div className="flex gap-2">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-3 py-2.5 rounded-xl bg-surface-800/80 border border-surface-600/50 text-white text-sm focus:outline-none focus:border-primary-500/50 cursor-pointer"
                            >
                                <option value="all">All Status</option>
                                <option value="open">Open</option>
                                <option value="in_progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>
                            <select
                                value={severityFilter}
                                onChange={(e) => setSeverityFilter(e.target.value)}
                                className="px-3 py-2.5 rounded-xl bg-surface-800/80 border border-surface-600/50 text-white text-sm focus:outline-none focus:border-primary-500/50 cursor-pointer"
                            >
                                <option value="all">All Severity</option>
                                <option value="critical">Critical</option>
                                <option value="high">High</option>
                                <option value="medium">Medium</option>
                                <option value="low">Low</option>
                            </select>
                        </div>
                    </div>

                    {filteredFindings.length === 0 ? (
                        <div className="glass-card p-12 text-center">
                            <CheckCircle2 className="w-10 h-10 text-success-400 mx-auto mb-3" />
                            <p className="text-surface-400">No findings match your filters.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredFindings.map((finding) => (
                                <div key={finding.id} className="glass-card p-4">
                                    <div className="flex items-start justify-between gap-3 mb-2">
                                        <div className="flex items-start gap-3">
                                            <AlertTriangle className={`w-4 h-4 mt-0.5 shrink-0 ${finding.severity === 'critical' ? 'text-danger-400' : finding.severity === 'high' ? 'text-warning-400' : 'text-surface-400'}`} />
                                            <div>
                                                <p className="text-sm font-medium text-white">{finding.title}</p>
                                                <p className="text-xs text-surface-400 flex items-center gap-1 mt-0.5">
                                                    <MapPin className="w-3 h-3" /> {finding.location}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className={`badge ${severityBadge(finding.severity)}`}>{finding.severity}</span>
                                            <span className={`badge ${finding.status === 'open' ? 'badge-danger' : finding.status === 'in_progress' ? 'badge-warning' : 'badge-success'}`}>
                                                {finding.status.replace('_', ' ')}
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-surface-300 ml-7">{finding.description}</p>
                                    <div className="flex items-center gap-4 ml-7 mt-2 text-xs text-surface-500">
                                        <span>Reported by: {getUserById(finding.reportedBy)?.name}</span>
                                        {finding.followUps.length > 0 && (
                                            <span>{finding.followUps.length} follow-up{finding.followUps.length > 1 ? 's' : ''}</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TIMELINE TAB */}
            {activeTab === 'timeline' && (
                <div>
                    {activityLog.length === 0 ? (
                        <div className="glass-card p-12 text-center">
                            <Activity className="w-10 h-10 text-surface-600 mx-auto mb-3" />
                            <p className="text-surface-400">No activity recorded yet.</p>
                        </div>
                    ) : (
                        <div className="relative">
                            {/* Timeline line */}
                            <div className="absolute left-5 top-0 bottom-0 w-px bg-surface-700/50" />

                            <div className="space-y-0">
                                {activityLog.map((entry, index) => {
                                    const user = getUserById(entry.userId)
                                    const prevDate = index > 0 ? new Date(activityLog[index - 1].createdAt).toDateString() : null
                                    const currDate = new Date(entry.createdAt).toDateString()
                                    const showDateHeader = currDate !== prevDate

                                    return (
                                        <React.Fragment key={entry.id}>
                                            {showDateHeader && (
                                                <div className="flex items-center gap-3 py-3 pl-12">
                                                    <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
                                                        {new Date(entry.createdAt).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                                                    </span>
                                                </div>
                                            )}
                                            <div className="flex items-start gap-4 py-2.5 pl-1">
                                                <div className="w-9 h-9 rounded-full bg-surface-800 border border-surface-700/50 flex items-center justify-center z-10 shrink-0">
                                                    {activityIcon(entry.action)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm text-surface-200">{entry.description}</p>
                                                    <div className="flex items-center gap-3 mt-0.5">
                                                        <span className="text-xs text-surface-500">{user?.name}</span>
                                                        <span className="text-xs text-surface-600">
                                                            {new Date(entry.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </React.Fragment>
                                    )
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default ProjectDetailPage
