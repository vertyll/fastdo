import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiImageCrop } from '@vertyll/ui/image-crop';
import { Messages } from '../../shared/services/messages';

/** How wide and high the picture is, in pixels: enough for the largest place it is shown at. */
const PICTURE_SIZE = 512;

/** Cuts a circle out of an image, and gives it as a file of its own. */
@Component({
  selector: 'app-crop-image',
  imports: [TranslatePipe, UiButton, UiDialog, UiImageCrop],
  templateUrl: './crop-image.html',
})
export class CropImage {
  private readonly messages = inject(Messages);

  protected readonly dialog = inject<DialogRef<File>>(DialogRef);
  protected readonly file = inject<File>(DIALOG_DATA);
  protected readonly saving = signal(false);

  protected async save(crop: UiImageCrop): Promise<void> {
    this.saving.set(true);
    try {
      const picture = await crop.crop(PICTURE_SIZE);
      const name = this.file.name.replace(/\.[^/.]+$/, '');
      this.dialog.close(new File([picture], `${name}-cropped.png`, { type: picture.type }));
    } catch {
      this.messages.error('interface.image.crop_failed');
    } finally {
      this.saving.set(false);
    }
  }

  /** The browser cannot show the file, so there is nothing to cut. */
  protected giveUp(): void {
    this.messages.error('interface.image.crop_failed');
    this.dialog.close();
  }
}
