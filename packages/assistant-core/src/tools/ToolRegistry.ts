import { ToolDefinition, ToolCall, ExecutionReceipt } from '@private-jarvis/contracts';

export interface ToolExecutor {
  execute(args: Record<string, any>): Promise<any>;
}

export class ToolRegistry {
  private tools: Map<string, ToolDefinition> = new Map();
  private executors: Map<string, ToolExecutor> = new Map();
  
  register(definition: ToolDefinition, executor: ToolExecutor): void {
    this.tools.set(definition.id, definition);
    this.executors.set(definition.id, executor);
  }
  
  getTool(id: string): ToolDefinition | undefined {
    return this.tools.get(id);
  }
  
  getAllTools(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }
  
  getToolsByCategory(category: string): ToolDefinition[] {
    return this.getAllTools().filter(t => t.category === category);
  }
  
  async execute(
    toolId: string,
    args: Record<string, any>
  ): Promise<ExecutionReceipt> {
    const tool = this.tools.get(toolId);
    const executor = this.executors.get(toolId);
    
    if (!tool || !executor) {
      throw new Error(`Tool ${toolId} not found`);
    }
    
    const startTime = Date.now();
    const toolCall: ToolCall = {
      id: `call_${Date.now()}`,
      toolId,
      arguments: args,
      status: 'executing',
    };
    
    try {
      const result = await executor.execute(args);
      
      return {
        id: toolCall.id,
        toolId,
        status: 'success',
        input: args,
        output: result,
        timestamp: startTime,
        duration: Date.now() - startTime,
      };
    } catch (error: any) {
      return {
        id: toolCall.id,
        toolId,
        status: 'failure',
        input: args,
        error: error.message,
        timestamp: startTime,
        duration: Date.now() - startTime,
      };
    }
  }
  
  validateArgs(toolId: string, args: Record<string, any>): boolean {
    const tool = this.tools.get(toolId);
    if (!tool) return false;
    
    const required = (tool.inputSchema as any).required || [];
    return required.every((r: string) => args[r] !== undefined);
  }
}
