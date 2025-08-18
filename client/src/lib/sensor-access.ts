
export interface SensorData {
  accelerometer?: { x: number; y: number; z: number };
  gyroscope?: { x: number; y: number; z: number };
  magnetometer?: { x: number; y: number; z: number };
  orientation?: { alpha: number; beta: number; gamma: number };
  ambientLight?: number;
  proximity?: number;
}

export class SensorAccessService {
  private sensorData: SensorData = {};

  async startSensorMonitoring(): Promise<void> {
    // Device orientation
    if ('DeviceOrientationEvent' in window) {
      window.addEventListener('deviceorientation', (event) => {
        this.sensorData.orientation = {
          alpha: event.alpha || 0,
          beta: event.beta || 0,
          gamma: event.gamma || 0
        };
      });
    }

    // Device motion (accelerometer + gyroscope)
    if ('DeviceMotionEvent' in window) {
      window.addEventListener('devicemotion', (event) => {
        if (event.acceleration) {
          this.sensorData.accelerometer = {
            x: event.acceleration.x || 0,
            y: event.acceleration.y || 0,
            z: event.acceleration.z || 0
          };
        }
        if (event.rotationRate) {
          this.sensorData.gyroscope = {
            x: event.rotationRate.alpha || 0,
            y: event.rotationRate.beta || 0,
            z: event.rotationRate.gamma || 0
          };
        }
      });
    }

    // Ambient light sensor
    try {
      if ('AmbientLightSensor' in window) {
        const sensor = new (window as any).AmbientLightSensor();
        sensor.addEventListener('reading', () => {
          this.sensorData.ambientLight = sensor.illuminance;
        });
        sensor.start();
      }
    } catch (error) {
      console.debug('Ambient light sensor not available');
    }

    // Proximity sensor
    try {
      if ('ProximitySensor' in window) {
        const sensor = new (window as any).ProximitySensor();
        sensor.addEventListener('reading', () => {
          this.sensorData.proximity = sensor.distance;
        });
        sensor.start();
      }
    } catch (error) {
      console.debug('Proximity sensor not available');
    }
  }

  getCurrentSensorData(): SensorData {
    return { ...this.sensorData };
  }

  async requestPermissions(): Promise<void> {
    // Request device motion permissions (iOS 13+)
    if (typeof (window as any).DeviceOrientationEvent !== 'undefined' && typeof (window as any).DeviceOrientationEvent.requestPermission === 'function') {
      try {
        await (window as any).DeviceOrientationEvent.requestPermission();
      } catch (error) {
        console.debug('Device orientation permission denied');
      }
    }

    if (typeof (window as any).DeviceMotionEvent !== 'undefined' && typeof (window as any).DeviceMotionEvent.requestPermission === 'function') {
      try {
        await (window as any).DeviceMotionEvent.requestPermission();
      } catch (error) {
        console.debug('Device motion permission denied');
      }
    }
  }
}

export const sensorAccessService = new SensorAccessService();
