export interface Workspace {
    id: string;
    name: string;
    key: string;
    ownerId: string;
    description?: string;
    avatarUrl?: string; // For UI polish
    color?: string;
    members: string[]; // List of User IDs
}

export type WorkspaceRole = 'Admin' | 'Member' | 'Viewer';

export interface WorkspaceMember {
    workspaceId: string;
    userId: string;
    role: WorkspaceRole;
}
