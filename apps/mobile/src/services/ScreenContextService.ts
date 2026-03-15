import { NativeModules, Platform } from 'react-native';

interface ScreenContext {
  packageName?: string;
  activityName?: string;
  textContent?: string;
  focusedElement?: string;
}

export class ScreenContextService {
  static async getCurrentScreenContext(): Promise<ScreenContext | null> {
    if (Platform.OS !== 'android') {
      return null;
    }
    
    try {
      const context = await NativeModules.ScreenContextBridge.getScreenContext();
      return context;
    } catch {
      return null;
    }
  }
  
  static async getTextContent(): Promise<string | null> {
    if (Platform.OS !== 'android') {
      return null;
    }
    
    try {
      return await NativeModules.AccessibilityBridge.getTextContent();
    } catch {
      return null;
    }
  }
  
  static isScreenContextEnabled(): boolean {
    return true;
  }
}
