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
  private readonly api = inject(PortfolioApi);
  protected readonly profile = inject(SiteProfile).profile;
  protected readonly adminUrl = this.api.remotePage('/admin');
  protected readonly adminEnabled = this.api.localFormsEnabled;
  protected readonly currentYear = new Date().getFullYear();
}
