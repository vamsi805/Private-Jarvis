export type VoiceSessionState =
  | 'idle'
  | 'arming'
  | 'listening'
  | 'transcribing'
  | 'thinking'
  | 'speaking'
  | 'confirming'
  | 'executing'
  | 'interrupted'
  | 'failed';
