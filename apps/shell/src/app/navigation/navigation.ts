import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Icon, type IconName } from '@prepvault/web-ui';

interface NavigationItem {
  label: string;
  path: string;
  icon: IconName;
}

/** One list of links. CSS alone turns it into a bottom bar, a narrow rail or a full sidebar. */
@Component({
  selector: 'pv-navigation',
  imports: [Icon, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './navigation.html',
  styleUrl: './navigation.scss',
})
export class Navigation {
  protected readonly items: NavigationItem[] = [
    { label: 'Notes', path: '/notes', icon: 'notes' },
    { label: 'Practice', path: '/practice', icon: 'practice' },
    { label: 'Tracker', path: '/tracker', icon: 'tracker' },
  ];
}
