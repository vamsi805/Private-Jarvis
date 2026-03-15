import type { ToolCall, ExecutionReceipt, ToolDefinition } from '@private-jarvis/contracts';

export interface ToolExecutorConfig {
  timeout: number;
  maxRetries: number;
}

export class ToolExecutor {
  private registry: Map<string, ToolDefinition> = new Map();
  private config: ToolExecutorConfig;

  constructor(config: ToolExecutorConfig = { timeout: 30000, maxRetries: 3 }) {
    this.config = config;
  }

  registerTool(tool: ToolDefinition): void {
    this.registry.set(tool.id, tool);
  }

  getTool(id: string): ToolDefinition | undefined {
    return this.registry.get(id);
  }

  async execute(toolCall: ToolCall): Promise<ExecutionReceipt> {
    const startTime = Date.now();
    const tool = this.registry.get(toolCall.toolId);

    if (!tool) {
      return {
        id: toolCall.id,
        toolId: toolCall.toolId,
        status: 'failure',
        input: toolCall.arguments,
        error: `Tool ${toolCall.toolId} not found`,
        timestamp: startTime,
        duration: Date.now() - startTime
      };
    }

    try {
      const result = await this.executeTool(tool, toolCall.arguments as Record<string, unknown>);
      return {
        id: toolCall.id,
        toolId: toolCall.toolId,
        status: 'success',
        input: toolCall.arguments,
        output: result as object | undefined,
        timestamp: startTime,
        duration: Date.now() - startTime
      };
    } catch (error) {
      return {
        id: toolCall.id,
        toolId: toolCall.toolId,
        status: 'failure',
        input: toolCall.arguments,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: startTime,
        duration: Date.now() - startTime
      };
    }
  }

  private async executeTool(tool: ToolDefinition, args: Record<string, unknown>): Promise<unknown> {
    switch (tool.id) {
      case 'get_time':
        return this.getTime();
      case 'create_reminder':
        return this.createReminder(args);
      case 'search_notes':
        return this.searchNotes(args);
      default:
        return { success: true, message: 'Mock execution' };
    }
  }

  private getTime(): { time: string; timezone: string } {
    const now = new Date();
    return {
      time: now.toLocaleTimeString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
  }

  private createReminder(args: Record<string, unknown>): { id: string; success: boolean } {
    return {
      id: `reminder_${Date.now()}`,
      success: true
    };
  }

  private searchNotes(args: Record<string, unknown>): { results: string[] } {
    return {
      results: ['Sample note 1', 'Sample note 2']
    };
  }
}
