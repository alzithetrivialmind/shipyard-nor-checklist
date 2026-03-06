import type { User, Project, ChecklistItem, Finding, Notification, ActivityLog, ChecklistTemplate } from '../types'

// ===== Mock Users =====
export const MOCK_USERS: User[] = [
    {
        id: 'admin-001',
        name: 'Capt. Rizal Pratama',
        email: 'rizal@palma-shipyard.com',
        role: 'admin',
        company: 'Palma Progress Shipyard',
    },
    {
        id: 'int-001',
        name: 'Andi Setiawan',
        email: 'andi@palma-shipyard.com',
        role: 'internal',
        company: 'Palma Progress Shipyard',
    },
    {
        id: 'int-002',
        name: 'Budi Santoso',
        email: 'budi@palma-shipyard.com',
        role: 'internal',
        company: 'Palma Progress Shipyard',
    },
    {
        id: 'ext-001',
        name: 'James Wilson',
        email: 'james@oceanic-marine.com',
        role: 'external',
        company: 'Oceanic Marine Surveyor',
    },
    {
        id: 'ext-002',
        name: 'Sarah Chen',
        email: 'sarah@lloyd-maritime.com',
        role: 'external',
        company: "Lloyd's Maritime Inspection",
    },
]

// ===== Mock Projects =====
export const MOCK_PROJECTS: Project[] = [
    {
        id: 'proj-001',
        name: 'Docking MV. Sejahtera Bahari',
        vesselName: 'MV. Sejahtera Bahari',
        description: 'Annual docking maintenance and inspection for MV. Sejahtera Bahari. Scope includes hull cleaning, propeller inspection, and engine room overhaul.',
        status: 'active',
        createdAt: '2026-02-15T08:00:00Z',
        updatedAt: '2026-03-04T14:30:00Z',
        assignedInternal: ['int-001', 'int-002'],
        assignedExternal: ['ext-001'],
    },
    {
        id: 'proj-002',
        name: 'Docking KM. Nusantara Jaya',
        vesselName: 'KM. Nusantara Jaya',
        description: 'Emergency docking for KM. Nusantara Jaya due to hull damage report. Priority inspection required.',
        status: 'active',
        createdAt: '2026-03-01T10:00:00Z',
        updatedAt: '2026-03-05T09:15:00Z',
        assignedInternal: ['int-001'],
        assignedExternal: ['ext-002'],
    },
    {
        id: 'proj-003',
        name: 'Docking TB. Pacific Star',
        vesselName: 'TB. Pacific Star',
        description: 'Routine docking and special survey for TB. Pacific Star. Includes class renewal survey.',
        status: 'completed',
        createdAt: '2026-01-10T08:00:00Z',
        updatedAt: '2026-02-20T16:00:00Z',
        assignedInternal: ['int-002'],
        assignedExternal: ['ext-001'],
    },
]

