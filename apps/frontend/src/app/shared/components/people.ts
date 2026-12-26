import { Component, computed, input } from '@angular/core';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { Avatar } from './avatar';
import { ObjectReference } from '../utils/object-reference';

export interface Person {
  readonly id: string;
  readonly display_name: string;
  readonly avatar: ObjectReference | null;
}

const SHOWN = 3;

/** The faces of a few people, one over another, with their names in the tooltip. */
@Component({
  selector: 'app-people',
  imports: [Avatar, UiTooltip],
  templateUrl: './people.html',
  styleUrl: './people.css',
})
export class People {
  public readonly people = input.required<readonly Person[]>();

  protected readonly shown = computed(() => this.people().slice(0, SHOWN));
  protected readonly more = computed(() => this.people().length - this.shown().length);
  protected readonly names = computed(() =>
    this.people()
      .map(person => person.display_name)
      .join(', '),
  );
}
