import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-toolbar',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <div class="input-group" style="max-width: 380px;">
        <input
          type="text"
          class="form-control"
          [placeholder]="placeholder"
          [(ngModel)]="searchText"
          (keyup.enter)="searchSubmit.emit(searchText)" />
        <button class="btn btn-outline-secondary" type="button" (click)="searchSubmit.emit(searchText)">
          Search
        </button>
        @if (searchText) {
          <button class="btn btn-outline-secondary" type="button" (click)="clear()">Clear</button>
        }
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary" type="button" (click)="refresh.emit()">Refresh</button>
        @if (addLabel) {
          <button class="btn btn-primary" type="button" (click)="addNew.emit()">+ {{ addLabel }}</button>
        }
      </div>
    </div>
  `
})
export class SearchToolbarComponent {
  @Input() placeholder = 'Search records...';
  @Input() addLabel = 'New Record';
  @Output() searchSubmit = new EventEmitter<string>();
  @Output() refresh = new EventEmitter<void>();
  @Output() addNew = new EventEmitter<void>();

  searchText = '';

  clear(): void {
    this.searchText = '';
    this.searchSubmit.emit('');
  }
}
