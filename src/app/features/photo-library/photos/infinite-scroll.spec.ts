import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InfiniteScroll } from './infinite-scroll';

class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];

  readonly observed: Element[] = [];
  disconnected = false;

  constructor(
    private readonly callback: IntersectionObserverCallback,
    readonly options?: IntersectionObserverInit,
  ) {
    FakeIntersectionObserver.instances.push(this);
  }

  static get latest(): FakeIntersectionObserver {
    return FakeIntersectionObserver.instances.at(-1)!;
  }

  observe(element: Element): void {
    this.observed.push(element);
  }

  disconnect(): void {
    this.disconnected = true;
  }

  emit(isIntersecting: boolean): void {
    this.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

@Component({
  imports: [InfiniteScroll],
  template: `
    @if (sentinelVisible()) {
      <div
        appInfiniteScroll
        [appInfiniteScrollRootMargin]="'600px'"
        (scrolledToEnd)="hits = hits + 1"
      ></div>
    }
  `,
})
class HostComponent {
  readonly sentinelVisible = signal(true);
  hits = 0;
}

describe('InfiniteScroll', () => {
  let fixture: ComponentFixture<HostComponent>;
  let originalImplementation: typeof IntersectionObserver | undefined;

  beforeEach(async () => {
    FakeIntersectionObserver.instances = [];
    originalImplementation = window.IntersectionObserver;
    Object.defineProperty(window, 'IntersectionObserver', {
      value: FakeIntersectionObserver,
      configurable: true,
    });

    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
  });

  afterEach(() => {
    Object.defineProperty(window, 'IntersectionObserver', {
      value: originalImplementation,
      configurable: true,
    });
  });

  it('observes with the configured margin and emits only while intersecting', () => {
    const observer = FakeIntersectionObserver.latest;
    expect(observer.observed).toEqual([fixture.nativeElement.querySelector('div')]);
    expect(observer.options?.rootMargin).toBe('600px');

    observer.emit(false);
    observer.emit(true);
    expect(fixture.componentInstance.hits).toBe(1);
  });

  it('disconnects and re-arms when the loading sentinel is recreated', async () => {
    const first = FakeIntersectionObserver.latest;
    fixture.componentInstance.sentinelVisible.set(false);
    await fixture.whenStable();
    expect(first.disconnected).toBe(true);

    fixture.componentInstance.sentinelVisible.set(true);
    await fixture.whenStable();
    const second = FakeIntersectionObserver.latest;
    expect(second).not.toBe(first);

    second.emit(true);
    expect(fixture.componentInstance.hits).toBe(1);
  });

  it('renders safely when IntersectionObserver is unavailable', async () => {
    Object.defineProperty(window, 'IntersectionObserver', {
      value: undefined,
      configurable: true,
    });

    fixture.destroy();
    fixture = TestBed.createComponent(HostComponent);
    await expect(fixture.whenStable()).resolves.not.toThrow();
  });
});