// ===== Mock Checklist Items =====
export const MOCK_CHECKLIST_ITEMS: ChecklistItem[] = [
    { id: 'cl-001', projectId: 'proj-001', title: 'Hull Plate Inspection - Port Side', description: 'Inspect hull plates on port side for corrosion, cracks, and deformation. Measure plate thickness.', category: 'Hull & Structure', status: 'accepted', submittedBy: 'int-001', submittedAt: '2026-03-02T09:00:00Z', reviewedBy: 'ext-001', reviewedAt: '2026-03-02T14:00:00Z', photos: [], notes: 'All hull plates within acceptable thickness.' },
    { id: 'cl-002', projectId: 'proj-001', title: 'Hull Plate Inspection - Starboard Side', description: 'Inspect hull plates on starboard side for corrosion, cracks, and deformation.', category: 'Hull & Structure', status: 'submitted', submittedBy: 'int-001', submittedAt: '2026-03-03T10:30:00Z', photos: [], notes: 'Two minor dents found near waterline.' },
    { id: 'cl-003', projectId: 'proj-001', title: 'Propeller Shaft Alignment', description: 'Check propeller shaft alignment and bearing clearances. Record measurements.', category: 'Propulsion System', status: 'issue', submittedBy: 'int-002', submittedAt: '2026-03-03T11:00:00Z', reviewedBy: 'ext-001', reviewedAt: '2026-03-03T15:30:00Z', issueNote: 'Photo quality insufficient. Please provide close-up measurement photos.', photos: [], notes: 'Shaft alignment measured. Slight misalignment detected.' },
    { id: 'cl-004', projectId: 'proj-001', title: 'Main Engine Overhaul - Cylinder Head', description: 'Disassemble and inspect cylinder heads. Check valve seats, springs, and injectors.', category: 'Engine Room', status: 'pending', photos: [], notes: '' },
    { id: 'cl-005', projectId: 'proj-001', title: 'Fire Safety Equipment Inspection', description: 'Inspect all fire extinguishers, hoses, alarms, and sprinkler systems.', category: 'Safety Equipment', status: 'pending', photos: [], notes: '' },
    { id: 'cl-006', projectId: 'proj-001', title: 'Navigation Equipment Test', description: 'Test all navigation equipment: radar, GPS, AIS, ECDIS, compass.', category: 'Navigation & Communication', status: 'accepted', submittedBy: 'int-001', submittedAt: '2026-03-01T14:00:00Z', reviewedBy: 'ext-001', reviewedAt: '2026-03-01T17:00:00Z', photos: [], notes: 'All nav equipment functioning correctly.' },
    { id: 'cl-007', projectId: 'proj-002', title: 'Underwater Hull Survey', description: 'Conduct underwater hull survey to assess extent of reported hull damage.', category: 'Hull & Structure', status: 'submitted', submittedBy: 'int-001', submittedAt: '2026-03-04T08:00:00Z', photos: [], notes: 'Diver survey completed. Found 2 areas of concern.' },
    { id: 'cl-008', projectId: 'proj-002', title: 'Ballast Tank Inspection', description: 'Inspect ballast tanks for structural integrity and coating condition.', category: 'Hull & Structure', status: 'pending', photos: [], notes: '' },
]

// ===== Mock Findings =====
export const MOCK_FINDINGS: Finding[] = [
    { id: 'find-001', projectId: 'proj-001', title: 'Oil Spill Near Engine Room Stairway', description: 'Significant oil spillage on the stairway. Safety hazard for hot work.', location: 'Engine Room Stairway - Deck 2', severity: 'high', status: 'in_progress', reportedBy: 'ext-001', reportedAt: '2026-03-03T10:15:00Z', assignedTo: 'int-001', photos: [], followUps: [{ id: 'fu-001', findingId: 'find-001', message: 'Cleanup crew assigned. Area cordoned off.', photos: [], createdBy: 'int-001', createdAt: '2026-03-03T11:30:00Z' }] },
    { id: 'find-002', projectId: 'proj-001', title: 'Corroded Safety Railing on Upper Deck', description: 'Safety railing shows severe corrosion and structural weakness. Risk of collapse.', location: 'Upper Deck - Port Side Frame 28-32', severity: 'critical', status: 'open', reportedBy: 'ext-001', reportedAt: '2026-03-04T09:00:00Z', photos: [], followUps: [] },
    { id: 'find-003', projectId: 'proj-002', title: 'Missing Fire Extinguisher in Cargo Hold', description: 'Fire extinguisher bracket empty in cargo hold no. 2.', location: 'Cargo Hold No. 2', severity: 'medium', status: 'resolved', reportedBy: 'ext-002', reportedAt: '2026-03-03T14:00:00Z', assignedTo: 'int-001', photos: [], followUps: [{ id: 'fu-002', findingId: 'find-003', message: 'New fire extinguisher installed and bracket secured.', photos: [], createdBy: 'int-001', createdAt: '2026-03-04T08:30:00Z' }] },
]

