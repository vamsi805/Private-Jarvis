import { ToolRegistry } from './ToolRegistry';
import { TOOL_DEFINITIONS } from './definitions';
import * as executors from './executors';

export function createToolRegistry(): ToolRegistry {
  const registry = new ToolRegistry();
  
  registry.register(TOOL_DEFINITIONS[0], new executors.GetTimeTool());
  registry.register(TOOL_DEFINITIONS[1], new executors.CreateReminderTool());
  registry.register(TOOL_DEFINITIONS[2], new executors.SearchNotesTool());
  registry.register(TOOL_DEFINITIONS[3], new executors.CreateNoteTool());
  registry.register(TOOL_DEFINITIONS[4], new executors.GetCalendarEventsTool());
  registry.register(TOOL_DEFINITIONS[5], new executors.CreateCalendarEventTool());
  registry.register(TOOL_DEFINITIONS[6], new executors.SearchContactsTool());
  registry.register(TOOL_DEFINITIONS[7], new executors.GetContactDetailsTool());
  registry.register(TOOL_DEFINITIONS[8], new executors.SearchAppsTool());
  registry.register(TOOL_DEFINITIONS[9], new executors.LaunchAppTool());
  registry.register(TOOL_DEFINITIONS[10], new executors.ClipboardReadTool());
  registry.register(TOOL_DEFINITIONS[11], new executors.ClipboardWriteTool());
  
  return registry;
}

export * from './ToolRegistry';
export * from './definitions';
