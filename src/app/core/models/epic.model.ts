export interface Epic {
    id: string;
    title: string;
    description?: string;
    color: string;
    status: 'To Do' | 'In Progress' | 'Done';
    startDate?: Date;
    endDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}
