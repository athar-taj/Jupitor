import { Injectable, signal, computed } from '@angular/core';
import { Issue, IssueStatus, Attachment } from '../models/issue.model';
import { Epic } from '../models/epic.model';
import { Activity } from '../models/activity.model';
import { Sprint } from '../models/sprint.model';
import { User } from '../models/user.model';

@Injectable({
    providedIn: 'root'
})
export class IssueService {
    private initialUsers: User[] = [
        { id: 'u1', name: 'Demo User', email: 'demo@jupiter.com' },
        { id: 'u2', name: 'Jane Smith', email: 'jane@jupiter.com' },
        { id: 'u3', name: 'Bob Wilson', email: 'bob@jupiter.com' }
    ];

    private _users = signal<User[]>(this.initialUsers);
    readonly users = this._users.asReadonly();

    // Global UI State
    showCreateDialog = signal<boolean>(false);


    private initialEpics: Epic[] = [
        {
            id: 'EPIC-1',
            title: 'Mobile App Redesign',
            description: 'Modernizing the mobile experience',
            color: '#ffc107',
            status: 'In Progress',
            startDate: new Date(Date.now() - 86400000 * 14),
            endDate: new Date(Date.now() + 86400000 * 14), 
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 'EPIC-2',
            title: 'API Integration',
            description: 'Connecting to 3rd party services',
            color: '#007bff',
            status: 'To Do',
            startDate: new Date(Date.now() + 86400000 * 7),
            endDate: new Date(Date.now() + 86400000 * 37), 
            createdAt: new Date(),
            updatedAt: new Date()
        }
    ];

    private initialSprints: Sprint[] = [
        {
            id: 'SPR-1',
            name: 'Sprint 1',
            goal: 'Authentication & Core UI',
            status: 'active',
            startDate: new Date(Date.now() - 604800000),
            endDate: new Date(Date.now() + 604800000),
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 'SPR-2',
            name: 'Sprint 2',
            status: 'planned',
            createdAt: new Date(),
            updatedAt: new Date()
        }
    ];

    private initialIssues: Issue[] = [
        {
            id: 'ISS-1',
            projectId: 'p1',
            title: 'Setup Angular Project',
            type: 'Task',
            priority: 'High',
            status: 'Done',
            assigneeId: 'u1',
            epicId: 'EPIC-1',
            sprintId: 'SPR-1',
            dueDate: new Date(Date.now() + 86400000 * 2),  
            labels: ['frontend', 'high-priority'],
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 'ISS-2',
            projectId: 'p1',
            title: 'Implement Authentication',
            type: 'Story',
            priority: 'Medium',
            status: 'In Progress',
            assigneeId: 'u1',
            epicId: 'EPIC-1',
            sprintId: 'SPR-1',
            dueDate: new Date(Date.now() + 86400000 * 5), 
            attachments: [
                {
                    id: 'ATT-1',
                    name: 'auth-flow.png',
                    url: 'https://placehold.co/400x300',
                    size: 1024 * 450,
                    type: 'image/png',
                    createdAt: new Date()
                },
                {
                    id: 'ATT-2',
                    name: 'requirements.pdf',
                    url: '#',
                    size: 1024 * 1250,
                    type: 'application/pdf',
                    createdAt: new Date()
                }
            ],
            links: [
                {
                    id: 'LNK-1',
                    type: 'relates to',
                    issueId: 'ISS-3',
                    issueTitle: 'Fix Navigation Bug',
                    issueStatus: 'To Do'
                }
            ],
            labels: ['auth', 'security'],
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 'ISS-4',
            projectId: 'p1',
            title: 'Setup Auth Service',
            type: 'Subtask',
            priority: 'Medium',
            status: 'Done',
            assigneeId: 'u1',
            parentId: 'ISS-2',
            sprintId: 'SPR-1',
            dueDate: new Date(Date.now() + 86400000 * 3), // 3 days from now
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: 'ISS-3',
            projectId: 'p1',
            title: 'Fix Navigation Bug',
            type: 'Bug',
            priority: 'High',
            status: 'To Do',
            assigneeId: 'u1',
            dueDate: new Date(Date.now() - 86400000), // Yesterday
            links: [
                {
                    id: 'LNK-1',
                    type: 'relates to',
                    issueId: 'ISS-2',
                    issueTitle: 'Implement Authentication',
                    issueStatus: 'In Progress'
                }
            ],
            createdAt: new Date(),
            updatedAt: new Date()
        }
    ];

    private initialActivities: Activity[] = [
        {
            id: 'ACT-1',
            issueId: 'ISS-2',
            type: 'change',
            user: { name: 'System' },
            change: { field: 'status', from: 'To Do', to: 'In Progress' },
            date: new Date(Date.now() - 3600000)
        },
        {
            id: 'ACT-2',
            issueId: 'ISS-2',
            type: 'comment',
            user: { name: 'John Doe' },
            text: 'I am starting on the authentication logic today.',
            date: new Date(Date.now() - 1800000)
        }
    ];

