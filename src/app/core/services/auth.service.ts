import { Injectable, signal, computed, WritableSignal } from '@angular/core';
import { User } from '../models/user.model';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    // State
    private _currentUser: WritableSignal<User | null> = signal<User | null>(null);

    // Computeds
    readonly currentUser = this._currentUser.asReadonly();
    readonly isAuthenticated = computed(() => !!this._currentUser());

    constructor(private router: Router) {
        // Attempt to restore session
        this.restoreSession();
    }

    login() {
        // Mock login
        const mockUser: User = {
            id: 'u1',
            name: 'Demo User',
            email: 'demo@jupiter.com'
        };
        this._currentUser.set(mockUser);
        localStorage.setItem('user', JSON.stringify(mockUser));
        this.router.navigate(['/']);
    }

    logout() {
        this._currentUser.set(null);
        localStorage.removeItem('user');
        this.router.navigate(['/login']);
    }

    private restoreSession() {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                this._currentUser.set(user);
            } catch (e) {
                console.error('Failed to parse user session', e);
                localStorage.removeItem('user');
            }
        }
    }
}
