import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FavoritesStore } from '../../favorites/favorites-store';

@Component({
  selector: 'app-header',
  imports: [MatToolbarModule, MatButtonModule, MatIconModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  protected readonly favorites = inject(FavoritesStore);

  protected readonly savedLabel = computed(() => {
    const count = this.favorites.count();
    return `${count} ${count === 1 ? 'photo' : 'photos'} saved`;
  });

  protected readonly exactMatch = { exact: true } as const;
}