// ===== Mock Notifications =====
export const MOCK_NOTIFICATIONS: Notification[] = [
    { id: 'notif-001', type: 'issue', title: 'Issue on Propeller Shaft Alignment', message: 'James Wilson flagged an issue: Photo quality insufficient.', projectId: 'proj-001', referenceId: 'cl-003', createdAt: '2026-03-03T15:30:00Z', targetUserId: 'int-002' },
    { id: 'notif-002', type: 'finding', title: 'New Finding: Oil Spill Near Engine Room', message: 'James Wilson reported a high-severity finding.', projectId: 'proj-001', referenceId: 'find-001', createdAt: '2026-03-03T10:15:00Z', targetUserId: 'int-001' },
    { id: 'notif-003', type: 'finding', title: 'CRITICAL: Corroded Safety Railing', message: 'Critical finding reported on upper deck port side.', projectId: 'proj-001', referenceId: 'find-002', createdAt: '2026-03-04T09:00:00Z', targetUserId: 'int-001' },
    { id: 'notif-004', type: 'followup', title: 'Follow-up on Fire Extinguisher Finding', message: 'Andi Setiawan resolved the missing fire extinguisher issue.', projectId: 'proj-002', referenceId: 'find-003', createdAt: '2026-03-04T08:30:00Z', targetUserId: 'ext-002' },
]

// ===== Mock Activity Log =====
export const MOCK_ACTIVITY_LOG: ActivityLog[] = [
    { id: 'act-001', projectId: 'proj-001', action: 'project_created', description: 'Project "Docking MV. Sejahtera Bahari" created', userId: 'admin-001', createdAt: '2026-02-15T08:00:00Z' },
    { id: 'act-002', projectId: 'proj-001', action: 'checklist_submitted', description: 'Navigation Equipment Test submitted for review', userId: 'int-001', referenceId: 'cl-006', createdAt: '2026-03-01T14:00:00Z' },
    { id: 'act-003', projectId: 'proj-001', action: 'checklist_accepted', description: 'Navigation Equipment Test accepted', userId: 'ext-001', referenceId: 'cl-006', createdAt: '2026-03-01T17:00:00Z' },
    { id: 'act-004', projectId: 'proj-001', action: 'checklist_submitted', description: 'Hull Plate Inspection - Port Side submitted', userId: 'int-001', referenceId: 'cl-001', createdAt: '2026-03-02T09:00:00Z' },
    { id: 'act-005', projectId: 'proj-001', action: 'checklist_accepted', description: 'Hull Plate Inspection - Port Side accepted', userId: 'ext-001', referenceId: 'cl-001', createdAt: '2026-03-02T14:00:00Z' },
    { id: 'act-006', projectId: 'proj-001', action: 'finding_reported', description: 'Oil Spill Near Engine Room Stairway reported', userId: 'ext-001', referenceId: 'find-001', createdAt: '2026-03-03T10:15:00Z' },
    { id: 'act-007', projectId: 'proj-001', action: 'checklist_submitted', description: 'Hull Plate Inspection - Starboard Side submitted', userId: 'int-001', referenceId: 'cl-002', createdAt: '2026-03-03T10:30:00Z' },
    { id: 'act-008', projectId: 'proj-001', action: 'checklist_submitted', description: 'Propeller Shaft Alignment submitted', userId: 'int-002', referenceId: 'cl-003', createdAt: '2026-03-03T11:00:00Z' },
    { id: 'act-009', projectId: 'proj-001', action: 'followup_added', description: 'Follow-up added for Oil Spill finding', userId: 'int-001', referenceId: 'find-001', createdAt: '2026-03-03T11:30:00Z' },
    { id: 'act-010', projectId: 'proj-001', action: 'checklist_issue', description: 'Propeller Shaft Alignment flagged with issue', userId: 'ext-001', referenceId: 'cl-003', createdAt: '2026-03-03T15:30:00Z' },
    { id: 'act-011', projectId: 'proj-001', action: 'finding_reported', description: 'Corroded Safety Railing on Upper Deck reported', userId: 'ext-001', referenceId: 'find-002', createdAt: '2026-03-04T09:00:00Z' },
    { id: 'act-012', projectId: 'proj-002', action: 'project_created', description: 'Project "Docking KM. Nusantara Jaya" created', userId: 'admin-001', createdAt: '2026-03-01T10:00:00Z' },
    { id: 'act-013', projectId: 'proj-002', action: 'finding_reported', description: 'Missing Fire Extinguisher reported', userId: 'ext-002', referenceId: 'find-003', createdAt: '2026-03-03T14:00:00Z' },
    { id: 'act-014', projectId: 'proj-002', action: 'checklist_submitted', description: 'Underwater Hull Survey submitted', userId: 'int-001', referenceId: 'cl-007', createdAt: '2026-03-04T08:00:00Z' },
    { id: 'act-015', projectId: 'proj-002', action: 'finding_resolved', description: 'Missing Fire Extinguisher resolved', userId: 'int-001', referenceId: 'find-003', createdAt: '2026-03-04T08:30:00Z' },
]

