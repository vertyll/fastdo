import { Component } from '@angular/core';
import { LegalDocument } from './legal-document';

@Component({
  selector: 'app-terms-page',
  imports: [LegalDocument],
  template: `
    <app-legal-document titleKey="interface.legal.terms" sectionsKey="interface.legal.terms" [sections]="sections" />
  `,
})
export class TermsPage {
  protected readonly sections = ['service', 'account', 'content', 'availability', 'contact'];
}
