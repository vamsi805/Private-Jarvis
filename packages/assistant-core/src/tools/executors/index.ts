import { ToolExecutor } from '../ToolRegistry';

export class GetTimeTool implements ToolExecutor {
  async execute(args: Record<string, any>): Promise<any> {
    const now = new Date();
    return {
      time: now.toLocaleTimeString(),
      date: now.toLocaleDateString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
  }
}

export class CreateReminderTool implements ToolExecutor {
  async execute(args: Record<string, any>): Promise<any> {
    const { title, time, notes } = args;
    
    return {
      id: `reminder_${Date.now()}`,
      title,
      time,
      status: 'created',
    };
  }
}

export class SearchNotesTool implements ToolExecutor {
  private notes: Array<{ id: string; title: string; content: string }> = [
    { id: '1', title: 'Shopping List', content: 'Milk, eggs, bread' },
    { id: '2', title: 'Meeting Notes', content: 'Discuss Q4 roadmap' },
  ];
  
  async execute(args: Record<string, any>): Promise<any> {
    const { query, limit = 10 } = args;
    const lowerQuery = query.toLowerCase();
    
    const results = this.notes.filter(
      n => n.title.toLowerCase().includes(lowerQuery) || 
           n.content.toLowerCase().includes(lowerQuery)
    ).slice(0, limit);
    
    return { results };
  }
}

export class CreateNoteTool implements ToolExecutor {
  async execute(args: Record<string, any>): Promise<any> {
    const { title, content } = args;
    const id = `note_${Date.now()}`;
    
    return { id, title };
  }
}

export class GetCalendarEventsTool implements ToolExecutor {
  async execute(args: Record<string, any>): Promise<any> {
    const { startDate, endDate, limit = 10 } = args;
    
    return {
      events: [
        {
          id: 'evt_1',
          title: 'Team Meeting',
          start: startDate,
          end: endDate,
        },
      ],
    };
  }
}

export class CreateCalendarEventTool implements ToolExecutor {
  async execute(args: Record<string, any>): Promise<any> {
    const { title, startTime, endTime, location, notes } = args;
    
    return {
      id: `evt_${Date.now()}`,
      title,
      startTime,
      endTime,
    };
  }
}

export class SearchContactsTool implements ToolExecutor {
  private contacts = [
    { id: '1', name: 'John Doe', phone: '+1234567890', email: 'john@example.com' },
    { id: '2', name: 'Jane Smith', phone: '+0987654321', email: 'jane@example.com' },
  ];
  
  async execute(args: Record<string, any>): Promise<any> {
    const { query } = args;
    const lowerQuery = query.toLowerCase();
    
    const results = this.contacts.filter(
      c => c.name.toLowerCase().includes(lowerQuery)
    );
    
    return { contacts: results };
  }
}

export class GetContactDetailsTool implements ToolExecutor {
  private contacts = [
    { id: '1', name: 'John Doe', phone: '+1234567890', email: 'john@example.com', addresses: ['123 Main St'] },
    { id: '2', name: 'Jane Smith', phone: '+0987654321', email: 'jane@example.com', addresses: ['456 Oak Ave'] },
  ];
  
  async execute(args: Record<string, any>): Promise<any> {
    const { contactId } = args;
    
    const contact = this.contacts.find(c => c.id === contactId);
    if (!contact) {
      throw new Error(`Contact ${contactId} not found`);
    }
    
    return contact;
  }
}

export class SearchAppsTool implements ToolExecutor {
  async execute(args: Record<string, any>): Promise<any> {
    const { query } = args;
    
    const apps = [
      { id: '1', name: 'Settings', packageName: 'com.android.settings' },
      { id: '2', name: 'Messages', packageName: 'com.google.android.apps.messages' },
    ].filter(a => a.name.toLowerCase().includes(query.toLowerCase()));
    
    return { apps };
  }
}

export class LaunchAppTool implements ToolExecutor {
  async execute(args: Record<string, any>): Promise<any> {
    const { packageName } = args;
    
    return { success: true };
  }
}

export class ClipboardReadTool implements ToolExecutor {
  async execute(args: Record<string, any>): Promise<any> {
    return { content: '' };
  }
}

export class ClipboardWriteTool implements ToolExecutor {
  async execute(args: Record<string, any>): Promise<any> {
    const { content } = args;
    return { success: true };
  }
}
