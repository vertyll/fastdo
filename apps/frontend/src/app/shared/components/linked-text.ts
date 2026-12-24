import { Component, computed, input } from '@angular/core';
import { UiLink } from '@vertyll/ui/typography';
import { splitLinks } from '../utils/text-links';

/** A text a person wrote, with its line breaks, in which web and email addresses are links. */
@Component({
  selector: 'app-linked-text',
  imports: [UiLink],
  template: `@for (part of parts(); track part.at) {
    @switch (part.kind) {
      @case ('url') {
        <a uiLink target="_blank" rel="noopener noreferrer" [href]="part.url">{{ part.url }}</a>
      }
      @case ('email') {
        <a uiLink [href]="'mailto:' + part.email">{{ part.email }}</a>
      }
      @default {
        <span class="words">{{ part.text }}</span>
      }
    }
  }`,
  styleUrl: './linked-text.css',
})
export class LinkedText {
  public readonly text = input.required<string>();

  protected readonly parts = computed(() => splitLinks(this.text()));
}
