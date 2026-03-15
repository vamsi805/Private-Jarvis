import { SessionManager } from '../src/session/SessionManager';
import { ActionPlan } from '@private-jarvis/contracts';

describe('SessionManager', () => {
  let manager: SessionManager;

  beforeEach(() => {
    manager = new SessionManager();
  });

  describe('initial state', () => {
    it('should start in idle state', () => {
      expect(manager.getState()).toBe('idle');
    });

    it('should have no session ID initially', () => {
      expect(manager.getSessionId()).toBeNull();
    });
  });

  describe('startSession', () => {
    it('should transition to arming then listening', async () => {
      const states: string[] = [];
      manager.onStateChange((state) => states.push(state));

      await manager.startSession('push-to-talk');

      expect(states).toContain('arming');
      expect(states).toContain('listening');
    });

    it('should create a session ID', async () => {
      await manager.startSession('push-to-talk');

      expect(manager.getSessionId()).toBeTruthy();
      expect(manager.getSessionId()).toContain('session_');
    });
  });

  describe('interrupt', () => {
    it('should transition to interrupted from listening', async () => {
      await manager.startSession('push-to-talk');
      await manager.interrupt();

      expect(manager.getState()).toBe('interrupted');
    });

    it('should transition to interrupted from thinking', async () => {
      await manager.startSession('push-to-talk');
      await manager.startThinking();
      await manager.interrupt();

      expect(manager.getState()).toBe('interrupted');
    });
  });

  describe('canInterrupt', () => {
    it('should return true when listening', async () => {
      await manager.startSession('push-to-talk');

      expect(manager.canInterrupt()).toBe(true);
    });

    it('should return false when idle', () => {
      expect(manager.canInterrupt()).toBe(false);
    });

    it('should return false when confirming', async () => {
      await manager.startSession('push-to-talk');
      await manager.requestConfirmation({} as ActionPlan);

      expect(manager.canInterrupt()).toBe(false);
    });
  });

  describe('canRetry', () => {
    it('should return true when failed', async () => {
      await manager.startSession('push-to-talk');
      await manager.fail('test error');

      expect(manager.canRetry()).toBe(true);
    });

    it('should return true when interrupted', async () => {
      await manager.startSession('push-to-talk');
      await manager.interrupt();

      expect(manager.canRetry()).toBe(true);
    });

    it('should return false when idle', () => {
      expect(manager.canRetry()).toBe(false);
    });
  });
});
