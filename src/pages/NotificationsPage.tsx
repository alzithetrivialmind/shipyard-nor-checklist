import React from 'react'
import { useAppStore } from '../store/useAppStore'
import {
    Bell,
    AlertTriangle,
    Flag,
    MessageSquare,
    RefreshCw,
    CheckCircle2,
    Clock,
} from 'lucide-react'

const NotificationsPage: React.FC = () => {
    const currentUser = useAppStore((s) => s.currentUser)
    const notifications = useAppStore((s) => s.notifications)
    const markNotificationRead = useAppStore((s) => s.markNotificationRead)
    const getUserById = useAppStore((s) => s.getUserById)
    const getProjectById = useAppStore((s) => s.getProjectById)

    if (!currentUser) return null

    const myNotifications = notifications
        .filter((n) => n.targetUserId === currentUser.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    const unread = myNotifications.filter((n) => !n.readAt)
    const read = myNotifications.filter((n) => n.readAt)

    const typeIcon = (type: string) => {
        if (type === 'issue') return <Flag className="w-4 h-4 text-warning-400" />
        if (type === 'finding') return <AlertTriangle className="w-4 h-4 text-danger-400" />
        if (type === 'followup') return <MessageSquare className="w-4 h-4 text-success-400" />
        return <RefreshCw className="w-4 h-4 text-primary-400" />
    }

    const typeBg = (type: string) => {
        if (type === 'issue') return 'bg-warning-500/10 border-warning-500/20'
        if (type === 'finding') return 'bg-danger-500/10 border-danger-500/20'
        if (type === 'followup') return 'bg-success-500/10 border-success-500/20'
        return 'bg-primary-500/10 border-primary-500/20'
    }

    const timeAgo = (dateStr: string) => {
        const diff = Date.now() - new Date(dateStr).getTime()
        const mins = Math.floor(diff / 60000)
        if (mins < 60) return `${mins}m ago`
        const hours = Math.floor(mins / 60)
        if (hours < 24) return `${hours}h ago`
        const days = Math.floor(hours / 24)
        return `${days}d ago`
    }

    const renderNotification = (n: typeof myNotifications[0], showUnreadDot: boolean) => {
        const project = getProjectById(n.projectId)
        return (
            <div
                key={n.id}
                className={`card p-4 flex items-start gap-4 transition-all ${!n.readAt ? 'border-l-4 border-l-blue-600' : 'opacity-70'}`}
                onClick={() => !n.readAt && markNotificationRead(n.id)}
                role="button"
                tabIndex={0}
            >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${typeBg(n.type)} border`}>
                    {typeIcon(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-slate-900">{n.title}</p>
                        {showUnreadDot && !n.readAt && (
                            <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1.5" />
                        )}
                    </div>
                    <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                    <div className="flex items-center gap-3 mt-2">
                        {project && (
                            <span className="text-xs text-slate-500">{project.vesselName}</span>
                        )}
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {timeAgo(n.createdAt)}
                        </span>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6 pb-10">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Notifications</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        {unread.length > 0 ? `${unread.length} unread notification${unread.length > 1 ? 's' : ''}` : 'All caught up!'}
                    </p>
                </div>
                {unread.length > 0 && (
                    <button
                        onClick={() => unread.forEach((n) => markNotificationRead(n.id))}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer"
                    >
                        <CheckCircle2 className="w-4 h-4" />
                        Mark all read
                    </button>
                )}
            </div>

            {myNotifications.length === 0 ? (
                <div className="card p-12 text-center">
                    <Bell className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500">No notifications yet.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {unread.length > 0 && (
                        <div>
                            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">New</h2>
                            <div className="space-y-3">
                                {unread.map((n) => renderNotification(n, true))}
                            </div>
                        </div>
                    )}
                    {read.length > 0 && (
                        <div>
                            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Earlier</h2>
                            <div className="space-y-3">
                                {read.map((n) => renderNotification(n, false))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export default NotificationsPage
