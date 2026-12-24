import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { LogoSymbol } from './logo-symbol';

@Component({
  selector: 'app-logo',
  imports: [LogoSymbol, TranslatePipe],
  templateUrl: './logo.html',
  styleUrl: './logo.css',
})
export class Logo {}
