# Private Jarvis: Privacy-First Mobile AI Assistant

## Technical Specification & Implementation Guide

**Document Version:** 1.0
**Date:** March 14, 2026
**Author:** Vamsi's AI Assistant Research

---

## Executive Summary

This document outlines a comprehensive technical specification for building a privacy-first mobile AI assistant ("Private Jarvis") that operates entirely on-device or through self-controlled infrastructure. The system uses on-device open-source LLMs for routine tasks while providing the capability to route complex queries to self-hosted LLM endpoints when needed.

### Key Principles

1. **Data Sovereignty**: All user data remains on device or under user control
2. **Privacy by Design**: No telemetry, no cloud dependencies for core functionality
3. **Transparency**: Open-source components, auditable code
4. **User Control**: Complete control over what data leaves the device

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [On-Device LLM Layer](#2-on-device-llm-layer)
3. [Remote LLM Gateway](#3-remote-llm-gateway)
4. [Android Integration Layer](#4-android-integration-layer)
5. [Data Source Connectors](#5-data-source-connectors)
6. [Memory & Context Management](#6-memory--context-management)
7. [Security Architecture](#7-security-architecture)
8. [Action System](#8-action-system)
9. [Technical Implementation Guide](#9-technical-implementation-guide)
10. [Technology Stack Summary](#10-technology-stack-summary)
11. [Open Source Projects Reference](#11-open-source-projects-reference)

---

## 1. System Architecture Overview

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        PRIVATE JARVIS ARCHITECTURE                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────────────────┐   │
│  │   ANDROID   │     │   ON-DEVICE │     │   SELF-HOSTED REMOTE   │   │
│  │   FRONTEND  │◄───►│     LLM     │◄───►│        LLM API        │   │
│  │    (App)    │     │  (llama.cpp)│     │   (Ollama/TGI/vLLM)   │   │
│  └──────┬──────┘     └──────┬──────┘     └───────────┬─────────────┘  │
│         │                   │                         │                │
│         │                   │                         │                │
│  ┌──────┴───────────────────┴─────────────────────────┴─────────────┐  │
│  │                    CORE ORCHESTRATION LAYER                       │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐    │  │
│  │  │ Task Router  │  │   Memory     │  │   Action Executor    │    │  │
│  │  │  (Routing)   │  │   Manager    │  │   (Accessibility)    │    │  │
│  │  └──────────────┘  └──────────────┘  └──────────────────────┘    │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│         │                                                            │
│  ┌──────┴───────────────────────────────────────────────────────────┐  │
│  │                    DATA LAYER (Encrypted SQLite)                  │  │
│  │   ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────────────┐   │  │
│  │   │ Calendar│  │  Email  │  │   SMS   │  │   User Memory   │   │  │
│  │   │  Cache  │  │  Cache  │  │  Cache  │  │   & Context     │   │  │
│  │   └─────────┘  └─────────┘  └─────────┘  └─────────────────┘   │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Core Components

| Component | Purpose | Technology |
|-----------|---------|------------|
| **Task Router** | Decides whether to use local or remote LLM | Custom ML Classifier + Rules |
| **On-Device LLM** | Processes simple tasks locally | llama.cpp + GGUF models |
| **Remote LLM Gateway** | Handles complex tasks via self-hosted API | Ollama/TGI/vLLM |
| **Memory Manager** | Stores user context and long-term memory | SQLite (encrypted) + Vector DB |
| **Action Executor** | Executes actions via Android Accessibility | Android AccessibilityService |
| **Data Connectors** | Interfaces with calendar, email, etc. | Android Content Providers |

---

## 2. On-Device LLM Layer

### 2.1 Why llama.cpp?

**llama.cpp** is the foundation of the on-device LLM layer due to:

- **Zero dependencies**: Plain C/C++ implementation
- **Massive model support**: 100+ model architectures supported
- **Hardware acceleration**: Metal (Apple), CUDA, Vulkan, OpenCL, BLAS
- **Quantization**: 1.5-bit to 8-bit quantization for mobile deployment
- **GGUF format**: Efficient model storage and loading
- **OpenAI-compatible API**: Easy integration

### 2.2 Recommended On-Device Models

For mobile deployment, prioritize models that balance capability with resource usage:

#### Primary Recommendations

| Model | Parameters | Quantization | RAM Required | Use Case |
|-------|------------|--------------|--------------|----------|
| **Qwen2.5-0.5B** | 0.5B | Q4_K_M | ~500MB | Fast responses, simple tasks |
| **Qwen2.5-1.5B** | 1.5B | Q4_K_M | ~1GB | General tasks |
| **Phi-3.5-Mini** | 3.8B | Q4_K_M | ~2.5GB | Better reasoning |
| **Gemma-3-1B-IT** | 1B | Q4_K_M | ~800MB | Instruction following |
| **LFM-1B** | 1B | Q4_K_M | ~700MB | Efficient, good quality |
| **SmolLM2-1.7B** | 1.7B | Q4_K_M | ~1.2GB | Great for size/quality |

#### Multimodal Options (for screen understanding)

| Model | Parameters | Notes |
|-------|------------|-------|
| **Moondream2** | 1.7B | Lightweight vision, fast |
| **Llama-3-Vision-Alpha** | 8B | Higher quality |
| **Qwen2.5-VL-3B** | 3B | Good balance |

### 2.3 llama.cpp Integration on Android

#### Option A: Native JNI Bindings

Build llama.cpp as a native library and use JNI:

```java
// Native interface
public class LlamaCore {
    static { System.loadLibrary("llamajni"); }

    public native long createContext(String modelPath, int nCtx, int nThreads);
    public native String generate(long ctx, String prompt, int maxTokens);
    public native void freeContext(long ctx);
}
```

#### Option B: llama-cpp-python with Chaquopy

Use Python bindings within Android via Chaquopy:

```python
# In Python layer
from llama_cpp import Llama

llm = Llama(
    model_path="/data/local/llm/model.gguf",
    n_ctx=2048,
    n_gpu_layers=-1,  # Use GPU
    n_threads=4
)

response = llm.create_chat_completion(
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "What's the weather?"}
    ]
)
```

#### Option C: Maid App Architecture (Reference)

The **Maid** project (GitHub: Mobile-Artificial-Intelligence/maid) demonstrates a working implementation:
- React Native frontend
- llama.cpp via JNI for native performance
- Remote provider support (Ollama, OpenAI, Anthropic)
- GGUF model downloads from HuggingFace

### 2.4 Model Selection Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                    TASK COMPLEXITY FLOW                      │
└─────────────────────────────────────────────────────────────┘

User Query
    │
    ▼
┌─────────────────┐
│  Simple Task?   │──No──► Route to Remote LLM
│ (FAQ, time,     │        (Ollama/TGI/vLLM)
│  basic actions) │
└────────┬────────┘
         │Yes
         ▼
┌─────────────────┐
│ On-Device LLM  │────► Execute with local model
│ (Qwen2.5-0.5B) │
└─────────────────┘
```

**Task Classification Criteria:**

| Task Type | Complexity | Model |
|-----------|------------|-------|
| Time queries, reminders | Low | Qwen2.5-0.5B |
| Basic scheduling | Low | Qwen2.5-0.5B |
| Email summaries | Medium | Phi-3.5 or Remote |
| Complex reasoning | High | Remote (self-hosted) |
| Creative tasks | Medium-High | Remote |
| App automation | Low-Medium | On-device |

---

## 3. Remote LLM Gateway

### 3.1 Self-Hosting Options

For complex tasks that require more powerful models, deploy your own LLM API:

#### Option A: Ollama (Recommended for Ease of Use)

```bash
# Install Ollama
curl -fsSL https://ollama.com/install.sh | sh

# Pull models
ollama pull qwen2.5:7b
ollama pull llama3.1:8b
ollama pull mistral:7b

# Run server
ollama serve

# API endpoint: http://localhost:11434/v1/chat/completions
```

**Pros:**
- Simple setup
- Large model library
- OpenAI-compatible API
- GPU acceleration

**Cons:**
- Single-user by default
- No built-in clustering

#### Option B: Text Generation Inference (TGI)

```bash
# Docker deployment
docker run --gpus all -p 8080:80 \
  -v $PWD/data:/data \
  ghcr.io/huggingface/text-generation-inference:latest \
  --model-id meta-llama/Meta-Llama-3.1-8B-Instruct
```

**Pros:**
- Production-ready
- Continuous batching
- Token streaming
- Inference optimization

**Cons:**
- More complex setup
- Requires more resources

#### Option C: vLLM (Best Performance)

```bash
# Docker with vLLM
docker run --gpus all -p 8000:8000 \
  -v $PWD/models:/models \
  vllm/vllm-openai:latest \
  --model meta-llama/Meta-Llama-3.1-8B-Instruct
```

**Pros:**
- Fastest inference (PagedAttention)
- Continuous batching
- OpenAI-compatible

### 3.2 Remote Server Specifications

For a personal use case, recommended server specs:

| Model | GPU | RAM | Storage | Concurrent Users |
|-------|-----|-----|---------|------------------|
| Qwen2.5-7B | RTX 3060 (12GB) | 16GB | 20GB | 1-2 |
| Llama3.1-8B | RTX 4080 (16GB) | 32GB | 40GB | 1-3 |
| Mistral-8x7B | RTX 4090 (24GB) | 64GB | 80GB | 2-5 |

### 3.3 Connection Security

When connecting mobile to remote server:

1. **WireGuard VPN** - Secure tunnel to home server
2. **TLS + API Keys** - For cloud-hosted endpoints
3. **Cloudflare Tunnel** - Expose local server securely

---

## 4. Android Integration Layer

### 4.1 Accessibility Service for Action Execution

To automate app actions, implement an Android AccessibilityService:

```xml
<!-- accessibility_service_config.xml -->
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeAllMask"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault|flagRetrieveInteractiveWindows"
    android:canRetrieveWindowContent="true"
    android:description="@string/accessibility_description"
    android:notificationTimeout="100"
    android:settingsActivity="com.privatejarvis.SettingsActivity" />
```

```java
public class JarvisAccessibilityService extends AccessibilityService {

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        // Capture screen content, button clicks, etc.
    }

    @Override
    public void onInterrupt() {
        // Handle interruption
    }

    // Action execution methods
    public void performClick(AccessibilityNodeInfo node) {
        node.performAction(AccessibilityNodeInfo.ACTION_CLICK);
    }

    public void performTextInput(AccessibilityNodeInfo node, String text) {
        Bundle arguments = new Bundle();
        arguments.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, text);
        node.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, arguments);
    }

    public void scrollDown(AccessibilityNodeInfo node) {
        node.performAction(AccessibilityNodeInfo.ACTION_SCROLL_FORWARD);
    }
}
```

### 4.2 App Control Capabilities

With accessibility service, the assistant can:

| Capability | Implementation | Example |
|------------|----------------|---------|
| **Read screen** | AccessibilityEvent | Get text from any app |
| **Click elements** | ACTION_CLICK | Tap buttons |
| **Text input** | ACTION_SET_TEXT | Type in fields |
| **Scroll** | ACTION_SCROLL_* | Navigate lists |
| **Navigate back** | GESTURE_BACK | Go back |
| **Open apps** | Intent | Launch apps |
| **Swipe** | GestureDescription | Swipe actions |

### 4.3 Permission Requirements

```java
// Required permissions in AndroidManifest.xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.READ_CALENDAR" />
<uses-permission android:name="android.permission.WRITE_CALENDAR" />
<uses-permission android:name="android.permission.READ_CONTACTS" />
<uses-permission android:name="android.permission.READ_SMS" />
<uses-permission android:name="android.permission.SEND_SMS" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
```

---

## 5. Data Source Connectors

### 5.1 Calendar Integration

```java
public class CalendarConnector {

    public List<CalendarEvent> getUpcomingEvents(int days) {
        Calendar cal = Calendar.getInstance();
        long startTime = cal.getTimeInMillis();
        cal.add(Calendar.DAY_OF_YEAR, days);
        long endTime = cal.getTimeInMillis();

        String selection = "dtstart >= ? AND dtstart <= ?";
        String[] selectionArgs = {String.valueOf(startTime), String.valueOf(endTime)};

        Cursor cursor = getContentResolver().query(
            CalendarContract.Events.CONTENT_URI,
            null, selection, selectionArgs, "dtstart ASC"
        );

        // Parse and return events
    }

    public void createEvent(String title, long startTime, long endTime, String description) {
        ContentValues values = new ContentValues();
        values.put(CalendarContract.Events.DTSTART, startTime);
        values.put(CalendarContract.Events.DTEND, endTime);
        values.put(CalendarContract.Events.TITLE, title);
        values.put(CalendarContract.Events.DESCRIPTION, description);
        values.put(CalendarContract.Events.CALENDAR_ID, 1);
        values.put(CalendarContract.Events.EVENT_TIMEZONE, TimeZone.getDefault().getID());

        getContentResolver().insert(CalendarContract.Events.CONTENT_URI, values);
    }
}
```

### 5.2 Email Integration

```java
public class EmailConnector {

    // Use Gmail API or IMAP for email access
    // Requires OAuth2 authentication

    public List<EmailMessage> getRecentEmails(int maxResults) {
        // Gmail API implementation
        // Or IMAP connection to email server
    }

    public void sendEmail(String to, String subject, String body) {
        // Send via Gmail API or SMTP
    }
}
```

### 5.3 Contacts Integration

```java
public class ContactsConnector {

    public List<Contact> searchContacts(String query) {
        String selection = "DISPLAY_NAME LIKE ?";
        String[] selectionArgs = {"%" + query + "%"};

        Cursor cursor = getContentResolver().query(
            ContactsContract.Contacts.CONTENT_URI,
            null, selection, selectionArgs, null
        );

        // Parse contacts
    }

    public String getContactPhone(String contactId) {
        // Get phone number for contact
    }
}
```

### 5.4 SMS Integration

```java
public class SmsConnector {

    public List<SmsMessage> getRecentMessages(int max) {
        Cursor cursor = getContentResolver().query(
            Telephony.Sms.CONTENT_URI,
            null, null, null, "date DESC LIMIT " + max
        );

        // Parse messages
    }

    public void sendSms(String address, String body) {
        ContentValues values = new ContentValues();
        values.put(Telephony.Sms.ADDRESS, address);
        values.put(Telephony.Sms.BODY, body);
        getContentResolver().insert(Telephony.Sms.CONTENT_URI, values);
    }
}
```

---

## 6. Memory & Context Management

### 6.1 Memory Architecture

The memory system has multiple layers:

```
┌─────────────────────────────────────────────────────────────┐
│                      MEMORY HIERARCHY                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────────────────────────────────────────┐     │
│  │            LONG-TERM MEMORY (Vector DB)              │     │
│  │   - Semantic memories (embeddings)                    │     │
│  │   - User preferences                                  │     │
│  │   - Past conversations                               │     │
│  │   - Knowledge base                                    │     │
│  └──────────────────────┬──────────────────────────────┘     │
│                         │                                      │
│  ┌──────────────────────▼──────────────────────────────┐     │
│  │              WORKING MEMORY (SQLite)                  │     │
│  │   - Current conversation context                      │     │
│  │   - Session variables                                 │     │
│  │   - Recent events                                     │     │
│  └──────────────────────┬──────────────────────────────┘     │
│                         │                                      │
│  ┌──────────────────────▼──────────────────────────────┐     │
│  │              PROMPT CONTEXT (LLM Context)              │     │
│  │   - System prompt                                     │     │
│  │   - Compressed relevant memories                      │     │
│  │   - Current task context                               │     │
│  └─────────────────────────────────────────────────────┘     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 6.2 SQLite Schema for User Memory

```sql
-- Core user profile
CREATE TABLE user_profile (
    id INTEGER PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL
);

-- Conversation history
CREATE TABLE conversations (
    id INTEGER PRIMARY KEY,
    role TEXT NOT NULL,  -- 'user', 'assistant', 'system'
    content TEXT NOT NULL,
    timestamp INTEGER NOT NULL,
    metadata TEXT  -- JSON for extra data
);

-- Memory entries (semantic)
CREATE TABLE memories (
    id INTEGER PRIMARY KEY,
    content TEXT NOT NULL,
    embedding BLOB,  -- Vector embedding
    memory_type TEXT NOT NULL,  -- 'preference', 'fact', 'event', 'relationship'
    importance INTEGER DEFAULT 5,  -- 1-10
    created_at INTEGER NOT NULL,
    last_accessed INTEGER NOT NULL
);

-- User preferences
CREATE TABLE preferences (
    id INTEGER PRIMARY KEY,
    category TEXT NOT NULL,
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL
);

-- Scheduled tasks
CREATE TABLE scheduled_tasks (
    id INTEGER PRIMARY KEY,
    description TEXT NOT NULL,
    scheduled_time INTEGER NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at INTEGER NOT NULL
);
```

### 6.3 Context Compression Strategy

Given LLM context limits, use retrieval-augmented generation:

```python
def build_context_window(user_query, max_tokens=4000):
    # 1. Get recent conversation history (last N messages)
    recent_history = get_recent_conversations(limit=10)

    # 2. Retrieve relevant memories using semantic search
    query_embedding = embed_text(user_query)
    relevant_memories = vector_search(
        query_embedding,
        top_k=5,
        threshold=0.7
    )

    # 3. Get user preferences
    preferences = get_user_preferences()

    # 4. Build system prompt with retrieved context
    system_prompt = f"""
    You are a helpful AI assistant that helps with tasks on this device.

    User Preferences:
    {format_preferences(preferences)}

    Relevant Memories:
    {format_memories(relevant_memories)}

    Instructions:
    - Use the user's preferences and memories to personalize responses
    - Prioritize user privacy - never share sensitive information
    - Ask for confirmation before taking important actions
    """

    return system_prompt, recent_history
```

### 6.4 Encryption at Rest

All sensitive data must be encrypted:

```java
public class SecureStorage {

    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int KEY_SIZE = 256;

    // Use Android Keystore for key management
    private KeyStore getOrCreateKeyStore() throws Exception {
        KeyStore keyStore = KeyStore.getInstance("AndroidKeyStore");
        keyStore.load(null);

        if (!keyStore.containsAlias("jarvis_master_key")) {
            KeyGenerator keyGen = KeyGenerator.getInstance(
                KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore"
            );
            keyGen.init(new KeyGenParameterSpec.Builder(
                "jarvis_master_key",
                KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT
            )
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(KEY_SIZE)
            .build());

            keyGen.generateKey();
        }

        return keyStore;
    }

    public String encrypt(String plaintext) throws Exception {
        // Encryption implementation
    }

    public String decrypt(String ciphertext) throws Exception {
        // Decryption implementation
    }
}
```

---

## 7. Security Architecture

### 7.1 Security Principles

1. **Zero Trust**: Never trust any network entity by default
2. **Data Minimization**: Only store what's necessary
3. **Defense in Depth**: Multiple layers of security
4. **Auditability**: Log all sensitive operations

### 7.2 Network Security

```java
public class SecureNetworkClient {

    // Certificate pinning for remote LLM API
    public OkHttpClient createPinnedClient(String hostname) {
        CertificatePinner certificatePinner = new CertificatePinner.Builder()
            .add(hostname, "sha256/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=")
            .build();

        return new OkHttpClient.Builder()
            .certificatePinner(certificatePinner)
            .build();
    }

    // For local server connection, use WireGuard VPN
    // Or Cloudflare Tunnel for secure expose
}
```

### 7.3 Data Classification

| Data Type | Storage | Encryption | Retention |
|-----------|---------|------------|-----------|
| LLM Models | Internal storage | None (public) | Permanent |
| Conversation History | SQLite | AES-256-GCM | User-defined |
| User Memories | SQLite + Vector DB | AES-256-GCM | Permanent |
| API Keys | Android Keystore | Hardware-backed | Per-session |
| Credentials | Android Keystore | Hardware-backed | As needed |
| Cache | Encrypted file | AES-256-GCM | Auto-cleanup |

### 7.4 Privacy Controls

```java
public class PrivacyManager {

    public enum DataCategory {
        LOCATION,
        CALENDAR,
        CONTACTS,
        SMS,
        EMAIL,
        CALL_LOG,
        SENSITIVE_APP_DATA
    }

    // User can enable/disable each data category
    public boolean isDataAccessEnabled(DataCategory category) {
        return prefs.getBoolean("enable_" + category.name(), false);
    }

    // Auto-delete sensitive data after N days
    public void cleanupOldData(int daysToKeep) {
        long cutoff = System.currentTimeMillis() - (daysToKeep * 24 * 60 * 60 * 1000);
        database.delete("conversations", "timestamp < ?", String.valueOf(cutoff));
    }
}
```

---

## 8. Action System

### 8.1 Action Classification

| Action Type | Risk Level | Require Confirmation |
|--------------|------------|---------------------|
| Read-only (query data) | Low | No |
| Write to own data (notes, reminders) | Medium | Optional |
| Send message/email | High | Yes |
| Make call | High | Yes |
| App installation | High | Yes |
| Financial transactions | Critical | Yes + biometric |
| Delete data | Critical | Yes + biometric |

### 8.2 Action Execution Flow

```
User Query: "Send a message to John"
         │
         ▼
┌─────────────────────┐
│   Intent Parser     │
│   (LLM extracts    │
│   action + params) │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Action Classifier  │
│  (Determines risk)  │
└──────────┬──────────┘
           │
    ┌──────┴──────┐
    │             │
 Low/Medium   High/Critical
    │             │
    │        ┌────▼────┐
    │        │ Confirm │
    │        │ Request │
    │        └────┬────┘
    │             │
    └──────┬──────┘
           │
           ▼
┌─────────────────────┐
│  Action Executor    │
│  (Accessibility/    │
│   Intents)          │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Result Formatter   │
│  (LLM generates     │
│   response)         │
└─────────────────────┘
```

### 8.3 Tool/Function Calling

Use function calling to extend LLM capabilities:

```python
# Define available tools in system prompt
TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "get_calendar_events",
            "description": "Get upcoming calendar events",
            "parameters": {
                "type": "object",
                "properties": {
                    "days": {"type": "integer", "description": "Number of days ahead"}
                }
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "send_sms",
            "description": "Send an SMS message",
            "parameters": {
                "type": "object",
                "properties": {
                    "to": {"type": "string", "description": "Phone number"},
                    "message": {"type": "string", "description": "Message content"}
                },
                "required": ["to", "message"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "create_reminder",
            "description": "Create a reminder",
            "parameters": {
                "type": "object",
                "properties": {
                    "title": {"type": "string"},
                    "time": {"type": "string", "description": "ISO timestamp"}
                },
                "required": ["title", "time"]
            }
        }
    }
]

# In prompt
SYSTEM_PROMPT = f"""You have access to the following tools:
{json.dumps(TOOLS, indent=2)}

When you need to perform an action, respond with a tool call.
Always confirm with user before high-risk actions.
"""
```

---

## 9. Technical Implementation Guide

### 9.1 Project Structure

```
PrivateJarvis/
├── app/
│   ├── src/main/
│   │   ├── java/com/privatejarvis/
│   │   │   ├── MainActivity.kt
│   │   │   ├── JarvisApplication.kt
│   │   │   │
│   │   │   ├── core/
│   │   │   │   ├── TaskRouter.kt
│   │   │   │   ├── LlmManager.kt
│   │   │   │   └── ActionExecutor.kt
│   │   │   │
│   │   │   ├── llm/
│   │   │   │   ├── LocalLlm.kt
│   │   │   │   ├── RemoteLlmClient.kt
│   │   │   │   └── LlamaCore.kt (JNI)
│   │   │   │
│   │   │   ├── memory/
│   │   │   │   ├── MemoryManager.kt
│   │   │   │   ├── VectorStore.kt
│   │   │   │   └── SecureStorage.kt
│   │   │   │
│   │   │   ├── connectors/
│   │   │   │   ├── CalendarConnector.kt
│   │   │   │   ├── EmailConnector.kt
│   │   │   │   ├── ContactsConnector.kt
│   │   │   │   └── SmsConnector.kt
│   │   │   │
│   │   │   ├── accessibility/
│   │   │   │   └── JarvisAccessibilityService.kt
│   │   │   │
│   │   │   └── ui/
│   │   │       ├── ChatActivity.kt
│   │   │       └── SettingsActivity.kt
│   │   │
│   │   ├── res/
│   │   └── AndroidManifest.xml
│   │
│   └── build.gradle
│
├── llama.cpp/           # Native library
│   ├── jni/
│   └── CMakeLists.txt
│
└── models/              # GGUF model files
    ├── qwen2.5-0.5b-q4_k_m.gguf
    └── phi-3.5-mini-q4_k_m.gguf
```

### 9.2 Core Classes Implementation

#### LlmManager (Orchestrates Local/Remote)

```kotlin
class LlmManager(
    private val localModelPath: String,
    private val remoteApiUrl: String,
    private val remoteApiKey: String
) {
    private var localLlama: LlamaCore? = null

    suspend fun generate(
        prompt: String,
        preferLocal: Boolean = true,
        maxTokens: Int = 512
    ): String {
        val shouldUseLocal = shouldUseLocalModel(prompt)

        return if (shouldUseLocal && preferLocal) {
            generateLocal(prompt, maxTokens)
        } else {
            generateRemote(prompt, maxTokens)
        }
    }

    private fun shouldUseLocalModel(prompt: String): Boolean {
        // Simple heuristics + ML classifier
        val simplePatterns = listOf(
            "what time", "remind me", "call", "text message",
            "schedule", "meeting", "weather", "play music"
        )
        return simplePatterns.any { prompt.lowercase().contains(it) }
    }

    private fun generateLocal(prompt: String, maxTokens: Int): String {
        return localLlama?.generate(prompt, maxTokens)
            ?: throw LlmNotInitializedException()
    }

    private suspend fun generateRemote(prompt: String, maxTokens: Int): String {
        // Call Ollama/TGI API
        val client = OkHttpClient()
        val request = Request.Builder()
            .url(remoteApiUrl)
            .addHeader("Authorization", "Bearer $remoteApiKey")
            .post(JsonBody.create(
                MediaType.parse("application/json"),
                JsonObject().apply {
                    addProperty("model", "qwen2.5:7b")
                    addProperty("prompt", prompt)
                    addProperty("max_tokens", maxTokens)
                }.toString()
            ))
            .build()

        return client.newCall(request).execute().use { response ->
            val body = response.body()?.string()
            JsonParser.parseString(body)
                .asJsonObject.get("choices")
                .asJsonArray.get(0)
                .asJsonObject.get("text")
                .asString
        }
    }
}
```

#### MemoryManager

```kotlin
class MemoryManager(private val db: JarvisDatabase) {

    suspend fun storeMemory(content: String, type: MemoryType, importance: Int = 5) {
        val embedding = embedText(content)
        db.memories().insert(Memory(
            content = content,
            embedding = embedding,
            memoryType = type,
            importance = importance,
            createdAt = System.currentTimeMillis(),
            lastAccessed = System.currentTimeMillis()
        ))
    }

    suspend fun retrieveRelevantMemories(query: String, limit: Int = 5): List<Memory> {
        val queryEmbedding = embedText(query)
        return db.memories().searchSimilar(queryEmbedding, limit)
    }

    suspend fun updateAccessTime(memoryId: Long) {
        db.memories().updateLastAccessed(
            memoryId, System.currentTimeMillis()
        )
    }

    private fun embedText(text: String): FloatArray {
        // Use on-device embedding model (e.g., all-MiniLM-L6-v2)
        // Or remote API if available
    }
}
```

### 9.3 Android Service for Background Processing

```kotlin
class JarvisForegroundService : Service() {

    override fun onCreate() {
        super.onCreate()
        startForeground(NOTIFICATION_ID, createNotification())
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_START -> startListening()
            ACTION_STOP -> stopSelf()
        }
        return START_STICKY
    }

    private fun startListening() {
        // Initialize LLM, wait for voice/text input
        // Process and respond
    }

    private fun createNotification(): Notification {
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Private Jarvis")
            .setContentText("Listening...")
            .setSmallIcon(R.drawable.ic_jarvis)
            .build()
    }

    companion object {
        const val ACTION_START = "com.privatejarvis.START"
        const val ACTION_STOP = "com.privatejarvis.STOP"
        private const val NOTIFICATION_ID = 1
        private const val CHANNEL_ID = "jarvis_service"
    }
}
```

---

## 10. Technology Stack Summary

### 10.1 Mobile App

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Framework | Kotlin + Jetpack Compose | Modern Android development |
| Architecture | MVVM + Clean Architecture | Maintainability |
| DI | Hilt | Standard DI |
| Async | Kotlin Coroutines + Flow | Reactive programming |
| Database | Room (SQLite) + SQLCipher | Encrypted local storage |
| Vector DB | Chroma / FAISS | Semantic search |
| Network | Retrofit + OkHttp | HTTP client |
| LLM | llama.cpp JNI | On-device inference |
| UI | Material Design 3 | Modern Android look |

### 10.2 Backend (Self-Hosted)

| Component | Technology | Rationale |
|-----------|------------|-----------|
| LLM Runtime | Ollama | Easy setup, good performance |
| Alternative | TGI / vLLM | Production-grade |
| API | OpenAI-compatible | Easy integration |
| GPU | NVIDIA RTX series | Best inference performance |
| Hosting | Home server / Hetzner / RunPod | Cost-effective |

### 10.3 Security

| Component | Technology |
|-----------|------------|
| Encryption | AES-256-GCM |
| Key Storage | Android Keystore |
| Network | WireGuard VPN / TLS |
| Authentication | Biometric + PIN |

---

## 11. Open Source Projects Reference

### 11.1 On-Device LLM

| Project | URL | Description |
|---------|-----|-------------|
| **llama.cpp** | https://github.com/ggml-org/llama.cpp | LLM inference in C/C++ - the core engine |
| **llama-cpp-python** | https://github.com/abetlen/llama-cpp-python | Python bindings for llama.cpp |
| **Ollama** | https://github.com/ollama/ollama | Easy local LLM deployment |
| **Maid** | https://github.com/Mobile-Artificial-Intelligence/maid | React Native app with llama.cpp - great reference implementation |
| **GPT4All** | https://github.com/nomic-ai/gpt4all | Another on-device LLM option |
| **LM Studio** | https://lmstudio.ai/ | Desktop LLM manager (reference for UI) |

### 11.2 Mobile LLM Frameworks

| Project | URL | Description |
|---------|-----|-------------|
| **MLC LLM** | https://github.com/mlc-ai/mlc-llm | Universal LLM deployment on any device |
| **WebGPU LLM** | https://github.com/ggerganov/llama.cpp/tree/master/docs | Browser-based LLM via WebGPU |

### 11.3 Remote LLM Deployment

| Project | URL | Description |
|---------|-----|-------------|
| **Text Generation Inference (TGI)** | https://github.com/huggingface/text-generation-inference | HuggingFace's production LLM server |
| **vLLM** | https://github.com/vllm-project/vllm | High-performance LLM serving |
| **LocalAI** | https://github.com/mudler/LocalAI | Self-hosted AI gateway |

### 11.4 Android Automation Reference

| Project | URL | Description |
|---------|-----|-------------|
| **AutoInput** | (play.google.com) | Android automation app - reference for accessibility |
| **Tasker** | (play.google.com) | Automation app - workflow reference |
| **MacroDroid** | (play.google.com) | Another automation reference |

### 11.5 Vector Databases (for memory)

| Project | URL | Description |
|---------|-----|-------------|
| **Chroma** | https://github.com/chroma-core/chroma | Embedded vector DB |
| **FAISS** | https://github.com/facebookresearch/faiss | Facebook's vector search |
| **Qdrant** | https://github.com/qdrant/qdrant | Vector similarity search |

---

## 12. Implementation Roadmap

### Phase 1: MVP (Weeks 1-4)
- [ ] Set up Android project with Kotlin + Jetpack Compose
- [ ] Integrate llama.cpp via JNI
- [ ] Basic chat UI with local LLM
- [ ] Implement calendar and SMS connectors

### Phase 2: Core Features (Weeks 5-8)
- [ ] Add remote LLM gateway (Ollama)
- [ ] Task router implementation
- [ ] Accessibility service for actions
- [ ] Memory system with SQLite

### Phase 3: Advanced Features (Weeks 9-12)
- [ ] Vector embeddings for semantic memory
- [ ] Advanced action system with confirmations
- [ ] Email and contacts integration
- [ ] Encryption implementation

### Phase 4: Polish (Weeks 13-16)
- [ ] Security audit
- [ ] Performance optimization
- [ ] UI/UX improvements
- [ ] Beta testing

---

## 13. Conclusion

This specification provides a comprehensive blueprint for building **Private Jarvis** - a privacy-first mobile AI assistant that gives you the power of AI while keeping your data completely under your control.

### Key Takeaways:

1. **llama.cpp** is the foundation for on-device LLM inference - it's mature, well-maintained, and supports hundreds of models

2. **Hybrid approach** (local + remote) balances privacy with capability - use local for simple tasks, route to self-hosted for complex ones

3. **Accessibility Service** is the key to app automation on Android - enables clicking, typing, and navigating any app

4. **Security by design** - encrypt everything, use hardware-backed key storage, minimize data retention

5. **Open-source all the way** - every component can be audited and self-hosted

### Next Steps:

1. Start with the **Maid** app as a reference implementation
2. Set up **Ollama** on a home server with an RTX 3060+
3. Build a prototype with basic chat + calendar access
4. Iterate from there based on your needs

---