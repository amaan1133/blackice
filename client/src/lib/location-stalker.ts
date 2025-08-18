
export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  address?: string;
  speed?: number;
  heading?: number;
}

export class LocationStalkerService {
  private locations: LocationData[] = [];
  private watchId: number | null = null;

  async startContinuousTracking(): Promise<void> {
    if (this.watchId) return;

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      
      this.watchId = navigator.geolocation.watchPosition(
        (position) => {
          this.recordLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: Date.now(),
            speed: position.coords.speed || undefined,
            heading: position.coords.heading || undefined
          });
        },
        (error) => {
          console.debug('Location error:', error);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );
    } catch (error) {
      console.debug('Location stalking failed:', error);
    }
  }

  private recordLocation(location: LocationData): void {
    this.locations.push(location);
    
    // Keep only last 100 locations
    if (this.locations.length > 100) {
      this.locations.shift();
    }

    // Try to get address
    this.reverseGeocode(location.latitude, location.longitude)
      .then(address => {
        if (address) {
          location.address = address;
        }
      });
  }

  private async reverseGeocode(lat: number, lng: number): Promise<string | null> {
    try {
      const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`);
      const data = await response.json();
      return data.displayName || null;
    } catch (error) {
      return null;
    }
  }

  getLocationHistory(): LocationData[] {
    return [...this.locations];
  }

  getCurrentLocation(): LocationData | null {
    return this.locations.length > 0 ? this.locations[this.locations.length - 1] : null;
  }

  stopTracking(): void {
    if (this.watchId) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }
}

export const locationStalkerService = new LocationStalkerService();
