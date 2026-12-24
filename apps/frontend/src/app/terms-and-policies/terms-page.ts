import { Component } from '@angular/core';
import { LegalDocument } from './legal-document';

@Component({
  selector: 'app-terms-page',
  imports: [LegalDocument],
  template: ` <app-legal-document titleKey="TermsAndPolicies.terms" sectionsKey="TermsAndPolicies.termsSections" /> `,
})
export class TermsPage {}
