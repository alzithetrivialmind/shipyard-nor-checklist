import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../store/useAppStore'
import {
    Ship,
    Plus,
    FolderOpen,
    AlertTriangle,
    CheckCircle2,
    TrendingUp,
    X,
    ExternalLink,
    FileText,
    Users
} from 'lucide-react'

const AdminDashboard: React.FC = () => {
    const projects = useAppStore((s) => s.projects)
    const checklistItems = useAppStore((s) => s.checklistItems)
    const findings = useAppStore((s) => s.findings)
    const users = useAppStore((s) => s.users)
    const addProject = useAppStore((s) => s.addProject)
    const templates = useAppStore((s) => s.templates)
    const applyTemplate = useAppStore((s) => s.applyTemplate)
    const addActivityLog = useAppStore((s) => s.addActivityLog)
    const currentUser = useAppStore((s) => s.currentUser)
    const navigate = useNavigate()
    const [showModal, setShowModal] = useState(false)
    const [newProject, setNewProject] = useState({
        name: '',
        vesselName: '',
        description: '',
        assignedInternal: [] as string[],
        assignedExternal: [] as string[],
        templateId: '',
    })

    const activeProjects = projects.filter((p) => p.status === 'active')
    const totalIssues = checklistItems.filter((c) => c.status === 'issue').length
    const openFindings = findings.filter((f) => f.status === 'open' || f.status === 'in_progress').length

    const getProjectProgress = (projectId: string) => {
        const items = checklistItems.filter((c) => c.projectId === projectId)
        if (items.length === 0) return 0
        const done = items.filter((c) => c.status === 'accepted').length
        return Math.round((done / items.length) * 100)
    }

    const getProjectIssues = (projectId: string) =>
        checklistItems.filter((c) => c.projectId === projectId && c.status === 'issue').length

    const getProjectFindings = (projectId: string) =>
        findings.filter((f) => f.projectId === projectId && (f.status === 'open' || f.status === 'in_progress')).length

    const handleAddProject = () => {
        if (!newProject.name || !newProject.vesselName) return
        const project = {
            id: `proj-${Date.now()}`,
            name: newProject.name,
            vesselName: newProject.vesselName,
            description: newProject.description,
            status: 'active' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            assignedInternal: newProject.assignedInternal,
            assignedExternal: newProject.assignedExternal,
        }
        addProject(project)
        if (newProject.templateId) {
            applyTemplate(newProject.templateId, project.id)
        }
        if (currentUser) {
            addActivityLog({ id: `act-${Date.now()}`, projectId: project.id, action: 'project_created', description: `Project "${project.name}" created`, userId: currentUser.id, createdAt: new Date().toISOString() })
        }
        setNewProject({ name: '', vesselName: '', description: '', assignedInternal: [], assignedExternal: [], templateId: '' })
        setShowModal(false)
    }

    const toggleUser = (userId: string, type: 'internal' | 'external') => {
        setNewProject((prev) => {
            const key = type === 'internal' ? 'assignedInternal' : 'assignedExternal'
            const arr = prev[key]
            return {
                ...prev,
                [key]: arr.includes(userId) ? arr.filter((id) => id !== userId) : [...arr, userId],
            }
        })
    }

    return (
        <div className="space-y-6 pb-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Dashboard</h1>
                    <p className="text-slate-500 text-sm mt-1">Overview of all active vessels and inspections.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="btn-primary flex items-center gap-2"
                    type="button"
                >
                    <Plus className="w-4 h-4" />
                    New Project
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="card p-5">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Projects</p>
                            <p className="text-3xl font-bold text-slate-900 mt-2">{activeProjects.length}</p>
                        </div>
                        <div className="p-2 bg-blue-50 rounded-lg">
                            <FolderOpen className="w-5 h-5 text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="card p-5">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Checklists</p>
                            <p className="text-3xl font-bold text-slate-900 mt-2">{checklistItems.length}</p>
                        </div>
                        <div className="p-2 bg-emerald-50 rounded-lg">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        </div>
                    </div>
                </div>

                <div className="card p-5">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Open Issues</p>
                            <p className="text-3xl font-bold text-slate-900 mt-2">{totalIssues}</p>
                        </div>
                        <div className="p-2 bg-amber-50 rounded-lg">
                            <AlertTriangle className="w-5 h-5 text-amber-600" />
                        </div>
                    </div>
                </div>

                <div className="card p-5">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Findings</p>
                            <p className="text-3xl font-bold text-slate-900 mt-2">{openFindings}</p>
                        </div>
                        <div className="p-2 bg-red-50 rounded-lg">
                            <TrendingUp className="w-5 h-5 text-red-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Projects Table */}
            <div className="card">
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
                    <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                        <Ship className="w-4 h-4 text-slate-500" />
                        Fleet Overview
                    </h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left bg-white">
                        <thead>
                            <tr className="border-b border-slate-200">
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Project</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Progress</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Issues</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Findings</th>
                                <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {projects.map((project) => {
                                const progress = getProjectProgress(project.id)
                                const issues = getProjectIssues(project.id)
                                const projectFindings = getProjectFindings(project.id)
                                return (
                                    <tr
                                        key={project.id}
                                        onClick={() => navigate(`/admin/project/${project.id}`)}
                                        className="hover:bg-slate-50 transition-colors cursor-pointer"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200">
                                                    <Ship className="w-5 h-5 text-slate-600" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-900">{project.vesselName}</p>
                                                    <p className="text-xs text-slate-500 mt-0.5">{project.name}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`badge ${project.status === 'active' ? 'badge-info' : project.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                                                {project.status === 'active' ? 'Active' : project.status === 'completed' ? 'Completed' : 'Archived'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${progress === 100 ? 'bg-emerald-500' : 'bg-blue-600'}`}
                                                        style={{ width: `${progress}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs font-medium text-slate-700 w-8">{progress}%</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {issues > 0 ? (
                                                <span className="badge badge-warning">{issues}</span>
                                            ) : (
                                                <span className="text-slate-400 font-medium">—</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {projectFindings > 0 ? (
                                                <span className="badge badge-danger">{projectFindings}</span>
                                            ) : (
                                                <span className="text-slate-400 font-medium">—</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors">
                                                <ExternalLink className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Slide-over Modal for New Project */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
                        onClick={() => setShowModal(false)}
                    />

                    {/* Drawer Panel */}
                    <div className="relative w-full max-w-md h-full bg-white border-l border-slate-200 shadow-2xl flex flex-col">
                        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-white">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">New Project</h2>
                                <p className="text-sm text-slate-500">Create a new inspection scope</p>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto space-y-6 flex-1">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Project Name</label>
                                <input
                                    type="text"
                                    placeholder='e.g., "Docking MV. Garuda"'
                                    value={newProject.name}
                                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                                    className="input-base"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Vessel Name</label>
                                <input
                                    type="text"
                                    placeholder='e.g., "MV. Garuda"'
                                    value={newProject.vesselName}
                                    onChange={(e) => setNewProject({ ...newProject, vesselName: e.target.value })}
                                    className="input-base"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Scope Description</label>
                                <textarea
                                    placeholder="Project technical scope..."
                                    value={newProject.description}
                                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                                    rows={4}
                                    className="input-base resize-none"
                                />
                            </div>

                            <div className="space-y-5 pt-5 border-t border-slate-100">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                        <Users className="w-4 h-4 text-blue-600" /> Internal Assignment
                                    </label>
                                    <div className="flex flex-wrap gap-2 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                                        {users.filter((u) => u.role === 'internal').map((u) => (
                                            <button
                                                key={u.id}
                                                type="button"
                                                onClick={() => toggleUser(u.id, 'internal')}
                                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors border ${newProject.assignedInternal.includes(u.id)
                                                    ? 'bg-blue-600 text-white border-blue-600'
                                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                                    }`}
                                            >
                                                {u.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                        <Users className="w-4 h-4 text-emerald-600" /> External Auditors
                                    </label>
                                    <div className="flex flex-wrap gap-2 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                                        {users.filter((u) => u.role === 'external').map((u) => (
                                            <button
                                                key={u.id}
                                                type="button"
                                                onClick={() => toggleUser(u.id, 'external')}
                                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors border ${newProject.assignedExternal.includes(u.id)
                                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                                    }`}
                                            >
                                                {u.name} — {u.company}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-slate-600" /> Apply Template
                                    </label>
                                    <select
                                        value={newProject.templateId}
                                        onChange={(e) => setNewProject({ ...newProject, templateId: e.target.value })}
                                        className="input-base"
                                    >
                                        <option value="">Blank (No Template)</option>
                                        {templates.map((t) => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 sm:p-6 border-t border-slate-200 bg-slate-50">
                            <button
                                onClick={handleAddProject}
                                className="btn-primary w-full"
                            >
                                Initialize Project
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AdminDashboard
