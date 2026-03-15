import { NativeModules, Platform } from 'react-native';

const { JarvisShortcuts } = NativeModules;

export interface ShortcutDescriptor {
  id: string;
  title: string;
  phrase: string;
}

export class iOSShortcutsService {
  static isAvailable(): boolean {
    return Platform.OS === 'ios';
  }
  
  static async getShortcuts(): Promise<ShortcutDescriptor[]> {
    if (!this.isAvailable()) return [];
    
    try {
      return [
        { id: 'activate', title: 'Activate Jarvis', phrase: 'Ask Jarvis to help' },
        { id: 'notes', title: 'Search Notes', phrase: 'Search notes in Jarvis' },
      ];
    } catch {
      return [];
    }
  }
  
  static async invokeShortcut(id: string): Promise<boolean> {
    if (!this.isAvailable()) return false;
    
    try {
      await NativeModules.ShortcutsBridge.invokeShortcut(id);
      return true;
    } catch {
      return false;
    }
  }
  
  static registerShortcutResponseHandler(callback: (shortcutId: string) => void): void {
    // Would register to receive shortcut invocations
  }
}
