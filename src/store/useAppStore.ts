import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Project, ChecklistItem, Finding, Notification, ActivityLog, ChecklistTemplate } from '../types'
import { MOCK_USERS, MOCK_PROJECTS, MOCK_CHECKLIST_ITEMS, MOCK_FINDINGS, MOCK_NOTIFICATIONS } from '../data/mockData'
import { MOCK_ACTIVITY_LOG, MOCK_TEMPLATES } from '../data/mockData'

interface AppState {
    // Auth
    currentUser: User | null
    users: User[]
    setUsers: (users: User[]) => void
    setCurrentUser: (user: User | null) => void

    // Projects
    projects: Project[]
    addProject: (project: Project) => void
    updateProject: (id: string, updates: Partial<Project>) => void

    // Checklists
    checklistItems: ChecklistItem[]
    addChecklistItem: (item: ChecklistItem) => void
    updateChecklistItem: (id: string, updates: Partial<ChecklistItem>) => void

    // Findings
    findings: Finding[]
    addFinding: (finding: Finding) => void
    updateFinding: (id: string, updates: Partial<Finding>) => void

    // Notifications
    notifications: Notification[]
    addNotification: (notification: Notification) => void
    markNotificationRead: (id: string) => void

    // Activity Log
    activityLog: ActivityLog[]
    addActivityLog: (entry: ActivityLog) => void
    getProjectActivity: (projectId: string) => ActivityLog[]

    // Templates
    templates: ChecklistTemplate[]
    addTemplate: (template: ChecklistTemplate) => void
    applyTemplate: (templateId: string, projectId: string) => void

    // Helpers
    getProjectById: (id: string) => Project | undefined
    getChecklistByProject: (projectId: string) => ChecklistItem[]
    getFindingsByProject: (projectId: string) => Finding[]
    getUnreadNotifications: () => Notification[]
    getUserById: (id: string) => User | undefined
    canGenerateNOR: (projectId: string) => boolean
}

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            // Auth
            currentUser: null,
            users: MOCK_USERS,

            setCurrentUser: (user) => set({ currentUser: user }),
            setUsers: (users) => set({ users }),

            // Projects
            projects: MOCK_PROJECTS,

            addProject: (project) =>
                set((state) => ({ projects: [...state.projects, project] })),

            updateProject: (id, updates) =>
                set((state) => ({
                    projects: state.projects.map((p) =>
                        p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
                    ),
                })),

            // Checklists
            checklistItems: MOCK_CHECKLIST_ITEMS,

            addChecklistItem: (item) =>
                set((state) => ({ checklistItems: [...state.checklistItems, item] })),

            updateChecklistItem: (id, updates) =>
                set((state) => ({
                    checklistItems: state.checklistItems.map((item) =>
                        item.id === id ? { ...item, ...updates } : item
                    ),
                })),

            // Findings
            findings: MOCK_FINDINGS,

            addFinding: (finding) =>
                set((state) => ({ findings: [...state.findings, finding] })),

            updateFinding: (id, updates) =>
                set((state) => ({
                    findings: state.findings.map((f) =>
                        f.id === id ? { ...f, ...updates } : f
                    ),
                })),

            // Notifications
            notifications: MOCK_NOTIFICATIONS,

            addNotification: (notification) =>
                set((state) => ({ notifications: [notification, ...state.notifications] })),

            markNotificationRead: (id) =>
                set((state) => ({
                    notifications: state.notifications.map((n) =>
                        n.id === id ? { ...n, readAt: new Date().toISOString() } : n
                    ),
                })),

            // Activity Log
            activityLog: MOCK_ACTIVITY_LOG,

            addActivityLog: (entry) =>
                set((state) => ({ activityLog: [entry, ...state.activityLog] })),

            getProjectActivity: (projectId) =>
                get().activityLog
                    .filter((a) => a.projectId === projectId)
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),

            // Templates
            templates: MOCK_TEMPLATES,

            addTemplate: (template) =>
                set((state) => ({ templates: [...state.templates, template] })),

            applyTemplate: (templateId, projectId) => {
                const template = get().templates.find((t) => t.id === templateId)
                if (!template) return
                const newItems: ChecklistItem[] = template.items.map((item, i) => ({
                    id: `cl-${projectId}-${Date.now()}-${i}`,
                    projectId,
                    title: item.title,
                    description: item.description,
                    category: item.category,
                    status: 'pending' as const,
                    photos: [],
                    notes: '',
                }))
                set((state) => ({
                    checklistItems: [...state.checklistItems, ...newItems],
                }))
            },

            // Helpers
            getProjectById: (id) => get().projects.find((p) => p.id === id),

            getChecklistByProject: (projectId) =>
                get().checklistItems.filter((item) => item.projectId === projectId),

            getFindingsByProject: (projectId) =>
                get().findings.filter((f) => f.projectId === projectId),

            getUnreadNotifications: () => {
                const { notifications, currentUser } = get()
                if (!currentUser) return []
                return notifications.filter(
                    (n) => n.targetUserId === currentUser.id && !n.readAt
                )
            },

            getUserById: (id) => get().users.find((u) => u.id === id),

            canGenerateNOR: (projectId) => {
                const checklists = get().checklistItems.filter((c) => c.projectId === projectId)
                const findings = get().findings.filter((f) => f.projectId === projectId)

                if (checklists.length === 0) return false

                const allChecklistsDone = checklists.every((c) => c.status === 'accepted')
                const allFindingsClosed = findings.every(
                    (f) => f.status === 'resolved' || f.status === 'closed'
                )

                return allChecklistsDone && allFindingsClosed
            },
        }),
        {
            name: 'nor-checklist-storage',
            partialize: (state) => ({
                currentUser: state.currentUser,
            }),
        }
    )
)
