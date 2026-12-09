import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { LanguageMenuComponent } from '@shared/components/language-menu/language-menu.component';
import { RootdevsLinkComponent } from '@shared/components/rootdevs-link/rootdevs-link.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LanguageMenuComponent, RootdevsLinkComponent, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class AppComponent {}
