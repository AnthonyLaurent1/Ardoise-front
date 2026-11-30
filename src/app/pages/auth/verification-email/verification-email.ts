import { Icon } from '../../../shared/icon/icon';
import {Component} from '@angular/core';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'app-verification-email',
  imports: [Icon, RouterLink],
  templateUrl: './verification-email.html',
  styleUrl: './verification-email.scss',
})
export class VerificationEmail {
  readonly email = sessionStorage.getItem(
    'ardoise_pending_verification_email',
  );
}
