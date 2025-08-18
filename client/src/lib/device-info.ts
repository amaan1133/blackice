
export interface DeviceInfo {
  userAgent: string;
  platform: string;
  language: string;
  screenResolution: string;
  timezone: string;
  batteryLevel?: number;
  networkType?: string;
  deviceMemory?: number;
  hardwareConcurrency: number;
  cookieEnabled: boolean;
  onlineStatus: boolean;
}

export class DeviceInfoService {
  async getDeviceInfo(): Promise<DeviceInfo> {
    const info: DeviceInfo = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      screenResolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      hardwareConcurrency: navigator.hardwareConcurrency,
      cookieEnabled: navigator.cookieEnabled,
      onlineStatus: navigator.onLine
    };

    // Get battery info if available
    try {
      const battery = await (navigator as any).getBattery();
      if (battery) {
        info.batteryLevel = Math.round(battery.level * 100);
      }
    } catch (error) {
      console.debug('Battery API not available');
    }

    // Get network info if available
    try {
      const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
      if (connection) {
        info.networkType = connection.effectiveType || connection.type;
      }
    } catch (error) {
      console.debug('Network API not available');
    }

    // Get device memory if available
    try {
      info.deviceMemory = (navigator as any).deviceMemory;
    } catch (error) {
      console.debug('Device memory API not available');
    }

    return info;
  }

  async getNetworkInfo(): Promise<any> {
    try {
      const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
      if (connection) {
        return {
          effectiveType: connection.effectiveType,
          downlink: connection.downlink,
          rtt: connection.rtt,
          saveData: connection.saveData
        };
      }
    } catch (error) {
      return null;
    }
    return null;
  }
}

export const deviceInfoService = new DeviceInfoService();
