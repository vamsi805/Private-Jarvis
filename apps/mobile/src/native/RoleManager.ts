import type { NativeModule } from 'react-native';

export interface RoleManager extends NativeModule {
  isRoleHeld(role: string): Promise<boolean>;
  requestRole(role: string): Promise<boolean>;
  openAssistantSettings(): void;
}
