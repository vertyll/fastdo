import { Component, input, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiInput } from '@vertyll/ui/field';

/** A field that adds a task by its name, for writing down many one after another. */
@Component({
  selector: 'app-quick-task',
  imports: [ReactiveFormsModule, TranslatePipe, UiButton, UiInput],
  templateUrl: './quick-task.html',
  styleUrl: './quick-task.css',
})
export class QuickTask {
  /** The name of the list the task is added to. */
  public readonly list = input.required<string>();
  public readonly added = output<string>();

  protected readonly name = new FormControl('', { nonNullable: true });

  protected add(event: Event): void {
    event.preventDefault();
    const name = this.name.value.trim();
    if (name) {
      this.added.emit(name);
      this.name.reset();
    }
  }
}
