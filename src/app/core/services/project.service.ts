import { Injectable, signal, computed, inject } from '@angular/core';
import { Project } from '../models/project.model';
import { WorkspaceService } from './workspace.service';

@Injectable({
    providedIn: 'root'
})
export class ProjectService {
    workspaceService = inject(WorkspaceService);

    private initialProjects: Project[] = [
        {
            id: 'p1',
            name: 'Jupiter Core',
            key: 'JUP',
            category: 'Software',
            leaderId: 'u1',
            description: 'Main project for Jupiter development',
            workspaceId: 'w1'
        },
        {
            id: 'p2',
            name: 'Mobile App',
            key: 'MOB',
            category: 'Mobile',
            leaderId: 'u1',
            description: 'iOS and Android application',
            workspaceId: 'w2'
        }
    ];

    // State
    private _projects = signal<Project[]>(this.initialProjects);

    activeProjects = computed(() => {
        const activeWsId = this.workspaceService.activeWorkspaceId();
        return this._projects().filter(p => p.workspaceId === activeWsId);
    });

    readonly projects = this.activeProjects;

    currentProjectId = signal<string | null>('p1');

    currentProject = computed(() => {
        const id = this.currentProjectId();
        return this.activeProjects().find(p => p.id === id) || null;
    });

    constructor() {
    }

    createProject(project: Omit<Project, 'id' | 'workspaceId'>) {
        const newProject: Project = {
            ...project,
            id: Math.random().toString(36).substr(2, 9),
            workspaceId: this.workspaceService.activeWorkspaceId()
        };
        this._projects.update(projects => [...projects, newProject]);
    }

    getProjects() {
        return this.activeProjects();
    }

    getProjectById(id: string) {
        return this._projects().find(p => p.id === id);
    }

    updateProject(id: string, updates: Partial<Project>) {
        this._projects.update(projects =>
            projects.map(p => p.id === id ? { ...p, ...updates } : p)
        );
    }

    deleteProject(id: string) {
        this._projects.update(projects => projects.filter(p => p.id !== id));
        if (this.currentProjectId() === id) {
            this.currentProjectId.set(null);
        }
    }

    currentProjectIdValue() {
        return this.currentProjectId() || (this.activeProjects()[0]?.id ?? '');
    }

    getAllProjects() {
        return this._projects();
    }
}
