import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { RootdevsLinkComponent } from '@shared/components/rootdevs-link/rootdevs-link.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RootdevsLinkComponent, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class AppComponent {}
