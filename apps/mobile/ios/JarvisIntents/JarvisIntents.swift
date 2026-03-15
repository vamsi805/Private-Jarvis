import AppIntents

struct ActivateAssistantIntent: AppIntent {
    static var title: LocalizedStringResource = "Activate Jarvis"
    static var description = IntentDescription("Activate the Jarvis assistant")
    
    func perform() async throws -> some IntentResult {
        await MainActor.run {
            NotificationCenter.default.post(
                name: NSNotification.Name("OpenJarvisAssistant"),
                object: nil,
                userInfo: ["source": "app_intent"]
            )
        }
        
        return .result()
    }
}

struct QueryNotesIntent: AppIntent {
    static var title: LocalizedStringResource = "Query Notes"
    static var description = IntentDescription("Search through your notes")
    
    @Parameter(title: "Query")
    var query: String
    
    func perform() async throws -> some IntentResult & ReturnsValue<[String]> {
        let results = ["Sample note 1", "Sample note 2"]
        return .result(value: results)
    }
}

struct CreateReminderIntent: AppIntent {
    static var title: LocalizedStringResource = "Create Reminder"
    static var description = IntentDescription("Create a reminder")
    
    @Parameter(title: "Title")
    var title: String
    
    @Parameter(title: "Time", default: nil)
    var time: Date?
    
    func perform() async throws -> some IntentResult {
        return .result()
    }
}

struct JarvisShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: ActivateAssistantIntent(),
            phrases: [
                "Ask \(.applicationName) to help",
                "Open \(.applicationName)"
            ],
            shortTitle: "Activate Jarvis",
            systemImageName: "waveform"
        )
        
        AppShortcut(
            intent: QueryNotesIntent(),
            phrases: [
                "Search notes in \(.applicationName)",
                "Find notes with \(.applicationName)"
            ],
            shortTitle: "Query Notes",
            systemImageName: "note.text"
        )
    }
}