    private _epics = signal<Epic[]>(this.initialEpics);
    readonly epics = this._epics.asReadonly();

    private _issues = signal<Issue[]>(this.initialIssues);
    readonly issues = this._issues.asReadonly();

    private _sprints = signal<Sprint[]>(this.initialSprints);
    readonly sprints = this._sprints.asReadonly();

    private _activities = signal<Activity[]>(this.initialActivities);
    readonly activities = this._activities.asReadonly();
    

    activeSprint = computed(() => this.sprints().find(s => s.status === 'active'));

    getSprintIssues(sprintId: string) {
        return computed(() =>
            this.issues().filter(i => i.sprintId === sprintId && i.type !== 'Subtask')
        );
    }

    getBacklogIssues() {
        return computed(() =>
            this.issues().filter(i => !i.sprintId && i.type !== 'Subtask')
        );
    }

    createSprint() {
        const nextNumber = this.sprints().length + 1;
        const newSprint: Sprint = {
            id: `SPR-${Math.floor(Math.random() * 1000)}`,
            name: `Sprint ${nextNumber}`,
            status: 'planned',
            createdAt: new Date(),
            updatedAt: new Date()
        };
        this._sprints.update(s => [...s, newSprint]);
    }

    updateSprint(id: string, updates: Partial<Sprint>) {
        this._sprints.update(sprints =>
            sprints.map(s => s.id === id ? { ...s, ...updates, updatedAt: new Date() } : s)
        );
    }

    startSprint(id: string) {
        this._sprints.update(sprints =>
            sprints.map(s => {
                if (s.id === id) return { ...s, status: 'active', startDate: new Date(), updatedAt: new Date() };
                if (s.status === 'active') return { ...s, status: 'planned', updatedAt: new Date() };
                return s;
            })
        );
    }

    completeSprint(id: string) {
        this._sprints.update(sprints =>
            sprints.map(s => s.id === id ? { ...s, status: 'completed', endDate: new Date(), updatedAt: new Date() } : s)
        );
        // Issues in completed sprint that aren't 'Done' should probably move to next sprint or backlog
        // For now, let's just leave them as is but we can add logic to move them.
    }

    deleteSprint(id: string) {
        this._sprints.update(sprints => sprints.filter(s => s.id !== id));
        // Clear sprintId from issues
        this._issues.update(issues =>
            issues.map(i => i.sprintId === id ? { ...i, sprintId: undefined } : i)
        );
    }

    moveIssueToSprint(issueId: string, sprintId: string | undefined) {
        this.updateIssue(issueId, { sprintId });
    }

    getSubtasks(parentId: string) {
        return computed(() =>
            this.issues().filter(i => i.parentId === parentId)
        );
    }

    getActivities(issueId: string) {
        return computed(() =>
            this.activities().filter(a => a.issueId === issueId).sort((a, b) => b.date.getTime() - a.date.getTime())
        );
    }

