import { Injectable, signal, computed, inject, effect } from '@angular/core';
import { Notification } from '../models/notification.model';
import { WorkspaceService } from './workspace.service';

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    workspaceService = inject(WorkspaceService);

    private mockNotifications: Notification[] = [
        {
            id: 'n1',
            userId: 'u1',
            workspaceId: 'w1',
            projectId: 'p1',
            type: 'mention',
            title: 'New Mention',
            message: 'Alice mentioned you in JUP-123',
            link: '/app/board', // Ideally deep link
            read: false,
            timestamp: new Date(),
            actorId: 'u2'
        },
        {
            id: 'n2',
            userId: 'u1',
            workspaceId: 'w1',
            projectId: 'p1',
            type: 'status_change',
            title: 'Status Update',
            message: 'JUP-456 moved to Done',
            link: '/app/board',
            read: true,
            timestamp: new Date(Date.now() - 86400000),
            actorId: 'u3'
        },
        {
            id: 'n3',
            userId: 'u1',
            workspaceId: 'w2', // Different workspace
            projectId: 'p2',
            type: 'issue_created',
            title: 'New Issue',
            message: 'Project MOB launched',
            link: '/app/board',
            read: false,
            timestamp: new Date(),
            actorId: 'u1'
        }
    ];

    // State
    private _notifications = signal<Notification[]>(this.mockNotifications);

    // Selectors
    activeNotifications = computed(() => {
        const activeWsId = this.workspaceService.activeWorkspaceId();
        // Filter by workspace
        return this._notifications()
            .filter(n => n.workspaceId === activeWsId)
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    });

    unreadCount = computed(() =>
        this.activeNotifications().filter(n => !n.read).length
    );

    markAsRead(id: string) {
        this._notifications.update(notes =>
            notes.map(n => n.id === id ? { ...n, read: true } : n)
        );
    }

    markAllAsRead() {
        const activeWsId = this.workspaceService.activeWorkspaceId();
        this._notifications.update(notes =>
            notes.map(n => n.workspaceId === activeWsId ? { ...n, read: true } : n)
        );
    }

    clearnotification(id: string) {
        this._notifications.update(notes => notes.filter(n => n.id !== id));
    }

    // Simulate adding a notification (e.g. from websocket)
    addNotification(note: Omit<Notification, 'id' | 'timestamp' | 'read'>) {
        const newNote: Notification = {
            ...note,
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date(),
            read: false
        };
        this._notifications.update(notes => [newNote, ...notes]);
    }
}
