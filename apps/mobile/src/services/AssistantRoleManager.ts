import { NativeModules, Platform } from 'react-native';

const { RoleManager } = NativeModules;

export class AssistantRoleManager {
  static async requestAssistantRole(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return false;
    }
    
    try {
      const hasRole = await RoleManager.isRoleHeld('android.app.role.ASSISTANT');
      if (hasRole) {
        return true;
      }
      
      const result = await RoleManager.requestRole('android.app.role.ASSISTANT');
      return result;
    } catch (error) {
      console.error('Failed to request assistant role:', error);
      return false;
    }
  }
  
  static async isAssistantRoleEnabled(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return false;
    }
    
    try {
      return await RoleManager.isRoleHeld('android.app.role.ASSISTANT');
    } catch {
      return false;
    }
  }
  
  static openAssistantSettings(): void {
    if (Platform.OS === 'android') {
      RoleManager.openAssistantSettings();
    }
  }
}
