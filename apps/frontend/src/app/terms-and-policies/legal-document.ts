import { Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiHeading } from '@vertyll/ui/typography';
import { LinkedText } from '../shared/components/linked-text';

/** A page of titled sections, each with the texts `<sectionsKey>.<section>.title` and `.content`. */
@Component({
  selector: 'app-legal-document',
  imports: [TranslatePipe, LinkedText, UiHeading, UiPageHeader],
  templateUrl: './legal-document.html',
  styleUrl: './legal-document.css',
})
export class LegalDocument {
  public readonly titleKey = input.required<string>();
  public readonly sectionsKey = input.required<string>();
  public readonly sections = input.required<readonly string[]>();
}
