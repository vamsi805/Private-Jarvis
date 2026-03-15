import { ToolDefinition } from '@private-jarvis/contracts';

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    id: 'get_time',
    name: 'Get Time',
    description: 'Get the current time and date',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
    outputSchema: {
      type: 'object',
      properties: {
        time: { type: 'string' },
        date: { type: 'string' },
        timezone: { type: 'string' },
      },
    },
    riskLevel: 'low',
    requiresConfirmation: false,
    category: 'information',
  },
  {
    id: 'create_reminder',
    name: 'Create Reminder',
    description: 'Create a reminder with a title and time',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Title of the reminder' },
        time: { type: 'string', description: 'ISO datetime string' },
        notes: { type: 'string', description: 'Optional notes' },
      },
      required: ['title', 'time'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        time: { type: 'string' },
      },
    },
    riskLevel: 'medium',
    requiresConfirmation: true,
    category: 'productivity',
  },
  {
    id: 'search_notes',
    name: 'Search Notes',
    description: 'Search through notes',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
        limit: { type: 'number', description: 'Max results' },
      },
      required: ['query'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        results: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              content: { type: 'string' },
            },
          },
        },
      },
    },
    riskLevel: 'low',
    requiresConfirmation: false,
    category: 'productivity',
  },
  {
    id: 'create_note',
    name: 'Create Note',
    description: 'Create a new note',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Note title' },
        content: { type: 'string', description: 'Note content' },
      },
      required: ['title', 'content'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
      },
    },
    riskLevel: 'low',
    requiresConfirmation: false,
    category: 'productivity',
  },
  {
    id: 'get_calendar_events',
    name: 'Get Calendar Events',
    description: 'Get upcoming calendar events',
    inputSchema: {
      type: 'object',
      properties: {
        startDate: { type: 'string', description: 'Start date ISO string' },
        endDate: { type: 'string', description: 'End date ISO string' },
        limit: { type: 'number', description: 'Max events' },
      },
      required: ['startDate', 'endDate'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        events: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              start: { type: 'string' },
              end: { type: 'string' },
            },
          },
        },
      },
    },
    riskLevel: 'low',
    requiresConfirmation: false,
    category: 'productivity',
  },
  {
    id: 'create_calendar_event',
    name: 'Create Calendar Event',
    description: 'Create a new calendar event',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Event title' },
        startTime: { type: 'string', description: 'Start time ISO string' },
        endTime: { type: 'string', description: 'End time ISO string' },
        location: { type: 'string', description: 'Event location' },
        notes: { type: 'string', description: 'Event notes' },
      },
      required: ['title', 'startTime', 'endTime'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
      },
    },
    riskLevel: 'medium',
    requiresConfirmation: true,
    category: 'productivity',
  },
  {
    id: 'search_contacts',
    name: 'Search Contacts',
    description: 'Search for contacts by name',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
      },
      required: ['query'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        contacts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              phone: { type: 'string' },
              email: { type: 'string' },
            },
          },
        },
      },
    },
    riskLevel: 'low',
    requiresConfirmation: false,
    category: 'contacts',
  },
  {
    id: 'get_contact_details',
    name: 'Get Contact Details',
    description: 'Get full details of a contact',
    inputSchema: {
      type: 'object',
      properties: {
        contactId: { type: 'string', description: 'Contact ID' },
      },
      required: ['contactId'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        phone: { type: 'string' },
        email: { type: 'string' },
        addresses: { type: 'array' },
      },
    },
    riskLevel: 'low',
    requiresConfirmation: false,
    category: 'contacts',
  },
  {
    id: 'search_apps',
    name: 'Search Apps',
    description: 'Search for installed apps',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
      },
      required: ['query'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        apps: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              packageName: { type: 'string' },
            },
          },
        },
      },
    },
    riskLevel: 'low',
    requiresConfirmation: false,
    category: 'automation',
  },
  {
    id: 'launch_app',
    name: 'Launch App',
    description: 'Launch an installed app',
    inputSchema: {
      type: 'object',
      properties: {
        packageName: { type: 'string', description: 'App package name' },
      },
      required: ['packageName'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
      },
    },
    riskLevel: 'medium',
    requiresConfirmation: true,
    category: 'automation',
  },
  {
    id: 'clipboard_read',
    name: 'Read Clipboard',
    description: 'Read the current clipboard content',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
    outputSchema: {
      type: 'object',
      properties: {
        content: { type: 'string' },
      },
    },
    riskLevel: 'low',
    requiresConfirmation: false,
    category: 'utility',
  },
  {
    id: 'clipboard_write',
    name: 'Write Clipboard',
    description: 'Write text to clipboard',
    inputSchema: {
      type: 'object',
      properties: {
        content: { type: 'string', description: 'Text to copy' },
      },
      required: ['content'],
    },
    outputSchema: {
      type: 'object',
      properties: {
        success: { type: 'boolean' },
      },
    },
    riskLevel: 'medium',
    requiresConfirmation: true,
    category: 'utility',
  },
];
