import { Injectable, signal } from '@angular/core';
import { IssueStatus } from '../../core/models/issue.model';

export interface Board {
    id: string;
    title: string;
    columns: { title: string; status: IssueStatus; issues: any[] }[];
}

@Injectable({ providedIn: 'root' })
export class BoardService {
    private boards = signal<Board[]>([
        {
            id: 'default',
            title: 'Board',
            columns: [
                { title: 'To Do', status: 'To Do' as IssueStatus, issues: [] },
                { title: 'In Progress', status: 'In Progress' as IssueStatus, issues: [] },
                { title: 'Testing', status: 'Testing' as IssueStatus, issues: [] },
                { title: 'Done', status: 'Done' as IssueStatus, issues: [] },
            ]
        }
    ]);

    getBoards() {
        return this.boards.asReadonly();
    }



    addColumn(boardId: string, title: string) {
        this.boards.update(boards =>
            boards.map(b => {
                if (b.id === boardId) {
                    return {
                        ...b,
                        columns: [...b.columns, { title, status: title as IssueStatus, issues: [] }]
                    };
                }
                return b;
            })
        );
    }

    moveColumn(boardId: string, previousIndex: number, currentIndex: number) {
        this.boards.update(boards =>
            boards.map(b => {
                if (b.id === boardId) {
                    const newColumns = [...b.columns];
                    const [movedColumn] = newColumns.splice(previousIndex, 1);
                    newColumns.splice(currentIndex, 0, movedColumn);
                    return { ...b, columns: newColumns };
                }
                return b;
            })
        );
    }
    
    deleteColumn(boardId: string, columnIndex: number) {
        this.boards.update(boards =>
            boards.map(b => {
                if (b.id === boardId) {
                    const newColumns = [...b.columns];
                    newColumns.splice(columnIndex, 1);
                    return { ...b, columns: newColumns };
                }
                return b;
            })
        );
    }
}
