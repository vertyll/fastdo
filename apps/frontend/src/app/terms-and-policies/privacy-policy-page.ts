import { Component } from '@angular/core';
import { LegalDocument } from './legal-document';

@Component({
  selector: 'app-privacy-policy-page',
  imports: [LegalDocument],
  template: `
    <app-legal-document
      titleKey="TermsAndPolicies.privacyPolicy"
      sectionsKey="TermsAndPolicies.privacyPolicySections"
    />
  `,
})
export class PrivacyPolicyPage {}
