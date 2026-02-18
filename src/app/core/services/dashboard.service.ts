import { Injectable, computed, inject, signal } from '@angular/core';
import { IssueService } from './issue.service';
import { WorkspaceService } from './workspace.service';
import { Issue, IssueStatus, IssuePriority, IssueType } from '../models/issue.model';
import { Epic } from '../models/epic.model';

export interface DashboardStats {
    completed7Days: number;
    updated7Days: number;
    created7Days: number;
    dueNext7Days: number;
}

export interface ActivityItem {
    id: string;
    actor: string;
    actorAvatar?: string;
    action: string;
    target: string; // Issue Key or Summary
    targetId: string;
    timestamp: Date;
    type: 'create' | 'update' | 'comment' | 'status';
}

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private issueService = inject(IssueService);
    private workspaceService = inject(WorkspaceService);

    // Filtered issues for the current workspace
    private workspaceIssues = computed(() => {
        const issues = this.issueService.issues();
        const activeWorkspaceId = this.workspaceService.activeWorkspaceId();
        return issues;
    });

    // Summary Metrics
    stats = computed<DashboardStats>(() => {
        const issues = this.workspaceIssues();
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const sevenDaysFuture = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

        return {
            completed7Days: issues.filter(i => i.status === IssueStatus.Done && new Date(i.updatedAt) >= sevenDaysAgo).length,
            updated7Days: issues.filter(i => new Date(i.updatedAt) >= sevenDaysAgo).length,
            created7Days: issues.filter(i => new Date(i.createdAt) >= sevenDaysAgo).length,
            dueNext7Days: issues.filter(i => i.dueDate && new Date(i.dueDate) <= sevenDaysFuture && new Date(i.dueDate) >= now).length
        };
    });

    // Status Distribution
    statusDistribution = computed(() => {
        const issues = this.workspaceIssues();
        const counts: Record<string, number> = {};
        Object.values(IssueStatus).forEach(s => counts[s] = 0);

        issues.forEach(i => {
            if (counts[i.status] !== undefined) {
                counts[i.status]++;
            }
        });

        return {
            labels: Object.keys(counts),
            datasets: [
                {
                    data: Object.values(counts),
                    backgroundColor: [
                        '#64748b', // To Do
                        '#3b82f6', // In Progress
                        '#eab308', // Review
                        '#8b5cf6', // Testing
                        '#22c55e', // Done
                    ]
                }
            ]
        };
    });

    // Priority Breakdown
    priorityBreakdown = computed(() => {
        const issues = this.workspaceIssues();
        const priorities = ['Highest', 'High', 'Medium', 'Low', 'Lowest'];
        const counts = priorities.map(p => issues.filter(i => i.priority === p).length);

        return {
            labels: priorities,
            datasets: [
                {
                    label: 'Issues by Priority',
                    data: counts,
                    backgroundColor: '#0ea5e9',
                    borderRadius: 4
                }
            ]
        };
    });

    // Type Distribution
    typeDistribution = computed(() => {
        const issues = this.workspaceIssues();
        const types = ['Story', 'Bug', 'Task'];
        const counts = types.map(t => issues.filter(i => i.type === t).length);
        const total = issues.length || 1;

        return types.map((t, index) => ({
            type: t,
            count: counts[index],
            percentage: Math.round((counts[index] / total) * 100)
        }));
    });

    // Recent Activity
    recentActivity = computed<ActivityItem[]>(() => {
        const issues = this.workspaceIssues().slice(0, 10); 
        return issues.map(i => ({
            id: Math.random().toString(36),
            actor: 'User',
            actorAvatar: 'U',
            action: 'updated',
            target: `${i.id} - ${i.title}`,
            targetId: i.id,
            timestamp: new Date(i.updatedAt),
            type: 'update' as const
        })).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    });

    // Workload (Assigned vs Unassigned)
    workload = computed(() => {
        const issues = this.workspaceIssues();
        const assigneeCounts: Record<string, number> = {};
        let unassigned = 0;

        issues.forEach(i => {
            if (i.assigneeId) {
                const name = this.issueService.users().find(u => u.id === i.assigneeId)?.name || 'Unknown';
                assigneeCounts[name] = (assigneeCounts[name] || 0) + 1;
            } else {
                unassigned++;
            }
        });

        return {
            assigneeCounts,
            unassigned
        };
    });

    // Mock Epics Progress
    epicProgress = computed(() => {
        return [
            { name: 'Q1 Deliverables', completed: 65, total: 20 },
            { name: 'Infrastructure Migration', completed: 30, total: 15 },
            { name: 'Mobile App Redesign', completed: 85, total: 45 }
        ];
    });
}
