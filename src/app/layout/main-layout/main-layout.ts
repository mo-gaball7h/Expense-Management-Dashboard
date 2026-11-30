import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { AuthService } from '../../core/services/auth.service';
import { PermissionService } from '../../core/services/permission.service';
import { Role } from '../../core/models/auth.model';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet, ConfirmDialogModule],
  providers: [ConfirmationService],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss'
})
export class MainLayout implements OnInit {
  menuOpen = false;
  sidebarCollapsed = false;
  userMenuOpen = false;
  accessMenuOpen = false;
  isDarkMode = false;

  constructor(
    private router: Router,
    private confirmation: ConfirmationService,
    private auth: AuthService,
    public permissions: PermissionService
  ) {}

  get currentUser() { return this.auth.currentUser; }

  get sidebarToggleIcon(): string {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 900;
    return isMobile ? (this.menuOpen ? 'pi-times' : 'pi-bars') : (this.sidebarCollapsed ? 'pi-angle-double-right' : 'pi-bars');
  }

  get sidebarExpanded(): boolean {
    return typeof window !== 'undefined' && window.innerWidth <= 900 ? this.menuOpen : !this.sidebarCollapsed;
  }

  get avatarInitials(): string {
    return (this.currentUser?.name ?? 'User').split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase();
  }

  get roleLabel(): string {
    const labels: Record<Role, string> = {
      admin: 'Administrator', manager: 'Finance Manager', accountant: 'Accountant', viewer: 'Read-only Viewer'
    };
    return this.currentUser ? labels[this.currentUser.role] : 'Guest';
  }

  ngOnInit(): void {
    this.isDarkMode = localStorage.getItem('theme') === 'dark';
    this.sidebarCollapsed = localStorage.getItem('sidebar-collapsed') === 'true';
    this.applyTheme();
  }

  toggleSidebar(): void {
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      this.menuOpen = !this.menuOpen;
      return;
    }
    this.menuOpen = false;
    this.sidebarCollapsed = !this.sidebarCollapsed;
    localStorage.setItem('sidebar-collapsed', String(this.sidebarCollapsed));
  }

  toggleAccessMenu(): void {
    if (this.sidebarCollapsed) {
      this.sidebarCollapsed = false;
      localStorage.setItem('sidebar-collapsed', 'false');
      this.accessMenuOpen = true;
      return;
    }
    this.accessMenuOpen = !this.accessMenuOpen;
  }
  closeMenu(): void { 
    this.menuOpen = false; 
  }

  toggleUserMenu(event: Event): void {
    event.stopPropagation();
    this.userMenuOpen = !this.userMenuOpen;
  }

  closeUserMenu(): void {
    this.userMenuOpen = false;
  }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
  }

  private applyTheme(): void {
    document.body.classList.toggle('dark-mode', this.isDarkMode);
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
  }
  logout(): void {
    this.userMenuOpen = false;
    this.confirmation.confirm({
      header: 'Sign out?',
      message: 'Are you sure you want to sign out of Spendwise?',
      icon: 'pi pi-sign-out',
      acceptLabel: 'Logout',
      rejectLabel: 'Cancel',
      acceptIcon: 'pi pi-sign-out',
      rejectIcon: '',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary',
      defaultFocus: 'reject',
      closeOnEscape: false,
      dismissableMask: false,
      accept: () => {
        this.auth.signOut();
        this.router.navigate(['/login']);
      }
    });
  }
}
