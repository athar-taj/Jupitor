import { Injectable, signal, computed } from '@angular/core';
import { Workspace } from '../models/workspace.model';

@Injectable({
    providedIn: 'root'
})
export class WorkspaceService {

    // Default/Initial Data
    private initialWorkspaces: Workspace[] = [
        {
            id: 'w1',
            name: 'Acme Corp',
            key: 'ACME',
            ownerId: 'u1',
            description: 'Main corporate workspace',
            color: '#007bff',
            members: ['u1', 'u2', 'u3']
        },
        {
            id: 'w2',
            name: 'Personal Projects',
            key: 'PERS',
            ownerId: 'u1',
            description: 'My side projects',
            color: '#28a745',
            members: ['u1']
        }
    ];

    // State
    private _workspaces = signal<Workspace[]>(this.initialWorkspaces);
    readonly workspaces = this._workspaces.asReadonly();

    // Active Context
    activeWorkspaceId = signal<string>('w1');

    activeWorkspace = computed(() =>
        this._workspaces().find(w => w.id === this.activeWorkspaceId()) || this.initialWorkspaces[0]
    );

    // Computed member count for UI
    activeWorkspaceMemberCount = computed(() =>
        this.activeWorkspace()?.members.length || 0
    );

    constructor() {
        // Load persisted workspace preference if we had localstorage
    }

    // --- Actions ---

    createWorkspace(data: Omit<Workspace, 'id' | 'members'>) {
        const colors = ['#007bff', '#6610f2', '#6f42c1', '#e83e8c', '#dc3545', '#fd7e14', '#ffc107', '#28a745', '#20c997', '#17a2b8'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];

        const newWorkspace: Workspace = {
            ...data,
            id: `w-${Math.random().toString(36).substr(2, 6)}`,
            color: randomColor,
            members: ['u1'] // Creator is first member
        };
        this._workspaces.update(current => [...current, newWorkspace]);
        this.switchWorkspace(newWorkspace.id); // Auto-switch
    }

    updateWorkspace(id: string, updates: Partial<Workspace>) {
        this._workspaces.update(current =>
            current.map(w => w.id === id ? { ...w, ...updates } : w)
        );
    }

    switchWorkspace(id: string) {
        if (this._workspaces().some(w => w.id === id)) {
            this.activeWorkspaceId.set(id);
        }
    }

    deleteWorkspace(id: string) {
        if (this._workspaces().length <= 1) {
            throw new Error("Cannot delete the last workspace");
        }

        this._workspaces.update(current => current.filter(w => w.id !== id));

        // If we deleted active one, switch to first available
        if (this.activeWorkspaceId() === id) {
            this.activeWorkspaceId.set(this._workspaces()[0].id);
        }
    }
}
