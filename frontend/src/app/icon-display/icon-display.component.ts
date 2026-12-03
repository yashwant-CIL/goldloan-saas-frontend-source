import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

export interface SvgIcon {
  name: string;
  path: string;
  basename: string;
}

@Component({
  selector: 'app-icon-display',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './icon-display.component.html',
  styleUrl: './icon-display.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconDisplayComponent {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  icons = signal<SvgIcon[]>([]);
  copiedIcon = signal<string | null>(null);

  // New signals for search and dark background toggle
  searchTerm = signal<string>('');
  darkBackground = signal<boolean>(false);

  filteredIcons = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.icons();
    return this.icons().filter((icon) => icon.basename.toLowerCase().includes(term));
  });

  constructor() {
    this.loadIcons();
  }

  private loadIcons() {
    if (!isPlatformBrowser(this.platformId)) return;
    // We add a timestamp query parameter to bypass browser caching
    // when developing so newly generated icons appear immediately.
    this.http.get<SvgIcon[]>(`assets/icons.json?t=${new Date().getTime()}`).subscribe((data) => {
      this.icons.set(data);
    });
  }

  copyToClipboard(icon: SvgIcon) {
    const textToCopy = `assets/SVG/${icon.name}`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      this.copiedIcon.set(icon.name);
      setTimeout(() => {
        if (this.copiedIcon() === icon.name) {
          this.copiedIcon.set(null);
        }
      }, 2000);
    });
  }
}
