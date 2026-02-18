import { User } from './user.model';

export type PageType = 'GLOBAL_PAGE' | 'PROJECT_PAGE' | 'ISSUE_PAGE' | 'TEMPLATE_PAGE';
export type PageVisibility = 'PRIVATE' | 'PROJECT' | 'ORGANIZATION' | 'SHARED';
export type PageStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface PageBlock {
    id: string;
    type: 'heading' | 'paragraph' | 'list' | 'table' | 'code' | 'badge' | 'divider' | 'dynamic' | 'image' | 'mention';
    content: any;
    metadata?: {
        color?: string;
        bold?: boolean;
        italic?: boolean;
        underline?: boolean;
        emoji?: string;
        backgroundColor?: string;
        [key: string]: any;
    };
}

export interface PageContent {
    blocks: PageBlock[];
}

export interface Page {
    id: string;
    name: string;
    description?: string;
    type: PageType;
    content: PageContent;
    ownerId: string;
    projectId?: string; // For Project and Issue types
    issueId?: string;   // Optional override for Issue type
    visibility: PageVisibility;
    status: PageStatus;
    sharedWith?: string[]; // IDs of users or roles
    createdAt: Date;
    updatedAt: Date;
}

export interface PageListItem {
    id: string;
    name: string;
    type: PageType;
    usageLocation: string; // "Global", "Project: Alpha", "Issue: KAN-123"
    owner: User;
    updatedAt: Date;
    visibility: PageVisibility;
    status: PageStatus;
}
