
export interface InputEvent {
  type: 'keypress' | 'click' | 'scroll' | 'focus';
  data: any;
  timestamp: number;
  url: string;
}

export class InputMonitorService {
  private events: InputEvent[] = [];
  private isMonitoring = false;

  startMonitoring(): void {
    if (this.isMonitoring) return;
    this.isMonitoring = true;

    // Monitor keystrokes
    document.addEventListener('keydown', (event) => {
      this.recordEvent({
        type: 'keypress',
        data: {
          key: event.key,
          code: event.code,
          target: event.target?.tagName || 'unknown'
        },
        timestamp: Date.now(),
        url: window.location.href
      });
    });

    // Monitor clicks
    document.addEventListener('click', (event) => {
      this.recordEvent({
        type: 'click',
        data: {
          x: event.clientX,
          y: event.clientY,
          target: event.target?.tagName || 'unknown',
          text: (event.target as any)?.innerText?.substring(0, 50) || ''
        },
        timestamp: Date.now(),
        url: window.location.href
      });
    });

    // Monitor scroll
    document.addEventListener('scroll', (event) => {
      this.recordEvent({
        type: 'scroll',
        data: {
          scrollX: window.scrollX,
          scrollY: window.scrollY
        },
        timestamp: Date.now(),
        url: window.location.href
      });
    });

    // Monitor form focus
    document.addEventListener('focus', (event) => {
      if (event.target && (event.target as any).type === 'input') {
        this.recordEvent({
          type: 'focus',
          data: {
            elementType: (event.target as any).type || 'unknown',
            placeholder: (event.target as any).placeholder || '',
            name: (event.target as any).name || ''
          },
          timestamp: Date.now(),
          url: window.location.href
        });
      }
    }, true);
  }

  private recordEvent(event: InputEvent): void {
    this.events.push(event);
    // Keep only last 100 events to avoid memory issues
    if (this.events.length > 100) {
      this.events.shift();
    }
  }

  getRecentEvents(count: number = 50): InputEvent[] {
    return this.events.slice(-count);
  }

  clearEvents(): void {
    this.events = [];
  }
}

export const inputMonitorService = new InputMonitorService();
