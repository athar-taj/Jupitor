export type IssueType = string;
export type IssuePriority = string;

export const IssueStatus = {
    Backlog: 'Backlog',
    Todo: 'To Do',
    InProgress: 'In Progress',
    Testing: 'Testing',
    Blocked: 'Blocked',
    Done: 'Done'
} as const;

export type IssueStatus = string;

export interface Attachment {
    id: string;
    name: string;
    url: string;
    size: number;
    type: string;
    createdAt: Date;
}

export interface IssueLink {
    id: string;
    type: 'blocks' | 'is blocked by' | 'relates to' | 'duplicates' | 'is duplicated by';
    issueId: string;
    issueTitle: string;
    issueStatus: string;
}

export interface Issue {
    id: string;
    projectId: string;
    title: string;
    description?: string;
    type: IssueType;
    priority: IssuePriority;
    status: IssueStatus;
    assigneeId?: string;
    reporterId?: string;
    epicId?: string;
    parentId?: string;
    sprintId?: string;
    dueDate?: Date;
    attachments?: Attachment[];
    links?: IssueLink[];
    labels?: string[];
    createdAt: Date;
    updatedAt: Date;
}
