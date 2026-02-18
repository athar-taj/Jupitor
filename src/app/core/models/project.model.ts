export interface Project {
    id: string;
    name: string;
    key: string;
    category: string;
    description?: string;
    leaderId: string;
    workspaceId: string;
    avatarUrl?: string;
}
