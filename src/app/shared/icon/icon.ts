import { Component, input } from '@angular/core';

const paths = {
  layers: 'm12 2 10 5-10 5L2 7zm-10 10 10 5 10-5m-20 5 10 5 10-5',
  dashboard: 'M3 3h7v9H3zm11 0h7v5h-7zm0 9h7v9h-7zM3 16h7v5H3z',
  documents: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v6h6M8 13h8m-8 4h8',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8zM9 3h6l.6 2.4 2 .9 2.1-.9 2 3.5-1.7 1.7v2.8l1.7 1.7-2 3.5-2.1-.9-2 .9L15 21H9l-.6-2.4-2-.9-2.1.9-2-3.5L4 13.4v-2.8L2.3 8.9l2-3.5 2.1.9 2-.9z',
  plus: 'M12 5v14m-7-7h14',
  chevron: 'm9 18 6-6-6-6',
  arrow: 'M5 12h14m-7-7 7 7-7 7',
  back: 'M19 12H5m7-7-7 7 7 7',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM12 6v6l4 2',
  check: 'm5 12 4 4L19 6',
  edit: 'M12 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l4 4v5m-4-9v5h4m-4 11 6-6 2 2-6 6-3 1z',
  search: 'M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-2 6 4 4',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  userPlus: 'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm5 1v6m-3-3h6',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8m-8 4h8',
  fileCheck: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6m-12 7 2 2 5-5',
  receipt: 'M4 3l2 1 2-1 2 1 2-1 2 1 2-1 2 1 2-1v18l-2-1-2 1-2-1-2 1-2-1-2 1-2-1-2 1zm4 5h8m-8 4h8m-8 4h5',
  image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm5 6a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm11 7-5-5L6 21',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m9-12v12m-5-5 5 5 5-5',
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm-2 3 10 6 10-6',
} as const;

@Component({
  selector: 'app-icon',
  host: { class: 'lucide', 'aria-hidden': 'true' },
  template: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path [attr.d]="paths[name()]"/></svg>',
})
export class Icon {
  readonly name = input.required<keyof typeof paths>();
  protected readonly paths = paths;
}