// ===== Mock Checklist Templates =====
export const MOCK_TEMPLATES: ChecklistTemplate[] = [
    {
        id: 'tmpl-001',
        name: 'Standard Docking Inspection',
        description: 'Comprehensive template for routine annual docking. Covers hull, propulsion, engine room, safety, and navigation.',
        createdBy: 'admin-001',
        createdAt: '2026-01-01T08:00:00Z',
        items: [
            { title: 'Hull Plate Inspection - Port Side', description: 'Inspect hull plates on port side.', category: 'Hull & Structure' },
            { title: 'Hull Plate Inspection - Starboard Side', description: 'Inspect hull plates on starboard side.', category: 'Hull & Structure' },
            { title: 'Bottom Plate Inspection', description: 'Inspect bottom plating, measure thickness.', category: 'Hull & Structure' },
            { title: 'Propeller Shaft Alignment', description: 'Check shaft alignment and bearing clearances.', category: 'Propulsion System' },
            { title: 'Rudder Inspection', description: 'Inspect rudder, rudder stock, and pintles.', category: 'Propulsion System' },
            { title: 'Main Engine Overhaul', description: 'Inspect cylinder heads, valves, injectors.', category: 'Engine Room' },
            { title: 'Auxiliary Engine Check', description: 'Inspect auxiliary engines and generators.', category: 'Engine Room' },
            { title: 'Fire Safety Equipment', description: 'Inspect fire extinguishers, hoses, alarms.', category: 'Safety Equipment' },
            { title: 'Life Saving Appliances', description: 'Inspect lifeboats, life rafts, life jackets.', category: 'Safety Equipment' },
            { title: 'Navigation Equipment Test', description: 'Test radar, GPS, AIS, ECDIS, compass.', category: 'Navigation & Communication' },
        ],
    },
    {
        id: 'tmpl-002',
        name: 'Emergency Damage Survey',
        description: 'Focused template for emergency docking due to hull or machinery damage.',
        createdBy: 'admin-001',
        createdAt: '2026-01-15T08:00:00Z',
        items: [
            { title: 'Underwater Hull Survey', description: 'Diver survey for hull integrity.', category: 'Hull & Structure' },
            { title: 'Damage Area Assessment', description: 'Detailed assessment of damaged areas.', category: 'Hull & Structure' },
            { title: 'Structural Integrity Check', description: 'Check frames and bulkheads near damage.', category: 'Hull & Structure' },
            { title: 'Watertight Integrity Test', description: 'Test watertight doors and hatches.', category: 'Safety' },
            { title: 'Ballast Tank Inspection', description: 'Inspect ballast tanks for integrity.', category: 'Hull & Structure' },
        ],
    },
]
