// ===== User & Auth Types =====
export type UserRole = 'admin' | 'internal' | 'external'

export interface User {
    id: string
    name: string
    email: string
    role: UserRole
    avatar?: string
    company?: string
}

// ===== Project Types =====
export type ProjectStatus = 'active' | 'completed' | 'archived'

export interface Project {
    id: string
    name: string
    vesselName: string
    description: string
    status: ProjectStatus
    createdAt: string
    updatedAt: string
    assignedInternal: string[]  // User IDs
    assignedExternal: string[]  // User IDs
    checklistTemplateId?: string
}

// ===== Checklist Types =====
export type ChecklistItemStatus = 'pending' | 'submitted' | 'accepted' | 'issue'

export interface ChecklistItem {
    id: string
    projectId: string
    title: string
    description: string
    category: string
    status: ChecklistItemStatus
    submittedBy?: string       // User ID
    submittedAt?: string
    reviewedBy?: string        // User ID
    reviewedAt?: string
    issueNote?: string
    photos: string[]           // URLs / base64
    notes: string
}

// ===== Finding Types =====
export type FindingStatus = 'open' | 'in_progress' | 'resolved' | 'closed'
export type FindingSeverity = 'low' | 'medium' | 'high' | 'critical'

export interface Finding {
    id: string
    projectId: string
    title: string
    description: string
    location: string
    severity: FindingSeverity
    status: FindingStatus
    reportedBy: string         // User ID
    reportedAt: string
    assignedTo?: string        // User ID
    photos: string[]
    followUps: FollowUp[]
}

export interface FollowUp {
    id: string
    findingId: string
    message: string
    photos: string[]
    createdBy: string          // User ID
    createdAt: string
}

// ===== Notification Types =====
export type NotificationType = 'issue' | 'finding' | 'followup' | 'status_change'

export interface Notification {
    id: string
    type: NotificationType
    title: string
    message: string
    projectId: string
    referenceId: string        // Checklist/Finding ID
    createdAt: string
    readAt?: string
    targetUserId: string
}

// ===== NOR Types =====
export type NORStatus = 'blocked' | 'ready' | 'signed'

export interface NORDocument {
    id: string
    projectId: string
    status: NORStatus
    generatedAt?: string
    signedByInternal?: string
    signedByExternal?: string
    signedAt?: string
    pdfUrl?: string
}

// ===== Activity Log Types =====
export type ActivityAction =
    | 'project_created'
    | 'checklist_submitted'
    | 'checklist_accepted'
    | 'checklist_issue'
    | 'finding_reported'
    | 'finding_resolved'
    | 'finding_closed'
    | 'followup_added'
    | 'nor_generated'

export interface ActivityLog {
    id: string
    projectId: string
    action: ActivityAction
    description: string
    userId: string
    referenceId?: string    // Checklist/Finding ID
    createdAt: string
}

// ===== Checklist Template Types =====
export interface ChecklistTemplate {
    id: string
    name: string
    description: string
    items: TemplateItem[]
    createdBy: string
    createdAt: string
}

export interface TemplateItem {
    title: string
    description: string
    category: string
}
