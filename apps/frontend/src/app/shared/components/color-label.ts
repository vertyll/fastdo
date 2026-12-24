import { Component, input } from '@angular/core';

/** A name with a dot of the color its project gave it, such as a status or a category. */
@Component({
  selector: 'app-color-label',
  template: `<span class="dot" aria-hidden="true" [style.background-color]="color()"></span><ng-content />`,
  styleUrl: './color-label.css',
})
export class ColorLabel {
  public readonly color = input.required<string | null>();
}
