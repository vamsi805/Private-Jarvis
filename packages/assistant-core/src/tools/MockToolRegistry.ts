import type { ToolDefinition } from '@private-jarvis/contracts';

export class MockToolRegistry {
  private tools: Map<string, ToolDefinition> = new Map();

  constructor() {
    this.registerDefaultTools();
  }

  private registerDefaultTools(): void {
    this.tools.set('get_time', {
      id: 'get_time',
      name: 'get_time',
      description: 'Get the current time',
      inputSchema: {
        type: 'object',
        properties: {},
        required: []
      },
      outputSchema: {
        type: 'object',
        properties: {
          time: { type: 'string' },
          timezone: { type: 'string' }
        }
      },
      riskLevel: 'low',
      requiresConfirmation: false,
      category: 'information'
    });

    this.tools.set('create_reminder', {
      id: 'create_reminder',
      name: 'create_reminder',
      description: 'Create a reminder',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          time: { type: 'string' },
          description: { type: 'string' }
        },
        required: ['title', 'time']
      },
      outputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          success: { type: 'boolean' }
        }
      },
      riskLevel: 'medium',
      requiresConfirmation: true,
      category: 'productivity'
    });

    this.tools.set('search_notes', {
      id: 'search_notes',
      name: 'search_notes',
      description: 'Search through notes',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          limit: { type: 'number' }
        },
        required: ['query']
      },
      outputSchema: {
        type: 'object',
        properties: {
          results: { type: 'array' }
        }
      },
      riskLevel: 'low',
      requiresConfirmation: false,
      category: 'information'
    });
  }

  getTool(id: string): ToolDefinition | undefined {
    return this.tools.get(id);
  }

  getAllTools(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  registerTool(tool: ToolDefinition): void {
    this.tools.set(tool.id, tool);
  }

  unregisterTool(id: string): void {
    this.tools.delete(id);
  }
}
