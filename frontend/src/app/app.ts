import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { ConfigService } from './config.service';
import { RouteLoader } from './shared/components/route-loader/route-loader';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouteLoader],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  protected readonly title = signal('frontend');

  private readonly configService = inject(ConfigService);
  private readonly titleService = inject(Title);

  ngOnInit(): void {
    if (this.configService.organizationName) {
      this.titleService.setTitle(this.configService.organizationName);
    }

    if (this.configService.dojahWidgetScriptUrl) {
      const script = document.createElement('script');
      script.src = this.configService.dojahWidgetScriptUrl;
      script.async = true;
      document.body.appendChild(script);
    }
  }
}
