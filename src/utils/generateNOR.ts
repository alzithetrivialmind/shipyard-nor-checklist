import { jsPDF } from 'jspdf'
import type { Project, ChecklistItem, Finding, User } from '../types'

interface NORGenerationData {
    project: Project
    checklists: ChecklistItem[]
    findings: Finding[]
    internalSignatory: User
    externalSignatory: User
    allUsers: User[]
}

export function generateNORPdf(data: NORGenerationData) {
    const { project, checklists, findings, internalSignatory, externalSignatory, allUsers } = data
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    const margin = 20
    let y = 20

    const getUserName = (id: string) => allUsers.find((u) => u.id === id)?.name || 'Unknown'

    // --- HEADER ---
    doc.setFillColor(15, 23, 42)
    doc.rect(0, 0, pageWidth, 45, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFontSize(18)
    doc.setFont('helvetica', 'bold')
    doc.text('NOTICE OF READINESS', pageWidth / 2, 18, { align: 'center' })

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text('PALMA PROGRESS SHIPYARD', pageWidth / 2, 26, { align: 'center' })

    doc.setFontSize(8)
    doc.text(`Document generated: ${new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'medium' })}`, pageWidth / 2, 34, { align: 'center' })
    doc.text(`NOR ID: NOR-${project.id.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`, pageWidth / 2, 40, { align: 'center' })

    y = 55

    // --- PROJECT INFO ---
    doc.setTextColor(30, 41, 59)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('PROJECT INFORMATION', margin, y)
    y += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(71, 85, 105)
    const projectInfo = [
        ['Project Name', project.name],
        ['Vessel Name', project.vesselName],
        ['Description', project.description],
        ['Status', 'COMPLETED - NOR ISSUED'],
        ['Created', new Date(project.createdAt).toLocaleDateString('id-ID')],
        ['Completed', new Date().toLocaleDateString('id-ID')],
    ]

    projectInfo.forEach(([label, value]) => {
        doc.setFont('helvetica', 'bold')
        doc.text(`${label}:`, margin, y)
        doc.setFont('helvetica', 'normal')
        const lines = doc.splitTextToSize(value, pageWidth - margin * 2 - 45)
        doc.text(lines, margin + 45, y)
        y += lines.length * 5 + 2
    })

    y += 5

    // --- CHECKLIST SUMMARY ---
    doc.setTextColor(30, 41, 59)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('CHECKLIST SUMMARY', margin, y)
    y += 8

    // Table header
    doc.setFillColor(241, 245, 249)
    doc.rect(margin, y - 4, pageWidth - margin * 2, 8, 'F')
    doc.setFontSize(8)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(71, 85, 105)
    doc.text('#', margin + 2, y)
    doc.text('Item', margin + 10, y)
    doc.text('Category', margin + 90, y)
    doc.text('Status', margin + 130, y)
    doc.text('Submitted By', margin + 150, y)
    y += 7

    // Table rows
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)
    checklists.forEach((item, index) => {
        if (y > 270) {
            doc.addPage()
            y = 20
        }
        doc.setTextColor(30, 41, 59)
        doc.text(`${index + 1}`, margin + 2, y)
        const titleLines = doc.splitTextToSize(item.title, 75)
        doc.text(titleLines, margin + 10, y)
        doc.text(item.category, margin + 90, y)

        // Status color
        doc.setTextColor(34, 197, 94) // green
        doc.text('ACCEPTED', margin + 130, y)

        doc.setTextColor(71, 85, 105)
        doc.text(getUserName(item.submittedBy || ''), margin + 150, y)
        y += titleLines.length * 4 + 3

        // Draw separator line
        doc.setDrawColor(226, 232, 240)
        doc.line(margin, y - 1, pageWidth - margin, y - 1)
    })

    y += 8

    // --- FINDINGS SUMMARY ---
    if (y > 240) { doc.addPage(); y = 20 }

    doc.setTextColor(30, 41, 59)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('FINDINGS SUMMARY', margin, y)
    y += 8

    if (findings.length === 0) {
        doc.setFontSize(9)
        doc.setFont('helvetica', 'italic')
        doc.setTextColor(100, 116, 139)
        doc.text('No findings were reported during this inspection.', margin, y)
        y += 8
    } else {
        findings.forEach((finding, index) => {
            if (y > 260) { doc.addPage(); y = 20 }

            doc.setFontSize(9)
            doc.setFont('helvetica', 'bold')
            doc.setTextColor(30, 41, 59)
            doc.text(`Finding #${index + 1}: ${finding.title}`, margin, y)
            y += 5

            doc.setFont('helvetica', 'normal')
            doc.setFontSize(8)
            doc.setTextColor(71, 85, 105)
            doc.text(`Location: ${finding.location}  |  Severity: ${finding.severity.toUpperCase()}  |  Status: RESOLVED`, margin, y)
            y += 5

            const descLines = doc.splitTextToSize(finding.description, pageWidth - margin * 2)
            doc.text(descLines, margin, y)
            y += descLines.length * 4 + 3

            if (finding.followUps.length > 0) {
                doc.setFont('helvetica', 'italic')
                doc.text(`Resolution: ${finding.followUps[finding.followUps.length - 1].message}`, margin + 5, y)
                y += 5
                doc.text(`Resolved by: ${getUserName(finding.followUps[finding.followUps.length - 1].createdBy)}`, margin + 5, y)
                y += 8
            }
        })
    }

    // --- DIGITAL SIGN-OFF ---
    if (y > 220) { doc.addPage(); y = 20 }

    y += 10
    doc.setTextColor(30, 41, 59)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('DIGITAL SIGN-OFF', margin, y)
    y += 5

    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 116, 139)
    doc.text('By this document, both parties hereby confirm that all inspection items have been completed satisfactorily,', margin, y)
    y += 4
    doc.text('all findings have been resolved, and the vessel is ready for operation.', margin, y)
    y += 12

    const colWidth = (pageWidth - margin * 2) / 2

    // Internal signatory
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(30, 41, 59)
    doc.text('SHIPYARD REPRESENTATIVE', margin, y)
    doc.text('OWNER / SURVEYOR', margin + colWidth, y)
    y += 20

    // Signature line
    doc.setDrawColor(148, 163, 184)
    doc.line(margin, y, margin + colWidth - 15, y)
    doc.line(margin + colWidth, y, pageWidth - margin, y)
    y += 5

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text(internalSignatory.name, margin, y)
    doc.text(externalSignatory.name, margin + colWidth, y)
    y += 4
    doc.setFontSize(7)
    doc.setTextColor(100, 116, 139)
    doc.text(internalSignatory.company || 'Palma Progress Shipyard', margin, y)
    doc.text(externalSignatory.company || 'External Surveyor', margin + colWidth, y)
    y += 4
    doc.text(`Signed digitally on ${new Date().toLocaleString('id-ID')}`, margin, y)
    doc.text(`Signed digitally on ${new Date().toLocaleString('id-ID')}`, margin + colWidth, y)

    // --- FOOTER ---
    const pageCount = doc.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFontSize(7)
        doc.setTextColor(148, 163, 184)
        doc.text(
            `Page ${i} of ${pageCount}  |  NOR Checklist System  |  Palma Progress Shipyard  |  CONFIDENTIAL`,
            pageWidth / 2,
            doc.internal.pageSize.getHeight() - 8,
            { align: 'center' }
        )
    }

    // Save
    const filename = `NOR_${project.vesselName.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`
    doc.save(filename)
}
