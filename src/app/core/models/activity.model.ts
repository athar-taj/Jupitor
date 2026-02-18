export interface Activity {
    id: string;
    issueId: string;
    type: 'comment' | 'change';
    user: {
        name: string;
        avatar?: string;
    };
    text?: string; // For comments
    change?: {
        field: string;
        from: any;
        to: any;
    };
    date: Date;
}
