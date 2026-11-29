import '@testing-library/jest-dom/vitest';

class ResizeObserverMock {
  observe(): void {
    // mock
  }
  unobserve(): void {
    // mock
  }
  disconnect(): void {
    // mock
  }
}

if (typeof window !== 'undefined') {
  window.ResizeObserver = ResizeObserverMock;
  window.scrollTo = () => {
    // mock
  };
  window.HTMLElement.prototype.scrollIntoView = () => {
    // mock
  };
  window.HTMLElement.prototype.hasPointerCapture = () => false;
  window.HTMLElement.prototype.releasePointerCapture = () => {
    // mock
  };
}
