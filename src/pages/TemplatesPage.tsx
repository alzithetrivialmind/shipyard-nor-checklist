import React, { useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import {
    FileText,
    Plus,
    X,
    ClipboardList,
    Trash2,
    ChevronDown,
    ChevronUp,
} from 'lucide-react'
import type { TemplateItem } from '../types'

const TemplatesPage: React.FC = () => {
    const currentUser = useAppStore((s) => s.currentUser)
    const templates = useAppStore((s) => s.templates)
    const addTemplate = useAppStore((s) => s.addTemplate)
    const [showModal, setShowModal] = useState(false)
    const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null)
    const [newTemplate, setNewTemplate] = useState({
        name: '',
        description: '',
        items: [] as TemplateItem[],
    })
    const [newItem, setNewItem] = useState({ title: '', description: '', category: '' })

    if (!currentUser) return null

    const handleAddItem = () => {
        if (!newItem.title || !newItem.category) return
        setNewTemplate((prev) => ({
            ...prev,
            items: [...prev.items, { ...newItem }],
        }))
        setNewItem({ title: '', description: '', category: '' })
    }

    const handleRemoveItem = (index: number) => {
        setNewTemplate((prev) => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index),
        }))
    }

    const handleSaveTemplate = () => {
        if (!newTemplate.name || newTemplate.items.length === 0) return
        addTemplate({
            id: `tmpl-${Date.now()}`,
            name: newTemplate.name,
            description: newTemplate.description,
            items: newTemplate.items,
            createdBy: currentUser.id,
            createdAt: new Date().toISOString(),
        })
        setNewTemplate({ name: '', description: '', items: [] })
        setShowModal(false)
    }

    const categoryOptions = [
        'Hull & Structure',
        'Propulsion System',
        'Engine Room',
        'Safety Equipment',
        'Navigation & Communication',
        'Electrical System',
        'Deck Equipment',
        'Safety',
    ]

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-white">Checklist Templates</h1>
                    <p className="text-surface-400 text-sm mt-1">Standard inspection templates for projects</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-primary-500/20 cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    New Template
                </button>
            </div>

            {/* Template List */}
            <div className="space-y-4">
                {templates.length === 0 ? (
                    <div className="glass-card p-12 text-center">
                        <FileText className="w-12 h-12 text-surface-600 mx-auto mb-4" />
                        <p className="text-surface-400">No templates created yet.</p>
                    </div>
                ) : (
                    templates.map((template) => (
                        <div key={template.id} className="glass-card overflow-hidden">
                            <button
                                onClick={() => setExpandedTemplate(expandedTemplate === template.id ? null : template.id)}
                                className="w-full flex items-center justify-between p-5 cursor-pointer"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
                                        <FileText className="w-5 h-5 text-primary-400" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-sm font-semibold text-white">{template.name}</p>
                                        <p className="text-xs text-surface-400">{template.description}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="badge badge-info">{template.items.length} items</span>
                                    {expandedTemplate === template.id
                                        ? <ChevronUp className="w-4 h-4 text-surface-400" />
                                        : <ChevronDown className="w-4 h-4 text-surface-400" />}
                                </div>
                            </button>

                            {expandedTemplate === template.id && (
                                <div className="px-5 pb-5 border-t border-surface-700/30 pt-4 animate-fade-in">
                                    <div className="space-y-2">
                                        {template.items.map((item, index) => (
                                            <div key={index} className="flex items-center justify-between px-4 py-3 rounded-xl bg-surface-800/30 border border-surface-700/20">
                                                <div className="flex items-center gap-3">
                                                    <ClipboardList className="w-4 h-4 text-surface-500" />
                                                    <div>
                                                        <p className="text-sm text-white">{item.title}</p>
                                                        <p className="text-xs text-surface-500">{item.category}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-xs text-surface-500 mt-3">
                                        Created: {new Date(template.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Create Template Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="glass-card w-full max-w-2xl p-6 m-4 animate-fade-in max-h-[85vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                                <FileText className="w-5 h-5 text-primary-400" />
                                Create New Template
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-surface-400 hover:text-white cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-surface-300 mb-1.5">Template Name</label>
                                <input
                                    type="text"
                                    placeholder='e.g., "Tugboat Annual Inspection"'
                                    value={newTemplate.name}
                                    onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-surface-300 mb-1.5">Description</label>
                                <textarea
                                    placeholder="Brief description of this template..."
                                    value={newTemplate.description}
                                    onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                                    rows={2}
                                    className="w-full px-4 py-2.5 rounded-xl bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50 resize-none"
                                />
                            </div>

                            {/* Items list */}
                            <div>
                                <p className="text-sm font-semibold text-surface-300 mb-2">
                                    Checklist Items ({newTemplate.items.length})
                                </p>
                                {newTemplate.items.length > 0 && (
                                    <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                                        {newTemplate.items.map((item, i) => (
                                            <div key={i} className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-800/50 border border-surface-700/30">
                                                <div>
                                                    <p className="text-sm text-white">{item.title}</p>
                                                    <p className="text-xs text-surface-500">{item.category}</p>
                                                </div>
                                                <button
                                                    onClick={() => handleRemoveItem(i)}
                                                    className="text-danger-400 hover:text-danger-300 cursor-pointer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Add item form */}
                                <div className="p-3 rounded-xl bg-surface-800/30 border border-surface-700/30 space-y-2">
                                    <input
                                        type="text"
                                        placeholder="Item title"
                                        value={newItem.title}
                                        onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                                        className="w-full px-3 py-2 rounded-lg bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50"
                                    />
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="Description (optional)"
                                            value={newItem.description}
                                            onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                                            className="flex-1 px-3 py-2 rounded-lg bg-surface-800/80 border border-surface-600/50 text-white text-sm placeholder-surface-500 focus:outline-none focus:border-primary-500/50"
                                        />
                                        <select
                                            value={newItem.category}
                                            onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                                            className="px-3 py-2 rounded-lg bg-surface-800/80 border border-surface-600/50 text-white text-sm focus:outline-none focus:border-primary-500/50 cursor-pointer"
                                        >
                                            <option value="">Category</option>
                                            {categoryOptions.map((cat) => (
                                                <option key={cat} value={cat}>{cat}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button
                                        onClick={handleAddItem}
                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-700/50 text-surface-300 text-sm hover:bg-surface-700 transition-colors cursor-pointer"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        Add Item
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-5 py-2.5 rounded-xl text-sm text-surface-300 hover:text-white hover:bg-surface-700 transition-all cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveTemplate}
                                disabled={!newTemplate.name || newTemplate.items.length === 0}
                                className="px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Save Template
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default TemplatesPage
