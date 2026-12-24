import { DIALOG_DATA } from '@angular/cdk/dialog';
import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiDetails } from '@vertyll/ui/list';
import { AppDatePipe } from '../../shared/pipes/app-date-pipe';
import { NotificationDto } from '../defs/notification.defs';

@Component({
  selector: 'app-notification-details',
  imports: [AppDatePipe, TranslatePipe, UiDetails, UiDialog],
  templateUrl: './notification-details.html',
})
export class NotificationDetails {
  protected readonly notification = inject<NotificationDto>(DIALOG_DATA);
}
