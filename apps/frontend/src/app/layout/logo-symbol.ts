import { Component } from '@angular/core';

/** The symbol of the application, an `svg` of its own, so that the side bar can keep it when it folds. */
@Component({
  selector: 'svg[appLogoSymbol]',
  template: `
    <svg:rect x="3" y="3" width="18" height="18" rx="4" />
    <svg:path d="M7.5 12.5l3 3 6-7" />
  `,
  styleUrl: './logo-symbol.css',
  host: { viewBox: '0 0 24 24', width: '24', height: '24', 'aria-hidden': 'true' },
})
export class LogoSymbol {}
