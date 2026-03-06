import React, { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import PhotoUpload from '../components/PhotoUpload'
import { generateNORPdf } from '../utils/generateNOR'
import {
    Search,
    CheckCircle2,
    AlertTriangle,
    X,
    ThumbsUp,
    Flag,
    Plus,
    Ship,
    MapPin,
    ChevronDown,
    ChevronUp,
    Eye,
    FileDown,
} from 'lucide-react'
import type { FindingSeverity } from '../types'

const ExternalDashboard: React.FC = () => {
    const currentUser = useAppStore((s) => s.currentUser)
    const projects = useAppStore((s) => s.projects)
    const checklistItems = useAppStore((s) => s.checklistItems)
    const findings = useAppStore((s) => s.findings)
    const updateChecklistItem = useAppStore((s) => s.updateChecklistItem)
    const addFinding = useAppStore((s) => s.addFinding)
    const getUserById = useAppStore((s) => s.getUserById)
    const canGenerateNOR = useAppStore((s) => s.canGenerateNOR)
    const users = useAppStore((s) => s.users)
    const [selectedProject, setSelectedProject] = useState<string | null>(null)
    const [expandedItem, setExpandedItem] = useState<string | null>(null)
    const [issueNote, setIssueNote] = useState('')
    const [activeTab, setActiveTab] = useState<'review' | 'findings' | 'nor'>('review')
    const [showFindingModal, setShowFindingModal] = useState(false)
    const [newFinding, setNewFinding] = useState({
        title: '',
        description: '',
        location: '',
        severity: 'medium' as FindingSeverity,
    })
    const [findingPhotos, setFindingPhotos] = useState<string[]>([])

    if (!currentUser) return null

    const myProjects = projects.filter(
        (p) => p.assignedExternal.includes(currentUser.id) && p.status === 'active'
    )
    const currentProjectId = selectedProject || myProjects[0]?.id
    const currentProject = myProjects.find((p) => p.id === currentProjectId)

    const projectChecklists = checklistItems.filter((c) => c.projectId === currentProjectId)
    const submittedForReview = projectChecklists.filter((c) => c.status === 'submitted')
    const projectFindings = findings.filter((f) => f.projectId === currentProjectId)
    const norReady = currentProjectId ? canGenerateNOR(currentProjectId) : false

    const handleAccept = (itemId: string) => {
        updateChecklistItem(itemId, {
            status: 'accepted',
            reviewedBy: currentUser.id,
            reviewedAt: new Date().toISOString(),
        })
        setExpandedItem(null)
    }

    const handleFlagIssue = (itemId: string) => {
        if (!issueNote) return
        updateChecklistItem(itemId, {
            status: 'issue',
            reviewedBy: currentUser.id,
            reviewedAt: new Date().toISOString(),
            issueNote,
        })
        setIssueNote('')
        setExpandedItem(null)
    }

    const handleAddFinding = () => {
        if (!newFinding.title || !currentProjectId) return
        addFinding({
            id: `find-${Date.now()}`,
            projectId: currentProjectId,
            title: newFinding.title,
            description: newFinding.description,
            location: newFinding.location,
            severity: newFinding.severity,
            status: 'open',
            reportedBy: currentUser.id,
            reportedAt: new Date().toISOString(),
            photos: findingPhotos,
            followUps: [],
        })
        setNewFinding({ title: '', description: '', location: '', severity: 'medium' })
        setFindingPhotos([])
        setShowFindingModal(false)
    }

    const handleGenerateNOR = () => {
        if (!currentProject || !currentUser) return
        const internalUser = users.find((u) => currentProject.assignedInternal.includes(u.id))
        if (!internalUser) return
        generateNORPdf({
            project: currentProject,
            checklists: projectChecklists,
            findings: projectFindings,
            internalSignatory: internalUser,
            externalSignatory: currentUser,
            allUsers: users,
        })
    }

    const severityColor = (s: string) => {
        if (s === 'critical') return 'badge-danger'
        if (s === 'high') return 'badge-warning'
        if (s === 'medium') return 'badge-info'
        return 'bg-surface-700/50 text-surface-300 border border-surface-600/30'
    }

    const statusColor = (s: string) => {
        if (s === 'open') return 'badge-danger'
        if (s === 'in_progress') return 'badge-warning'
        if (s === 'resolved') return 'badge-info'
        return 'badge-success'
    }

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-white">Surveyor Dashboard</h1>
                    <p className="text-surface-400 text-sm mt-1">Inspection review & findings</p>
                </div>
                <button
                    onClick={() => setShowFindingModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-danger-500 text-white text-sm font-semibold hover:bg-danger-600 transition-colors shadow-lg shadow-danger-500/20 cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    Report Finding
                </button>
            </div>

            {/* Project Selector */}
            {myProjects.length > 1 && (
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {myProjects.map((p) => (
                        <button
                            key={p.id}
                            onClick={() => setSelectedProject(p.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${currentProjectId === p.id
                                ? 'bg-success-500/15 text-success-400 border border-success-500/30'
                                : 'bg-surface-800/50 text-surface-400 border border-surface-700/50 hover:border-surface-600'
                                }`}
                        >
                            <Ship className="w-4 h-4" />
                            {p.vesselName}
                        </button>
                    ))}
                </div>
            )}

            {!currentProject ? (
                <div className="glass-card p-12 text-center">
                    <Ship className="w-12 h-12 text-surface-600 mx-auto mb-4" />
                    <p className="text-surface-400">No projects assigned to you yet.</p>
                </div>
            ) : (
                <>
                    {/* Tabs */}
                    <div className="flex gap-1 mb-6 bg-surface-800/50 rounded-xl p-1 w-fit">
                        <button
                            onClick={() => setActiveTab('review')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${activeTab === 'review' ? 'bg-primary-500/20 text-primary-400' : 'text-surface-400 hover:text-white'
                                }`}
                        >
                            <Search className="w-4 h-4 inline mr-1.5" />
                            Review ({submittedForReview.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('findings')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${activeTab === 'findings' ? 'bg-danger-500/20 text-danger-400' : 'text-surface-400 hover:text-white'
                                }`}
                        >
                            <AlertTriangle className="w-4 h-4 inline mr-1.5" />
                            Findings ({projectFindings.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('nor')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${activeTab === 'nor'
                                ? norReady
                                    ? 'bg-success-500/20 text-success-400'
                                    : 'bg-warning-500/20 text-warning-400'
                                : 'text-surface-400 hover:text-white'
                                }`}
                        >
                            <CheckCircle2 className="w-4 h-4 inline mr-1.5" />
                            NOR {norReady ? '✓' : '⏳'}
                        </button>
                    </div>

                    {/* Review Tab */}
                    {activeTab === 'review' && (
                        <div className="space-y-3">
                            {submittedForReview.length === 0 ? (
                                <div className="glass-card p-12 text-center">
                                    <Eye className="w-10 h-10 text-surface-600 mx-auto mb-3" />
                                    <p className="text-surface-400">No checklists waiting for your review.</p>
                                </div>
                            ) : (
                                submittedForReview.map((item) => (
                                    <div key={item.id} className="glass-card overflow-hidden">
                                        <button
                                            onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                                            className="w-full flex items-center justify-between p-4 cursor-pointer"
                                        >
                                            <div className="text-left">
                                                <p className="text-sm font-medium text-white">{item.title}</p>
                                                <p className="text-xs text-surface-400">
                                                    {item.category} • Submitted by {getUserById(item.submittedBy || '')?.name}
                                                </p>
                                            </div>
                                            {expandedItem === item.id
                                                ? <ChevronUp className="w-4 h-4 text-surface-400" />
                                                : <ChevronDown className="w-4 h-4 text-surface-400" />
                                            }
                                        </button>

                                        {expandedItem === item.id && (
                                            <div className="px-4 pb-4 border-t border-surface-700/30 pt-4 animate-fade-in">
                                                <p className="text-sm text-surface-300 mb-2">{item.description}</p>
                                                {item.notes && (
                                                    <div className="p-3 rounded-lg bg-surface-800/50 border border-surface-700/30 mb-4">
                                                        <p className="text-xs font-medium text-surface-400 mb-1">Crew Notes:</p>
                                                        <p className="text-sm text-surface-300">{item.notes}</p>
                                                    </div>
                                                )}

                                                <div className="mb-4">
                                                    <label className="block text-xs font-medium text-surface-400 mb-1.5">Issue Note (required if flagging)</label>
                                                    <textarea
                                                        placeholder="Describe why this item is not acceptable..."
                                                        value={issueNote}
                                                        onChange={(e) => setIssueNote(e.target.value)}
                                                        rows={2}
                                                        className="w-full px-3 py-2 rounded-lg bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50 resize-none"
                                                    />
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <button
                                                        onClick={() => handleAccept(item.id)}
                                                        className="flex items-center gap-2 px-5 py-2 rounded-lg bg-success-500 text-white text-sm font-medium hover:bg-success-600 transition-colors cursor-pointer"
                                                    >
                                                        <ThumbsUp className="w-4 h-4" />
                                                        Accept
                                                    </button>
                                                    <button
                                                        onClick={() => handleFlagIssue(item.id)}
                                                        className="flex items-center gap-2 px-5 py-2 rounded-lg bg-warning-500 text-white text-sm font-medium hover:bg-warning-600 transition-colors cursor-pointer"
                                                    >
                                                        <Flag className="w-4 h-4" />
                                                        Flag Issue
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}

                            {/* Also show all checklists with status */}
                            <div className="mt-8">
                                <h3 className="text-sm font-semibold text-surface-400 uppercase tracking-wider mb-3">All Checklist Items</h3>
                                <div className="space-y-2">
                                    {projectChecklists.map((item) => (
                                        <div key={item.id} className="flex items-center justify-between px-4 py-3 rounded-xl bg-surface-800/30 border border-surface-700/20">
                                            <div className="flex items-center gap-3">
                                                {item.status === 'accepted' ? (
                                                    <CheckCircle2 className="w-4 h-4 text-success-400" />
                                                ) : item.status === 'issue' ? (
                                                    <AlertTriangle className="w-4 h-4 text-warning-400" />
                                                ) : item.status === 'submitted' ? (
                                                    <Search className="w-4 h-4 text-primary-400" />
                                                ) : (
                                                    <div className="w-4 h-4 rounded-full border-2 border-surface-600" />
                                                )}
                                                <span className="text-sm text-surface-300">{item.title}</span>
                                            </div>
                                            <span className={`badge ${item.status === 'accepted' ? 'badge-success' :
                                                item.status === 'issue' ? 'badge-warning' :
                                                    item.status === 'submitted' ? 'badge-info' :
                                                        'bg-surface-700/50 text-surface-400 border border-surface-600/30'
                                                }`}>
                                                {item.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Findings Tab */}
                    {activeTab === 'findings' && (
                        <div className="space-y-3">
                            {projectFindings.length === 0 ? (
                                <div className="glass-card p-12 text-center">
                                    <CheckCircle2 className="w-10 h-10 text-success-400 mx-auto mb-3" />
                                    <p className="text-surface-400">No findings reported for this project.</p>
                                </div>
                            ) : (
                                projectFindings.map((finding) => (
                                    <div key={finding.id} className="glass-card overflow-hidden">
                                        <button
                                            onClick={() => setExpandedItem(expandedItem === finding.id ? null : finding.id)}
                                            className="w-full flex items-center justify-between p-4 cursor-pointer"
                                        >
                                            <div className="flex items-center gap-3">
                                                <AlertTriangle className={`w-4 h-4 ${finding.severity === 'critical' ? 'text-danger-400' : 'text-warning-400'}`} />
                                                <div className="text-left">
                                                    <p className="text-sm font-medium text-white">{finding.title}</p>
                                                    <p className="text-xs text-surface-400 flex items-center gap-1">
                                                        <MapPin className="w-3 h-3" /> {finding.location}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`badge ${severityColor(finding.severity)}`}>{finding.severity}</span>
                                                <span className={`badge ${statusColor(finding.status)}`}>{finding.status.replace('_', ' ')}</span>
                                            </div>
                                        </button>

                                        {expandedItem === finding.id && (
                                            <div className="px-4 pb-4 border-t border-surface-700/30 pt-4 animate-fade-in">
                                                <p className="text-sm text-surface-300 mb-3">{finding.description}</p>

                                                {finding.followUps.length > 0 && (
                                                    <div className="space-y-2 mb-3">
                                                        <p className="text-xs font-semibold text-surface-400 uppercase">Follow-ups</p>
                                                        {finding.followUps.map((fu) => (
                                                            <div key={fu.id} className="p-3 rounded-lg bg-success-500/5 border border-success-500/15">
                                                                <p className="text-sm text-surface-300">{fu.message}</p>
                                                                <p className="text-xs text-surface-500 mt-1">{getUserById(fu.createdBy)?.name} — {new Date(fu.createdAt).toLocaleDateString()}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* NOR Tab */}
                    {activeTab === 'nor' && (
                        <div className="glass-card p-8 text-center">
                            {norReady ? (
                                <>
                                    <div className="w-20 h-20 rounded-full bg-success-500/20 flex items-center justify-center mx-auto mb-6">
                                        <CheckCircle2 className="w-10 h-10 text-success-400" />
                                    </div>
                                    <h2 className="text-xl font-bold text-white mb-2">Notice of Readiness — READY</h2>
                                    <p className="text-surface-400 text-sm mb-6">All checklists accepted and all findings resolved.</p>
                                    <button
                                        onClick={handleGenerateNOR}
                                        className="flex items-center gap-2 px-8 py-3 rounded-xl gradient-primary text-white font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-primary-500/20 cursor-pointer"
                                    >
                                        <FileDown className="w-5 h-5" />
                                        Generate NOR Document (PDF)
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div className="w-20 h-20 rounded-full bg-warning-500/20 flex items-center justify-center mx-auto mb-6">
                                        <AlertTriangle className="w-10 h-10 text-warning-400" />
                                    </div>
                                    <h2 className="text-xl font-bold text-white mb-2">Notice of Readiness — BLOCKED</h2>
                                    <p className="text-surface-400 text-sm mb-6">Some items still need resolution before NOR can be generated.</p>

                                    <div className="max-w-sm mx-auto space-y-3 text-left">
                                        {(() => {
                                            const openIssues = projectChecklists.filter((c) => c.status !== 'accepted').length
                                            const openFindingsCount = projectFindings.filter((f) => f.status !== 'resolved' && f.status !== 'closed').length
                                            return (
                                                <>
                                                    <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${openIssues === 0 ? 'bg-success-500/10 border border-success-500/20' : 'bg-warning-500/10 border border-warning-500/20'}`}>
                                                        <span className="text-sm text-surface-300">Checklist Items Not Accepted</span>
                                                        <span className={`text-sm font-bold ${openIssues === 0 ? 'text-success-400' : 'text-warning-400'}`}>{openIssues}</span>
                                                    </div>
                                                    <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${openFindingsCount === 0 ? 'bg-success-500/10 border border-success-500/20' : 'bg-danger-500/10 border border-danger-500/20'}`}>
                                                        <span className="text-sm text-surface-300">Open Findings</span>
                                                        <span className={`text-sm font-bold ${openFindingsCount === 0 ? 'text-success-400' : 'text-danger-400'}`}>{openFindingsCount}</span>
                                                    </div>
                                                </>
                                            )
                                        })()}
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </>
            )}

            {/* New Finding Modal */}
            {showFindingModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-lg p-6 m-4 animate-fade-in">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-danger-400" />
                                Report New Finding
                            </h2>
                            <button onClick={() => setShowFindingModal(false)} className="text-surface-400 hover:text-white cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-surface-300 mb-1.5">Finding Title</label>
                                <input
                                    type="text"
                                    placeholder="Brief description of the issue"
                                    value={newFinding.title}
                                    onChange={(e) => setNewFinding({ ...newFinding, title: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-surface-300 mb-1.5">Location</label>
                                <input
                                    type="text"
                                    placeholder='e.g., "Engine Room Stairway - Deck 2"'
                                    value={newFinding.location}
                                    onChange={(e) => setNewFinding({ ...newFinding, location: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-surface-300 mb-1.5">Severity</label>
                                <div className="flex gap-2">
                                    {(['low', 'medium', 'high', 'critical'] as const).map((s) => (
                                        <button
                                            key={s}
                                            onClick={() => setNewFinding({ ...newFinding, severity: s })}
                                            className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all cursor-pointer ${newFinding.severity === s
                                                ? s === 'critical' ? 'bg-danger-500/20 text-danger-400 border border-danger-500/30'
                                                    : s === 'high' ? 'bg-warning-500/20 text-warning-400 border border-warning-500/30'
                                                        : s === 'medium' ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                                                            : 'bg-surface-600/20 text-surface-300 border border-surface-500/30'
                                                : 'bg-surface-800 text-surface-500 border border-surface-700/50'
                                                }`}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-surface-300 mb-1.5">Description</label>
                                <textarea
                                    placeholder="Detailed description of the finding..."
                                    value={newFinding.description}
                                    onChange={(e) => setNewFinding({ ...newFinding, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 rounded-xl bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50 resize-none"
                                />
                            </div>
                            <PhotoUpload
                                photos={findingPhotos}
                                onPhotosChange={setFindingPhotos}
                            />
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setShowFindingModal(false)}
                                className="px-5 py-2.5 rounded-xl text-sm text-surface-300 hover:text-white hover:bg-surface-700 transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddFinding}
                                className="px-5 py-2.5 rounded-xl bg-danger-500 text-white text-sm font-semibold hover:bg-danger-600 transition-colors cursor-pointer"
                            >
                                Submit Finding
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ExternalDashboard
