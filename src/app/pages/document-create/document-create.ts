import { Icon } from '../../shared/icon/icon';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-document-create',
  imports: [Icon, RouterLink],
  templateUrl: './document-create.html',
})
export class DocumentCreate {}
