export interface Sprint {
    id: string;
    name: string;
    goal?: string;
    status: 'planned' | 'active' | 'completed';
    startDate?: Date;
    endDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}
