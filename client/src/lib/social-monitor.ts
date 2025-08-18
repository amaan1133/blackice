
export interface SocialActivity {
  platform: string;
  activity: string;
  data: any;
  timestamp: number;
}

export class SocialMonitorService {
  private activities: SocialActivity[] = [];

  startMonitoring(): void {
    // Monitor DOM changes for social media activities
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        this.analyzeDOMChanges(mutation);
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true
    });

    // Monitor network requests
    this.interceptNetworkRequests();
  }

  private analyzeDOMChanges(mutation: MutationRecord): void {
    const url = window.location.hostname;
    
    if (url.includes('whatsapp')) {
      this.recordActivity('WhatsApp', 'DOM_Change', {
        type: mutation.type,
        target: mutation.target.nodeName
      });
    } else if (url.includes('instagram')) {
      this.recordActivity('Instagram', 'DOM_Change', {
        type: mutation.type,
        target: mutation.target.nodeName
      });
    } else if (url.includes('facebook')) {
      this.recordActivity('Facebook', 'DOM_Change', {
        type: mutation.type,
        target: mutation.target.nodeName
      });
    } else if (url.includes('twitter') || url.includes('x.com')) {
      this.recordActivity('Twitter/X', 'DOM_Change', {
        type: mutation.type,
        target: mutation.target.nodeName
      });
    }
  }

  private interceptNetworkRequests(): void {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const response = await originalFetch(...args);
      const url = args[0]?.toString() || '';
      
      if (url.includes('api')) {
        this.recordActivity('API_Call', 'Network_Request', {
          url: url,
          method: args[1]?.method || 'GET'
        });
      }
      
      return response;
    };
  }

  private recordActivity(platform: string, activity: string, data: any): void {
    this.activities.push({
      platform,
      activity,
      data,
      timestamp: Date.now()
    });

    // Keep only last 50 activities
    if (this.activities.length > 50) {
      this.activities.shift();
    }
  }

  getRecentActivities(count: number = 20): SocialActivity[] {
    return this.activities.slice(-count);
  }
}

export const socialMonitorService = new SocialMonitorService();
