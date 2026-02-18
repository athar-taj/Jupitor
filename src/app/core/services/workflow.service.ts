import { Injectable, inject, signal, effect, computed } from '@angular/core';
import { Issue, IssueStatus } from '../models/issue.model';
import { AuthService } from './auth.service';
import { WorkspaceService } from './workspace.service';

export type Role = 'QA' | 'Developer' | 'Product Owner' | 'User';

export interface WorkflowRule {
    id: string;
    name: string;
    description: string;
    enabled: boolean;
    validate: (issue: Issue, fromStatus: string, toStatus: string, userRole: Role) => { allowed: boolean; reason?: string };
}

interface WorkspaceWorkflowConfig {
    transitionMap: Record<string, string[]>;
    rules: WorkflowRule[]; // Note: Functions persist in memory, might need serialization for real backend
}

@Injectable({ providedIn: 'root' })
export class WorkflowService {

    authService = inject(AuthService);
    workspaceService = inject(WorkspaceService);

    private defaultTransitionMap: Record<string, string[]> = {
        ['Backlog']: ['To Do'],
        ['To Do']: ['In Progress', 'Backlog'],
        ['In Progress']: ['Testing', 'Blocked', 'To Do'],
        ['Testing']: ['Done', 'In Progress'],
        ['Blocked']: ['To Do', 'In Progress'],
        ['Done']: ['In Progress', 'Backlog']
    };

    private defaultRules: WorkflowRule[] = [
        {
            id: 'role-qa-signoff',
            name: 'QA Sign-off',
            description: 'Only QA users can move issues to Done',
            enabled: true,
            validate: (issue, from, to, role) => {
                if (to === 'Done' && role !== 'QA') {
                    return { allowed: false, reason: 'Permission denied: Only QA can move to Done.' };
                }
                return { allowed: true };
            }
        },
        {
            id: 'blocker-check',
            name: 'Blocker Check',
            description: 'Cannot move blocked issues unless unblocked',
            enabled: true,
            validate: (issue, from, to, role) => {
                if (issue.links?.some(l => l.type === 'is blocked by' && l.issueStatus !== 'Done')) {
                    return { allowed: false, reason: 'Issue is blocked by unresolved dependencies.' };
                }
                return { allowed: true };
            }
        },
        {
            id: 'reopen-role',
            name: 'Reopen Restriction',
            description: 'Only QA or PO can reopen issues',
            enabled: true,
            validate: (issue, from, to, role) => {
                if (from === 'Done' && !['QA', 'Product Owner'].includes(role)) {
                    return { allowed: false, reason: 'Permission denied: Only QA or Product Owner can reopen issues.' };
                }
                return { allowed: true };
            }
        }
    ];

    // Storage for workspace configs (Mock DB)
    private configStorage = new Map<string, WorkspaceWorkflowConfig>();

    // Reactive State for CURRENT Workspace
    private transitionMap = signal<Record<string, string[]>>(this.defaultTransitionMap);
    private rules = signal<WorkflowRule[]>(this.defaultRules);

    constructor() {
        // Effect: When workspace changes, load its config
        effect(() => {
            const wsId = this.workspaceService.activeWorkspaceId();
            this.loadConfig(wsId);
        }, { allowSignalWrites: true });
    }

    private loadConfig(workspaceId: string) {
        if (this.configStorage.has(workspaceId)) {
            const config = this.configStorage.get(workspaceId)!;
            this.transitionMap.set(config.transitionMap);
            // Rules need special handling because functions aren't easily cloned if we modified them,
            // but here we just toggle enabled state.
            // For this mock, we are sharing rule definitions but tracking enabled state would be better in a separate map.
            // To keep it simple: we use the stored rules array.
            this.rules.set(config.rules);
        } else {
            // Initialize with default if not found
            // Deep copy Map
            this.transitionMap.set(JSON.parse(JSON.stringify(this.defaultTransitionMap)));
            // Deep copy enabled states for rules is tricky with functions.
            // We map to new objects preserving the function ref.
            const initialRules = this.defaultRules.map(r => ({ ...r }));
            this.rules.set(initialRules);

            this.saveConfig(workspaceId);
        }
        console.log(`[Workflow] Loaded config for workspace: ${workspaceId}`);
    }

    private saveConfig(workspaceId: string) {
        this.configStorage.set(workspaceId, {
            transitionMap: this.transitionMap(),
            rules: this.rules()
        });
    }

    // --- Public Configuration API ---

    getTransitionMap() {
        return this.transitionMap.asReadonly();
    }

    updateTransitionMap(newMap: Record<string, string[]>) {
        this.transitionMap.set(newMap);
        this.saveConfig(this.workspaceService.activeWorkspaceId());
        console.log('[Workflow] Configuration updated for active workspace');
    }

    getRules() {
        return this.rules.asReadonly();
    }

    toggleRule(ruleId: string, enabled: boolean) {
        this.rules.update(current =>
            current.map(r => r.id === ruleId ? { ...r, enabled } : r)
        );
        this.saveConfig(this.workspaceService.activeWorkspaceId());
    }

    // --- Validation Logic ---

    private get currentUserRole(): Role {
        const user = this.authService.currentUser();
        if (user?.name?.includes('QA')) return 'QA';
        return 'Developer';
    }

    private isEmergencyTransition(issue: Issue, current: string, target: string): boolean {
        return issue.type === 'Bug' && (issue.priority === 'Highest' || issue.priority === 'High')
            && current === 'In Progress' && target === 'Done';
    }

    validateTransition(issue: Issue, newStatus: string): { allowed: boolean; reason?: string } {
        const currentStatus = issue.status;
        const role = this.currentUserRole;

        if (currentStatus === newStatus) return { allowed: true };

        if (this.isEmergencyTransition(issue, currentStatus, newStatus)) {
            console.warn(`[AUDIT] Emergency Hotfix Transition allowed for Issue ${issue.id} (In Progress -> Done) by ${role}`);
            return { allowed: true };
        }

        // Check Map (Scoped to active workspace via signal)
        const allowedTargets = this.transitionMap()[currentStatus] || [];
        if (!allowedTargets.includes(newStatus)) {
            return {
                allowed: false,
                reason: `Workflow violation: Transition from '${currentStatus}' to '${newStatus}' is not allowed in the configuration.`
            };
        }

        // Check Rules (Scoped to active workspace via signal)
        for (const rule of this.rules()) {
            if (rule.enabled) {
                const result = rule.validate(issue, currentStatus, newStatus, role);
                if (!result.allowed) {
                    return result;
                }
            }
        }

        console.log(`[AUDIT] Transition Approved: ${issue.id} (${currentStatus} -> ${newStatus}) by ${role}`);
        return { allowed: true };
    }

    canCreateIssue(type: string, parentId?: string): { allowed: boolean; reason?: string } {
        if (type === 'Epic') {
            return { allowed: false, reason: 'Epics cannot be created directly. Please convert a Story or group existing issues.' };
        }

        if (type === 'Task' && !parentId) {
            return { allowed: false, reason: 'Tasks must be created under a parent Story.' };
        }

        if (type === 'Subtask' && !parentId) {
            return { allowed: false, reason: 'Subtasks must have a parent Task or Story.' };
        }

        return { allowed: true };
    }
}
