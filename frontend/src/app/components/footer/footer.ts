import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PortfolioApi } from '../../services/portfolio-api';
import { SiteProfile } from '../../services/site-profile';
@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly profile = inject(SiteProfile).profile;
  protected readonly adminEnabled = inject(PortfolioApi).enabled;
  protected readonly currentYear = new Date().getFullYear();
}
