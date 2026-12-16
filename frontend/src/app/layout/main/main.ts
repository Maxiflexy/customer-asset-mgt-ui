import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Sidebar } from './sidebar/sidebar';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { firstValueFrom } from 'rxjs';
import { Subject, takeUntil } from 'rxjs';
import { Topbar } from './topbar/topbar';
import { AlertModal, IAlertModal, MODAL_CONFIG, SessionStorageUtil, ThemeService } from '../../shared';
import { Router, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { AuthService, ROUTE_PATHS, StorageKeys } from '../../core';
import { KycStore } from '../../features/kyc/shared/store/kyc.store';
import { SidenavMode } from './shared/models';
import { ProfileStore } from '../../features/profile/shared/store/profile.store';

@Component({
  selector: 'app-main',
  imports: [Sidebar, CommonModule, MatSidenavModule, Topbar, RouterOutlet],
  templateUrl: './main.html',
  styleUrl: './main.scss',
})
export class Main implements OnInit, OnDestroy {
  readonly themeService = inject(ThemeService);
  readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly authService = inject(AuthService);
  private readonly kycStore = inject(KycStore);
  private readonly profileStore = inject(ProfileStore);
  /** True while the viewport is below the tablet breakpoint */
  isMobile = false;

  /** Whether the sidenav is open at all (relevant for the mobile overlay) */
  sidenavOpened = true;

  /** Wide (false) vs narrow/mini (true) rendering on desktop */
  sidenavCollapsed = false;

  sidenavMode: SidenavMode = 'side';

  darkMode = true;

  firstName = 'there';

  private readonly destroy$ = new Subject<void>();

  constructor(private readonly breakpointObserver: BreakpointObserver) {}

  async ngOnInit() {
    this.observeBreakpoints();
    this.firstName = SessionStorageUtil.getItem(StorageKeys.FIRST_NAME) || 'there';
    await Promise.all([this.getKycProfile(), this.getUserProfile(), this.getProfilePicture()]);
  }

  observeBreakpoints() {
    this.breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.TabletPortrait])
      .pipe(takeUntil(this.destroy$))
      .subscribe((result) => {
        this.isMobile = result.matches;

        if (this.isMobile) {
          // Below the breakpoint: sidenav becomes an overlay drawer,
          // hidden until the user opens it, and never mini/narrow.
          this.sidenavMode = 'over';
          this.sidenavOpened = false;
          this.sidenavCollapsed = false;
        } else {
          // Desktop/tablet-landscape: sidenav pushes content ("side" mode)
          // and stays open, toggling only between wide/narrow.
          this.sidenavMode = 'side';
          this.sidenavOpened = true;
        }
      });
  }

  async getKycProfile() {
    try {
      await this.kycStore.getKycProfile();
    } catch (error) {
      console.error('Failed to fetch KYC profile', error);
    }
  }

  async getUserProfile() {
    try {
      await this.profileStore.getProfile();
    } catch (error) {
      console.error('Failed to fetch user profile', error);
    }
  }

  async getProfilePicture() {
    try {
      await this.profileStore.getProfilePicture();
    } catch (error) {
      console.error('Failed to fetch profile picture', error);
    }
  }

  get headerAvatarUrl(): string {
    return this.profileStore.profilePictureUrl() || 'assets/images/avatars/avatar-sm.png';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Header hamburger click:
   *  - mobile: opens/closes the overlay drawer
   *  - desktop: toggles the sidebar between wide and narrow (mini) states
   */
  onSidebarToggle(): void {
    if (this.isMobile) {
      this.sidenavOpened = !this.sidenavOpened;
    } else {
      this.sidenavCollapsed = !this.sidenavCollapsed;
    }
  }

  onSidenavClosed(): void {
    if (this.isMobile) {
      this.sidenavOpened = false;
    }
  }

  onDarkModeChange(enabled: boolean): void {
    this.themeService.setPreference(enabled ? 'dark' : 'light');
  }

  onLogout(): void {
    const modalData: IAlertModal = {
      title: 'Logout?',
      subtitle: 'Are you sure you want to logout?',
      img: 'assets/images/alerts/warning.png',
      outlineBtnText: 'Cancel',
      solidBtnText: 'Logout',
      solidBtnClass: '!bg-error-text !text-white',
    };

    const dialogRef = this.dialog.open(AlertModal, {
      data: modalData,
      ...MODAL_CONFIG,
    });

    modalData.outlineBtnClick = () => {
      dialogRef.close();
    };

    modalData.solidBtnClick = async () => {
      dialogRef.close();
      try {
        await firstValueFrom(this.authService.logout());
      } catch {
        // proceed with local logout regardless
      } finally {
        this.authService.clearSession();
        this.router.navigate([ROUTE_PATHS.LOGIN.ROOT]);
      }
    };
  }

  goToProfile() {
    this.router.navigate([`${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PROFILE.ROOT}`]);
  }
}
