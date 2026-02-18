export interface Notification {
    id: string;
    userId: string;
    workspaceId: string;
    projectId?: string;
    type: 'issue_created' | 'issue_updated' | 'comment' | 'mention' | 'status_change';
    title: string;
    message: string;
    link?: string; // Route link
    read: boolean;
    timestamp: Date;
    actorId?: string; // User who triggered it
}

export interface NotificationPreference {
    email: boolean;
    inApp: boolean;
    types: string[]; // ['issue_created', ...]
}
