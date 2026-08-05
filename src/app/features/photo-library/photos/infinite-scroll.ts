import { DOCUMENT } from '@angular/common';
import { Directive, ElementRef, OnDestroy, OnInit, inject, input, output } from '@angular/core';

@Directive({ selector: '[appInfiniteScroll]' })
export class InfiniteScroll implements OnInit, OnDestroy {
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #document = inject(DOCUMENT);

  readonly rootMargin = input('600px', { alias: 'appInfiniteScrollRootMargin' });
  readonly scrolledToEnd = output<void>();

  #observer?: IntersectionObserver;

  ngOnInit(): void {
    const view = this.#document.defaultView;
    if (!view?.IntersectionObserver) {
      return;
    }

    this.#observer = new view.IntersectionObserver(
      (entries) => {
        if (entries.some(({ isIntersecting }) => isIntersecting)) {
          this.scrolledToEnd.emit();
        }
      },
      { rootMargin: this.rootMargin() },
    );
    this.#observer.observe(this.#host.nativeElement);
  }

  ngOnDestroy(): void {
    this.#observer?.disconnect();
  }
}
