import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, FormRecord, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiCheckbox, UiChoice } from '@vertyll/ui/choice';
import { UiFormActions } from '@vertyll/ui/form-layout';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { UiLoading } from '@vertyll/ui/loading';
import { UiTable } from '@vertyll/ui/table';
import { finalize, map, startWith, switchMap } from 'rxjs';
import { LoadFailed } from '../shared/components/load-failed';
import { Messages } from '../shared/services/messages';
import { NotificationState } from './data-access/notification-state';
import { NotificationTypeEnum } from './defs/notification-type.enum';

/** Where news of one type is shown. */
type ChannelsForm = FormGroup<{ app: FormControl<boolean>; email: FormControl<boolean> }>;
type Channel = keyof ChannelsForm['controls'];

@Component({
  selector: 'app-notification-settings-page',
  imports: [
    LoadFailed,
    ReactiveFormsModule,
    TranslatePipe,
    UiButton,
    UiCheckbox,
    UiChoice,
    UiFormActions,
    UiPageHeader,
    UiScrollArea,
    UiLoading,
    UiTable,
  ],
  templateUrl: './notification-settings-page.html',
  styleUrl: './notification-settings-page.css',
})
export class NotificationSettingsPage {
  private readonly messages = inject(Messages);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly state = inject(NotificationState);
  protected readonly saving = signal(false);
  protected readonly channels = [
    { key: 'app', label: 'interface.notifications.inApp' },
    { key: 'email', label: 'interface.notifications.byEmail' },
  ] as const;

  /** The channels of each type, filled in anew whenever the settings of the server are. */
  protected readonly form = computed(() => {
    const settings = this.state.settings();
    const rows = (settings?.available_types ?? []).map((type): [string, ChannelsForm] => [
      type,
      this.channelsOf(!settings?.muted_types.includes(type), settings?.email_enabled_types.includes(type) ?? false),
    ]);
    return new FormRecord<ChannelsForm>(Object.fromEntries(rows));
  });

  // What is chosen in the form, which is not a signal itself.
  private readonly rows = toSignal(
    toObservable(this.form).pipe(
      switchMap(form =>
        form.valueChanges.pipe(
          startWith(null),
          map(() => Object.values(form.getRawValue())),
        ),
      ),
    ),
    { initialValue: [] },
  );

  /** How many types come by a channel; those off in the application cannot come by email. */
  protected share(channel: Channel): 'all' | 'some' | 'none' {
    const open = channel === 'app' ? this.rows() : this.rows().filter(({ app }) => app);
    const chosen = open.filter(row => row[channel]).length;
    if (chosen === 0) {
      return 'none';
    }
    return chosen === open.length ? 'all' : 'some';
  }

  /** Turns a channel on for every type, or off once it is on for all. */
  protected chooseAll(channel: Channel): void {
    const on = this.share(channel) !== 'all';
    for (const { controls } of Object.values(this.form().controls)) {
      if (controls[channel].enabled) {
        controls[channel].setValue(on);
      }
    }
  }

  protected save(): void {
    const chosen = Object.entries(this.form().getRawValue()) as [
      NotificationTypeEnum,
      { app: boolean; email: boolean },
    ][];
    this.saving.set(true);
    this.state
      .updateSettings({
        muted_types: chosen.filter(([, { app }]) => !app).map(([type]) => type),
        email_enabled_types: chosen.filter(([, { app, email }]) => app && email).map(([type]) => type),
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({ next: () => this.messages.success('interface.notifications.settingsUpdated'), error: () => {} });
  }

  // News that is off in the application is not sent by email either.
  private channelsOf(app: boolean, email: boolean): ChannelsForm {
    const channels = new FormGroup({
      app: new FormControl(app, { nonNullable: true }),
      email: new FormControl({ value: email && app, disabled: !app }, { nonNullable: true }),
    });
    channels.controls.app.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(on => {
      if (on) {
        channels.controls.email.enable();
      } else {
        channels.controls.email.reset(false);
        channels.controls.email.disable();
      }
    });
    return channels;
  }
}