    createEpic(epic: Omit<Epic, 'id' | 'createdAt' | 'updatedAt'>) {
        const newEpic: Epic = {
            ...epic,
            id: `EPIC-${Math.floor(Math.random() * 1000)}`,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        this._epics.update(e => [...e, newEpic]);
    }

    updateEpic(id: string, updates: Partial<Epic>) {
        this._epics.update(epics =>
            epics.map(e => e.id === id ? { ...e, ...updates, updatedAt: new Date() } : e)
        );
    }

    deleteEpic(id: string) {
        this._epics.update(epics => epics.filter(e => e.id !== id));
        // Remove epicId from issues
        this._issues.update(issues =>
            issues.map(i => i.epicId === id ? { ...i, epicId: undefined } : i)
        );
    }

    getIssuesByProjectId(projectId: string) {
        return this.issues().filter(i => i.projectId === projectId);
    }

    createIssue(issue: Omit<Issue, 'id' | 'createdAt' | 'updatedAt'>) {
        const newIssue: Issue = {
            ...issue,
            id: `ISS-${Math.floor(Math.random() * 1000)}`,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        this._issues.update(issues => [...issues, newIssue]);
    }

    updateIssue(id: string, updates: Partial<Issue>) {
        const currentIssues = this.issues();
        const oldIssue = currentIssues.find(i => i.id === id);

        if (oldIssue) {
            // Log changes
            const trackableFields = ['status', 'priority', 'type', 'epicId', 'assigneeId', 'sprintId', 'labels'];
            trackableFields.forEach(field => {
                const newValue = (updates as any)[field];
                const oldValue = (oldIssue as any)[field];

                if (newValue !== undefined && newValue !== oldValue) {
                    this.addActivity({
                        issueId: id,
                        type: 'change',
                        user: { name: 'You' }, // In a real app, this would be the current user
                        change: { field, from: oldValue, to: newValue },
                        date: new Date()
                    });
                }
            });
        }

        this._issues.update(issues =>
            issues.map(i => i.id === id ? { ...i, ...updates, updatedAt: new Date() } : i)
        );
    }

    updateIssueStatus(id: string, status: IssueStatus) {
        this.updateIssue(id, { status });
    }

    deleteIssue(id: string) {
        this._issues.update(issues => {
            const filtered = issues.filter(i => i.id !== id);
            // Clear parentId for subtasks
            return filtered.map(i => i.parentId === id ? { ...i, parentId: undefined } : i);
        });
    }

    bulkDelete(ids: string[]) {
        this._issues.update(issues => {
            const filtered = issues.filter(i => !ids.includes(i.id));
            return filtered.map(i => (i.parentId && ids.includes(i.parentId)) ? { ...i, parentId: undefined } : i);
        });
    }

    bulkUpdateStatus(ids: string[], status: string) {
        ids.forEach(id => this.updateIssueStatus(id, status));
    }

    addActivity(activity: Omit<Activity, 'id'>) {
        const newActivity: Activity = {
            ...activity,
            id: `ACT-${Math.floor(Math.random() * 10000)}`
        };
        this._activities.update(acts => [...acts, newActivity]);
    }

    addComment(issueId: string, text: string, userName: string = 'You') {
        this.addActivity({
            issueId,
            type: 'comment',
            user: { name: userName },
            text,
            date: new Date()
        });
    }

    addAttachment(issueId: string, attachment: Omit<Attachment, 'id' | 'createdAt'>) {
        const newAttachment: Attachment = {
            ...attachment,
            id: `ATT-${Math.floor(Math.random() * 10000)}`,
            createdAt: new Date()
        };

        this._issues.update(issues =>
            issues.map(i => i.id === issueId
                ? { ...i, attachments: [...(i.attachments || []), newAttachment], updatedAt: new Date() }
                : i
            )
        );

        this.addActivity({
            issueId,
            type: 'change',
            user: { name: 'You' },
            change: { field: 'attachment', from: null, to: newAttachment.name },
            date: new Date()
        });
    }

    removeAttachment(issueId: string, attachmentId: string) {
        const currentIssues = this.issues();
        const issue = currentIssues.find(i => i.id === issueId);
        const attachment = issue?.attachments?.find(a => a.id === attachmentId);

        this._issues.update(issues =>
            issues.map(i => i.id === issueId
                ? { ...i, attachments: (i.attachments || []).filter(a => a.id !== attachmentId), updatedAt: new Date() }
                : i
            )
        );

        if (attachment) {
            this.addActivity({
                issueId: issueId,
                type: 'change',
                user: { name: 'You' },
                change: { field: 'attachment', from: attachment.name, to: null },
                date: new Date()
            });
        }
    }

    linkIssues(sourceId: string, targetId: string, type: 'blocks' | 'relates to' | 'duplicates') {
        const issues = this.issues();
        const source = issues.find(i => i.id === sourceId);
        const target = issues.find(i => i.id === targetId);

        if (!source || !target || sourceId === targetId) return;

        const getInverseType = (t: string): any => {
            if (t === 'blocks') return 'is blocked by';
            if (t === 'duplicates') return 'is duplicated by';
            return 'relates to';
        };

        const sourceLink = {
            id: `LNK-${Math.floor(Math.random() * 10000)}`,
            type: type,
            issueId: targetId,
            issueTitle: target.title,
            issueStatus: target.status
        };

        const targetLink = {
            id: sourceLink.id, // Shares same ID for easier deletion
            type: getInverseType(type),
            issueId: sourceId,
            issueTitle: source.title,
            issueStatus: source.status
        };

        this._issues.update(current =>
            current.map(i => {
                if (i.id === sourceId) return { ...i, links: [...(i.links || []), sourceLink] };
                if (i.id === targetId) return { ...i, links: [...(i.links || []), targetLink] };
                return i;
            })
        );

        this.addActivity({
            issueId: sourceId,
            type: 'change',
            user: { name: 'You' },
            change: { field: 'link', from: null, to: `${type} ${targetId}` },
            date: new Date()
        });
    }

    removeLink(issueId: string, linkId: string) {
        const issues = this.issues();
        const issue = issues.find(i => i.id === issueId);
        const link = issue?.links?.find(l => l.id === linkId);

        if (!issue || !link) return;

        this._issues.update(current =>
            current.map(i => {
                if (i.id === issueId || i.id === link.issueId) {
                    return { ...i, links: (i.links || []).filter(l => l.id !== linkId) };
                }
                return i;
            })
        );

        this.addActivity({
            issueId,
            type: 'change',
            user: { name: 'You' },
            change: { field: 'link', from: `${link.type} ${link.issueId}`, to: null },
            date: new Date()
        });
    }

    getUserInitials(userId: string | undefined): string {
        if (!userId) return 'U';
        const user = this.users().find(u => u.id === userId);
        if (!user) return 'U';
        return user.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    }
}

