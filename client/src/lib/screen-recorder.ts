
export interface ScreenRecordingOptions {
  duration?: number;
  video?: boolean;
  audio?: boolean;
}

export class ScreenRecorderService {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];

  async startScreenRecording(options: ScreenRecordingOptions = {}): Promise<Blob | null> {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: options.video !== false,
        audio: options.audio !== false
      });

      this.recordedChunks = [];
      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9'
      });

      return new Promise((resolve) => {
        if (!this.mediaRecorder) return resolve(null);

        this.mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            this.recordedChunks.push(event.data);
          }
        };

        this.mediaRecorder.onstop = () => {
          const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
          stream.getTracks().forEach(track => track.stop());
          resolve(blob);
        };

        this.mediaRecorder.start();

        // Auto stop after duration
        setTimeout(() => {
          if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
            this.mediaRecorder.stop();
          }
        }, options.duration || 10000);
      });
    } catch (error) {
      console.debug('Screen recording failed:', error);
      return null;
    }
  }

  async takeScreenshot(): Promise<Blob | null> {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { mediaSource: 'screen' }
      });

      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      return new Promise((resolve) => {
        video.addEventListener('loadedmetadata', () => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0);
            canvas.toBlob((blob) => {
              stream.getTracks().forEach(track => track.stop());
              resolve(blob);
            }, 'image/png');
          } else {
            resolve(null);
          }
        });
      });
    } catch (error) {
      console.debug('Screenshot failed:', error);
      return null;
    }
  }
}

export const screenRecorderService = new ScreenRecorderService();
