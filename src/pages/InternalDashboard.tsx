import React, { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import PhotoUpload from '../components/PhotoUpload'
import {
    ClipboardList,
    CheckCircle2,
    Clock,
    AlertTriangle,
    Send,
    ChevronDown,
    ChevronUp,
    MessageSquare,
    Ship,
} from 'lucide-react'

const InternalDashboard: React.FC = () => {
    const currentUser = useAppStore((s) => s.currentUser)
    const projects = useAppStore((s) => s.projects)
    const checklistItems = useAppStore((s) => s.checklistItems)
    const findings = useAppStore((s) => s.findings)
    const updateChecklistItem = useAppStore((s) => s.updateChecklistItem)
    const updateFinding = useAppStore((s) => s.updateFinding)
    const getUserById = useAppStore((s) => s.getUserById)
    const [selectedProject, setSelectedProject] = useState<string | null>(null)
    const [expandedItem, setExpandedItem] = useState<string | null>(null)
    const [noteInput, setNoteInput] = useState('')
    const [photoState, setPhotoState] = useState<Record<string, string[]>>({})
    const [activeTab, setActiveTab] = useState<'checklists' | 'issues'>('checklists')

    const getPhotos = (id: string) => photoState[id] || []
    const setPhotos = (id: string, photos: string[]) => setPhotoState((prev) => ({ ...prev, [id]: photos }))

    if (!currentUser) return null

    // Only show projects assigned to this user
    const myProjects = projects.filter(
        (p) => p.assignedInternal.includes(currentUser.id) && p.status === 'active'
    )

    const currentProjectId = selectedProject || myProjects[0]?.id
    const currentProject = myProjects.find((p) => p.id === currentProjectId)

    const projectChecklists = checklistItems.filter((c) => c.projectId === currentProjectId)
    const pendingItems = projectChecklists.filter((c) => c.status === 'pending')
    const issueItems = projectChecklists.filter((c) => c.status === 'issue')
    const submittedItems = projectChecklists.filter((c) => c.status === 'submitted')
    const acceptedItems = projectChecklists.filter((c) => c.status === 'accepted')

    const myFindings = findings.filter(
        (f) => f.projectId === currentProjectId && (f.assignedTo === currentUser.id || f.status === 'open')
    )

    const handleSubmitChecklist = (itemId: string) => {
        updateChecklistItem(itemId, {
            status: 'submitted',
            submittedBy: currentUser.id,
            submittedAt: new Date().toISOString(),
            notes: noteInput || 'Submitted for review.',
            photos: getPhotos(itemId),
        })
        setNoteInput('')
        setPhotoState((prev) => { const next = { ...prev }; delete next[itemId]; return next })
        setExpandedItem(null)
    }

    const handleFollowUpFinding = (findingId: string) => {
        const finding = findings.find((f) => f.id === findingId)
        if (!finding || !noteInput) return
        updateFinding(findingId, {
            status: 'resolved',
            followUps: [
                ...finding.followUps,
                {
                    id: `fu-${Date.now()}`,
                    findingId,
                    message: noteInput,
                    photos: getPhotos(findingId),
                    createdBy: currentUser.id,
                    createdAt: new Date().toISOString(),
                },
            ],
        })
        setNoteInput('')
        setExpandedItem(null)
    }

    const statusIcon = (status: string) => {
        if (status === 'pending') return <Clock className="w-4 h-4 text-surface-400" />
        if (status === 'submitted') return <Send className="w-4 h-4 text-primary-400" />
        if (status === 'accepted') return <CheckCircle2 className="w-4 h-4 text-success-400" />
        return <AlertTriangle className="w-4 h-4 text-warning-400" />
    }

    const statusBadge = (status: string) => {
        if (status === 'pending') return 'badge bg-surface-700/50 text-surface-300 border border-surface-600/30'
        if (status === 'submitted') return 'badge badge-info'
        if (status === 'accepted') return 'badge badge-success'
        return 'badge badge-warning'
    }

    return (
        <div>
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white">My Workspace</h1>
                <p className="text-surface-400 text-sm mt-1">Checklist execution & follow-up</p>
            </div>

            {/* Project Selector */}
            {myProjects.length > 1 && (
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {myProjects.map((p) => (
                        <button
                            key={p.id}
                            onClick={() => setSelectedProject(p.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${currentProjectId === p.id
                                ? 'bg-primary-500/15 text-primary-400 border border-primary-500/30'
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
                    {/* Stats Summary */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="glass-card p-4 text-center">
                            <p className="text-2xl font-bold text-white">{pendingItems.length}</p>
                            <p className="text-xs text-surface-400">Pending</p>
                        </div>
                        <div className="glass-card p-4 text-center">
                            <p className="text-2xl font-bold text-primary-400">{submittedItems.length}</p>
                            <p className="text-xs text-surface-400">Submitted</p>
                        </div>
                        <div className="glass-card p-4 text-center">
                            <p className="text-2xl font-bold text-warning-400">{issueItems.length}</p>
                            <p className="text-xs text-surface-400">Issues</p>
                        </div>
                        <div className="glass-card p-4 text-center">
                            <p className="text-2xl font-bold text-success-400">{acceptedItems.length}</p>
                            <p className="text-xs text-surface-400">Accepted</p>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 mb-6 bg-surface-800/50 rounded-xl p-1 w-fit">
                        <button
                            onClick={() => setActiveTab('checklists')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${activeTab === 'checklists' ? 'bg-primary-500/20 text-primary-400' : 'text-surface-400 hover:text-white'
                                }`}
                        >
                            <ClipboardList className="w-4 h-4 inline mr-1.5" />
                            Checklists ({projectChecklists.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('issues')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${activeTab === 'issues' ? 'bg-warning-500/20 text-warning-400' : 'text-surface-400 hover:text-white'
                                }`}
                        >
                            <AlertTriangle className="w-4 h-4 inline mr-1.5" />
                            Issues & Findings ({issueItems.length + myFindings.length})
                        </button>
                    </div>

                    {/* Checklist Tab */}
                    {activeTab === 'checklists' && (
                        <div className="space-y-3">
                            {projectChecklists.map((item) => (
                                <div key={item.id} className="glass-card overflow-hidden">
                                    <button
                                        onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                                        className="w-full flex items-center justify-between p-4 cursor-pointer"
                                    >
                                        <div className="flex items-center gap-3">
                                            {statusIcon(item.status)}
                                            <div className="text-left">
                                                <p className="text-sm font-medium text-white">{item.title}</p>
                                                <p className="text-xs text-surface-400">{item.category}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={statusBadge(item.status)}>
                                                {item.status === 'pending' ? 'Pending' : item.status === 'submitted' ? 'Submitted' : item.status === 'accepted' ? 'Accepted' : 'Issue'}
                                            </span>
                                            {expandedItem === item.id ? <ChevronUp className="w-4 h-4 text-surface-400" /> : <ChevronDown className="w-4 h-4 text-surface-400" />}
                                        </div>
                                    </button>

                                    {expandedItem === item.id && (
                                        <div className="px-4 pb-4 border-t border-surface-700/30 pt-4 animate-fade-in">
                                            <p className="text-sm text-surface-300 mb-4">{item.description}</p>

                                            {item.status === 'issue' && item.issueNote && (
                                                <div className="p-3 rounded-lg bg-warning-500/10 border border-warning-500/20 mb-4">
                                                    <p className="text-xs font-semibold text-warning-400 mb-1">⚠️ Issue from Surveyor:</p>
                                                    <p className="text-sm text-surface-300">{item.issueNote}</p>
                                                    {item.reviewedBy && (
                                                        <p className="text-xs text-surface-500 mt-1">— {getUserById(item.reviewedBy)?.name}</p>
                                                    )}
                                                </div>
                                            )}

                                            {(item.status === 'pending' || item.status === 'issue') && (
                                                <div className="space-y-3">
                                                    <textarea
                                                        placeholder="Add notes/description of work done..."
                                                        value={expandedItem === item.id ? noteInput : ''}
                                                        onChange={(e) => setNoteInput(e.target.value)}
                                                        rows={2}
                                                        className="w-full px-3 py-2 rounded-lg bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50 resize-none"
                                                    />
                                                    <PhotoUpload
                                                        photos={getPhotos(item.id)}
                                                        onPhotosChange={(p) => setPhotos(item.id, p)}
                                                    />
                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            onClick={() => handleSubmitChecklist(item.id)}
                                                            className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
                                                        >
                                                            <Send className="w-4 h-4" />
                                                            Submit
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                            {item.status === 'submitted' && (
                                                <div className="p-3 rounded-lg bg-primary-500/10 border border-primary-500/20">
                                                    <p className="text-xs text-primary-400 font-medium">✓ Submitted, waiting for surveyor review</p>
                                                    {item.notes && <p className="text-sm text-surface-300 mt-1">{item.notes}</p>}
                                                </div>
                                            )}

                                            {item.status === 'accepted' && (
                                                <div className="p-3 rounded-lg bg-success-500/10 border border-success-500/20">
                                                    <p className="text-xs text-success-400 font-medium">✓ Accepted by surveyor</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Issues & Findings Tab */}
                    {activeTab === 'issues' && (
                        <div className="space-y-3">
                            {issueItems.length === 0 && myFindings.length === 0 ? (
                                <div className="glass-card p-12 text-center">
                                    <CheckCircle2 className="w-10 h-10 text-success-400 mx-auto mb-3" />
                                    <p className="text-surface-300">No issues or findings to resolve. Great work!</p>
                                </div>
                            ) : (
                                <>
                                    {myFindings.map((finding) => (
                                        <div key={finding.id} className="glass-card overflow-hidden">
                                            <button
                                                onClick={() => setExpandedItem(expandedItem === finding.id ? null : finding.id)}
                                                className="w-full flex items-center justify-between p-4 cursor-pointer"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <AlertTriangle className={`w-4 h-4 ${finding.severity === 'critical' ? 'text-danger-400' : finding.severity === 'high' ? 'text-warning-400' : 'text-surface-400'}`} />
                                                    <div className="text-left">
                                                        <p className="text-sm font-medium text-white">{finding.title}</p>
                                                        <p className="text-xs text-surface-400">{finding.location}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className={`badge ${finding.severity === 'critical' ? 'badge-danger' : finding.severity === 'high' ? 'badge-warning' : 'badge-info'}`}>
                                                        {finding.severity}
                                                    </span>
                                                    {expandedItem === finding.id ? <ChevronUp className="w-4 h-4 text-surface-400" /> : <ChevronDown className="w-4 h-4 text-surface-400" />}
                                                </div>
                                            </button>

                                            {expandedItem === finding.id && (
                                                <div className="px-4 pb-4 border-t border-surface-700/30 pt-4 animate-fade-in">
                                                    <p className="text-sm text-surface-300 mb-3">{finding.description}</p>
                                                    <p className="text-xs text-surface-500 mb-4">Reported by: {getUserById(finding.reportedBy)?.name}</p>

                                                    {/* Follow-ups */}
                                                    {finding.followUps.length > 0 && (
                                                        <div className="mb-4 space-y-2">
                                                            <p className="text-xs font-semibold text-surface-400 uppercase tracking-wider">Follow-ups</p>
                                                            {finding.followUps.map((fu) => (
                                                                <div key={fu.id} className="p-3 rounded-lg bg-surface-800/50 border border-surface-700/30">
                                                                    <p className="text-sm text-surface-300">{fu.message}</p>
                                                                    <p className="text-xs text-surface-500 mt-1">{getUserById(fu.createdBy)?.name} — {new Date(fu.createdAt).toLocaleDateString()}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {(finding.status === 'open' || finding.status === 'in_progress') && (
                                                        <div className="space-y-3">
                                                            <textarea
                                                                placeholder="Describe the corrective action taken..."
                                                                value={expandedItem === finding.id ? noteInput : ''}
                                                                onChange={(e) => setNoteInput(e.target.value)}
                                                                rows={2}
                                                                className="w-full px-3 py-2 rounded-lg bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50 resize-none"
                                                            />
                                                            <PhotoUpload
                                                                photos={getPhotos(finding.id)}
                                                                onPhotosChange={(p) => setPhotos(finding.id, p)}
                                                            />
                                                            <div className="flex items-center gap-3">
                                                                <button
                                                                    onClick={() => handleFollowUpFinding(finding.id)}
                                                                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-success-500 text-white text-sm font-medium hover:bg-success-600 transition-colors cursor-pointer"
                                                                >
                                                                    <MessageSquare className="w-4 h-4" />
                                                                    Submit Resolution
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

export default InternalDashboard
