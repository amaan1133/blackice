
export interface NetworkInfo {
  ip?: string;
  connectionType?: string;
  downlink?: number;
  rtt?: number;
  nearbyNetworks?: any[];
}

export class NetworkScannerService {
  async getNetworkInfo(): Promise<NetworkInfo> {
    const info: NetworkInfo = {};

    // Get connection info
    try {
      const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
      if (connection) {
        info.connectionType = connection.effectiveType;
        info.downlink = connection.downlink;
        info.rtt = connection.rtt;
      }
    } catch (error) {
      console.debug('Network API not available');
    }

    // Try to get IP address
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      info.ip = data.ip;
    } catch (error) {
      console.debug('IP fetch failed');
    }

    return info;
  }

  async scanNearbyNetworks(): Promise<any[]> {
    try {
      // Try to get WiFi networks (experimental API)
      if ('navigator' in window && 'wifi' in navigator) {
        const networks = await (navigator as any).wifi.getAvailableNetworks();
        return networks.map((network: any) => ({
          ssid: network.ssid,
          security: network.security,
          signalStrength: network.signalStrength
        }));
      }
    } catch (error) {
      console.debug('WiFi scanning not available');
    }
    return [];
  }

  async getBluetoothDevices(): Promise<any[]> {
    try {
      if ('bluetooth' in navigator) {
        const devices = await (navigator as any).bluetooth.getAvailability();
        return devices;
      }
    } catch (error) {
      console.debug('Bluetooth scanning not available');
    }
    return [];
  }
}

export const networkScannerService = new NetworkScannerService();
