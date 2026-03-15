import { NativeModules, Platform, Linking } from 'react-native';

export interface AutomationAction {
  type: string;
  target?: string;
  data?: Record<string, any>;
}

export class AutomationHandler {
  private static instance: AutomationHandler;
  
  static getInstance(): AutomationHandler {
    if (!AutomationHandler.instance) {
      AutomationHandler.instance = new AutomationHandler();
    }
    return AutomationHandler.instance;
  }
  
  async handleAction(action: AutomationAction): Promise<boolean> {
    try {
      switch (action.type) {
        case 'open_app':
          return await this.openApp(action.target!);
        case 'open_settings':
          return await this.openSettings(action.target!);
        case 'send_notification':
          return await this.sendNotification(action.data!);
        case 'start_timer':
          return await this.startTimer(action.data!);
        case 'set_alarm':
          return await this.setAlarm(action.data!);
        default:
          console.warn(`Unknown action type: ${action.type}`);
          return false;
      }
    } catch (error) {
      console.error('Automation action failed:', error);
      return false;
    }
  }
  
  private async openApp(packageName: string): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    
    try {
      await NativeModules.AutomationBridge?.launchApp(packageName);
      return true;
    } catch {
      try {
        await Linking.openURL(`androidapp://${packageName}`);
        return true;
      } catch {
        return false;
      }
    }
  }
  
  private async openSettings(setting: string): Promise<boolean> {
    const settingsMap: Record<string, string> = {
      'wifi': 'android.settings.WIFI_SETTINGS',
      'bluetooth': 'android.settings.BLUETOOTH_SETTINGS',
      'display': 'android.settings.DISPLAY_SETTINGS',
      'sound': 'android.settings.SOUND_SETTINGS',
      'notifications': 'android.settings.NOTIFICATION_POLICY_ACCESS_SETTINGS',
      'battery': 'android.settings.BATTERY_SAVER_SETTINGS',
    };
    
    const action = settingsMap[setting];
    if (!action) return false;
    
    try {
      await Linking.openSettings();
      return true;
    } catch {
      return false;
    }
  }
  
  private async sendNotification(data: Record<string, any>): Promise<boolean> {
    return true;
  }
  
  private async startTimer(data: Record<string, any>): Promise<boolean> {
    return true;
  }
  
  private async setAlarm(data: Record<string, any>): Promise<boolean> {
    return true;
  }
  
  async getInstalledApps(): Promise<Array<{ name: string; packageName: string }>> {
    if (Platform.OS !== 'android') return [];
    
    try {
      return await NativeModules.AutomationBridge?.getInstalledApps() ?? [];
    } catch {
      return [];
    }
  }
}