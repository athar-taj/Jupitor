export type FieldType = 'text' | 'number' | 'date' | 'select' | 'user' | 'team' | 'labels' | 'parent';

export interface FormField {
    id: string;
    label: string;
    type: FieldType;
    required: boolean;
    options?: string[]; // For 'select' type
    placeholder?: string;
    defaultValue?: any;
}

export type FormStatus = 'ACTIVE' | 'DRAFT' | 'DEACTIVATED';

export interface CustomForm {
    id: string;
    name: string;
    description?: string;
    issueType: 'Epic' | 'Story' | 'Task' | 'Bug' | 'Subtask' | 'Other';
    fields: FormField[];
    status: FormStatus;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
}
