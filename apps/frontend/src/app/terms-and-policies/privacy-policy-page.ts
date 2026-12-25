import { Component } from '@angular/core';
import { LegalDocument } from './legal-document';

@Component({
  selector: 'app-privacy-policy-page',
  imports: [LegalDocument],
  template: `
    <app-legal-document
      titleKey="interface.legal.privacyPolicy"
      sectionsKey="interface.legal.privacyPolicy"
      [sections]="sections"
    />
  `,
})
export class PrivacyPolicyPage {
  protected readonly sections = [
    'controller',
    'data',
    'purpose',
    'recipients',
    'retention',
    'rights',
    'provision',
    'cookies',
  ];
}
