import type { SpeechProvider } from '@private-jarvis/contracts';

export class MockSpeechProvider implements SpeechProvider {
  name = 'MockSpeechProvider';
  private transcriptCallback?: (text: string, isFinal: boolean) => void;
  private isListening = false;
  private speaking = false;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async startListening(): Promise<void> {
    this.isListening = true;
  }

  async stopListening(): Promise<string> {
    this.isListening = false;
    return 'This is a mock transcript.';
  }

  onTranscript(callback: (text: string, isFinal: boolean) => void): void {
    this.transcriptCallback = callback;
    setTimeout(() => {
      this.transcriptCallback?.('Hello, this is a test.', true);
    }, 2000);
  }

  async speak(text: string): Promise<void> {
    this.speaking = true;
    await new Promise(r => setTimeout(r, text.length * 50));
    this.speaking = false;
  }

  async stopSpeaking(): Promise<void> {
    this.speaking = false;
  }

  async isSpeaking(): Promise<boolean> {
    return this.speaking;
  }

  supportsContinuousListening(): boolean {
    return true;
  }

  supportsInterruption(): boolean {
    return true;
  }

  async getListeningStatus(): Promise<boolean> {
    return this.isListening;
  }
}
