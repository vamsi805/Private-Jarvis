# React Native Architecture: A Comprehensive Guide

This document is for web developers familiar with React who want to understand how React Native works under the hood. We'll explore the architecture, compare it to React web, and demystify how JavaScript code becomes native mobile apps.

---

## Table of Contents

1. [What is React Native?](#1-what-is-react-native)
2. [React Native vs React (Web)](#2-react-native-vs-react-web)
3. [React Native Architecture Deep Dive](#3-react-native-architecture-deep-dive)
4. [The Bridge Explained](#4-the-bridge-explained)
5. [New Architecture (Fabric/TurboModules)](#5-new-architecture-fabricturbomodules)
6. [React Component Types](#6-react-component-types)
7. [Core Components](#7-core-components)
8. [StyleSheet System](#8-stylesheet-system)
9. [State Management](#9-state-management)
10. [Component Lifecycle in RN](#10-component-lifecycle-in-rn)
11. [Native Modules](#11-native-modules)
12. [Native Components](#12-native-components)

---

## 1. What is React Native?

React Native is a framework for building native mobile applications using JavaScript and React. But what does "native" really mean here?

### Not a Web App in a WebView

A common misconception is that React Native runs your app in a WebView (like PhoneGap/Cordova). This is **incorrect**. React Native does not use a WebView to render your UI. Instead, it renders actual native UI components.

```javascript
// This does NOT run in a WebView
// This creates actual native UI components
import { Text, View } from 'react-native';

function HelloWorld() {
  return (
    <View>
      <Text>Hello, Native World!</Text>
    </View>
  );
}
```

On iOS, this `<Text>` becomes a `UILabel`. On Android, it becomes a `TextView`. These are real native platform components, not web elements.

### Not a Hybrid App

Hybrid apps typically embed a web view and wrap it in a native container. React Native is fundamentally different:

| Aspect | Hybrid Apps (Cordova) | React Native |
|--------|----------------------|--------------|
| UI Rendering | WebView (HTML/CSS) | Native Views |
| Performance | Slower, depends on WebView | Fast, native performance |
| Native Access | Through plugins | Direct native modules |
| User Experience | Feels like web app | Feels like native app |

### JavaScript + Native Components = React Native

React Native bridges the gap between your JavaScript code and actual native UI components. You write React components using React Native's component library, and the framework handles rendering them as native views.

```
Your JavaScript Code          React Native           Native Platform
┌─────────────────┐          ┌──────────┐          ┌──────────────┐
│                 │          │          │          │              │
│  <View>         │ ──────►  │  Bridge  │  ──────►  │  UIView (iOS)│
│    <Text>       │          │          │          │  TextView    │
│  </View>        │          │          │          │  (Android)   │
│                 │          │          │          │              │
└─────────────────┘          └──────────┘          └──────────────┘
```

### "Learn Once, Write Anywhere" vs "Write Once, Run Anywhere"

React Native follows the **"Learn Once, Write Anywhere"** philosophy:

- **Write Once, Run Anywhere** (React Native's approach): You learn React once and can write for both iOS and Android, but you still write platform-specific code when needed (using `Platform.select()` or `Platform.OS`).

- **Write Once, Run Anywhere** (Traditional cross-platform): One codebase runs everywhere, often resulting in lowest-common-denominator UIs that don't feel native.

With React Native, you can:
- Share most of your business logic and state management
- Use platform-specific components when needed for optimal UX
- Access full native capabilities when required

---

## 2. React Native vs React (Web)

If you know React for web, you'll find many familiar concepts in React Native. However, there are key differences:

| Aspect | React (Web) | React Native |
|--------|-------------|--------------|
| **Render Target** | Virtual DOM → HTML DOM | React → Native Views |
| **Styling** | CSS files or inline styles | StyleSheet API (JS objects) |
| **Layout System** | CSS Box Model + Flexbox | Flexbox |
| **Input Events** | onClick, onChange | onPress, onChangeText |
| **Scrolling** | Native scroll or overflow | ScrollView, FlatList |
| **Lists** | map() over data | FlatList (optimized) |
| **Navigation** | React Router | React Navigation |
| **State** | useState, useReducer, Context | Identical API |
| **Effects** | useEffect | Identical API |

### Code Comparison

**React Web:**
```jsx
import React, { useState } from 'react';
import './styles.css';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="container">
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}
```

**React Native:**
```jsx
import React, { useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <View style={styles.container}>
      <Text>Count: {count}</Text>
      <Button 
        title="Increment" 
        onPress={() => setCount(count + 1)} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
```

Key differences to notice:
1. No HTML elements (`<div>`, `<p>`, `<button>`) — use React Native components
2. Styles are defined as JavaScript objects using `StyleSheet.create()`
3. `onPress` instead of `onClick`
4. `style` prop instead of `className`

---

## 3. React Native Architecture Deep Dive

Understanding how React Native works requires understanding its layered architecture.

### Complete Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      YOUR CODE (JavaScript)                  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                   React Components                      │  │
│  │  <View>, <Text>, <Button>, <TextInput>              │  │
│  └──────────────────────────────────────────────────────┘  │
│                            │                                │
│                            ▼                                │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              React Core (reconciler)                 │  │
│  │  Virtual DOM diffing, state management               │  │
│  └──────────────────────────────────────────────────────┘  │
│                            │                                │
│                            ▼                                │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  React Native Bridge                  │  │
│  │  Async JSON serialization                            │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼ (JSON messages)
┌─────────────────────────────────────────────────────────────┐
│                    NATIVE LAYER                             │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │               Native Modules (Kotlin/Swift)           │  │
│  │  ViewManager, NativeModules                           │  │
│  └──────────────────────────────────────────────────────┘  │
│                            │                                │
│                            ▼                                │
│  ┌──────────────────────────────────────────────────────┐  │
│  │               Platform Views (Android/iOS)            │  │
│  │  android.view.View    UIView (iOS)                   │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Layer-by-Layer Breakdown

#### Layer 1: Your Code (JavaScript)

This is the React code you write:

```jsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

function Greeting({ name }) {
  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Hello, {name}!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
```

#### Layer 2: React Components

React Native provides a set of core components that map to native views:

| React Native Component | iOS Native View | Android Native View |
|-----------------------|-----------------|---------------------|
| `<View>` | UIView | android.view.View |
| `<Text>` | UILabel | TextView |
| `<Image>` | UIImageView | ImageView |
| `<TextInput>` | UITextField | EditText |
| `<ScrollView>` | UIScrollView | ScrollView |
| `<ListView>`/`<FlatList>` | UITableView | RecyclerView |

#### Layer 3: React Core (Reconciler)

The reconciler is the heart of React. It handles:

- **Virtual DOM**: Creates an in-memory representation of the UI
- **Diffing**: Determines what changed between renders
- **State Management**: Handles useState, useReducer, Context
- **Fiber Architecture**: Breaks rendering into discrete units of work

When state changes, the reconciler:
1. Creates a new virtual DOM tree
2. Compares it with the previous tree (diffing)
3. Calculates the minimum operations needed
4. Sends those operations across the bridge

#### Layer 4: React Native Bridge

The bridge is the communication channel between JavaScript and native code:

- **Async JSON Serialization**: All communication is serialized as JSON
- **Batch Updates**: Multiple updates are batched together
- **Event Emitters**: Native events flow back to JavaScript via the bridge

```javascript
// What happens when you call setState:
dispatchSetState(fiber, queue) {
  scheduleCallback(flushSyncCallback, flushSyncQueue);
  enqueueUpdate(fiber, queue);
  
  // This eventually calls native through the bridge
  if (fiber.lanes === SyncLane) {
    warnOnHydration();
  }
}
```

#### Layer 5: Native Layer

The native layer consists of:

**ViewManagers**: Handle rendering specific component types
- iOS: Implement `RCTViewManager` for each component
- Android: Extend `BaseViewManager` for each component

**Native Modules**: Provide native functionality to JavaScript
- Camera access
- Location services
- Device sensors
- Native APIs (Contacts, Calendar, etc.)

---

## 4. The Bridge Explained

The bridge is arguably the most important concept in React Native's architecture. It's the mechanism that allows JavaScript to communicate with native code.

### How JS Talks to Native

Communication flows in both directions:

#### JavaScript → Native (Calling Native Methods)

When you call a native module from JavaScript:

```javascript
import { NativeModules } from 'react-native';

const { CameraModule } = NativeModules;

// Calling native method
CameraModule.takePhoto().then(photo => {
  console.log('Photo taken:', photo.uri);
});
```

This gets serialized and sent across the bridge as a JSON message:

```json
{
  "type": "remoteCall",
  "module": "CameraModule",
  "method": "takePhoto",
  "args": [],
  "callbackId": "cb_123"
}
```

#### Native → JavaScript (Events)

Native can also push events to JavaScript:

```javascript
import { NativeEventEmitter } from 'react-native';

const eventEmitter = new NativeEventEmitter(CameraModule);
eventEmitter.addListener('onPhotoTaken', (event) => {
  console.log('Photo event:', event);
});
```

### Async Nature of Bridge

The bridge is **asynchronous by design**. This means:

1. JavaScript doesn't block waiting for native operations
2. Native operations don't block JavaScript thread
3. All calls return immediately; results come via callbacks or promises

```javascript
// This does NOT block - it returns a Promise
const location = await Geolocation.getCurrentPosition();

// The actual location comes later
console.log(location); // After await completes
```

### Batch Updates

React Native batches multiple state updates to minimize bridge traffic:

```javascript
function MyComponent() {
  const [count, setCount] = useState(0);
  const [name, setName] = useState('');

  function handlePress() {
    // These updates are batched together
    // Only ONE bridge round-trip for both
    setCount(1);
    setName('John');
    setCount(2);  // Only final value matters
  }

  return (
    <Pressable onPress={handlePress}>
      <Text>{count} - {name}</Text>
    </Pressable>
  );
}
```

### Why Bridge Can Be Bottleneck

The original bridge architecture has limitations:

| Issue | Impact | Solution (New Architecture) |
|-------|--------|------------------------------|
| Async JSON serialization | Latency in UI updates | JSI enables synchronous calls |
| Serialization overhead | CPU intensive for large data | Direct memory access via JSI |
| Bridge round-trips | Batch limitations | Fabric renderer optimizes batching |
| Event throttling | Delayed event handling | Better event coalescing in Fabric |

---

## 5. New Architecture (Fabric/TurboModules)

React Native 0.76+ introduced the New Architecture, a complete rewrite of the core of React Native.

### What Changed in RN 0.76+

The New Architecture consists of three major pillars:

1. **Fabric Renderer**: New rendering system for consistent, faster UI
2. **TurboModules**: Improved native module system
3. **JSI (JavaScript Interface)**: Direct synchronous communication

### JSI (JavaScript Interface)

JSI replaces the old bridge with a direct JavaScript interface to native code:

```
OLD ARCHITECTURE (Bridge)
┌─────────────┐         JSON          ┌─────────────┐
│   JavaScript│ ◄──────────────────► │   Native    │
│   (Hermes)  │   Async + Serialized │   (Obj-C/K) │
└─────────────┘                      └─────────────┘

NEW ARCHITECTURE (JSI)
┌─────────────┐                       ┌─────────────┐
│   JavaScript│ ◄──── Direct Call ────► │   Native    │
│   (Hermes)  │    Sync + Typed C++    │   (Obj-C/K) │
└─────────────┘                        └─────────────┘
```

With JSI, JavaScript can directly call native functions:

```javascript
// Old Bridge (async, Promise-based)
const result = await NativeModule.doSomething();

// New JSI (can be synchronous!)
const result = NativeModule.doSomething(); // Direct call
```

### TurboModules

TurboModules are the new native module system:

- **Lazy Loading**: Modules load on-demand, not all at startup
- **Type Safety**: Interface definitions with Flow or TypeScript
- **Synchronous Support**: Can return values directly (via JSI)
- **Error Handling**: Better error propagation

```typescript
// TurboModule definition (flow)
import type { TurboModule } from 'react-native/Libraries/TurboModule';

export interface Spec extends TurboModule {
  +getFullName: () => string;
  +getConstants: () => { maxZoom: number };
  +takePhoto: (options?: { quality?: number }) => Promise<Photo>;
}
```

### Fabric Renderer

Fabric is the new rendering engine:

- **Thread Safety**: UI updates can happen from any thread
- **Synchronous UI**: Native UI can be updated synchronously
- **Better Animations**: More predictable animation system
- **Consistent Cross-Platform**: More consistent behavior between iOS/Android

```
New Architecture Rendering Flow:
┌────────────┐     ┌────────────┐     ┌────────────┐
│  JavaScript│ ──► │   Fabric   │ ──► │  Native UI │
│  (Render)  │     │  (C++)     │     │  (Commit)  │
└────────────┘     └────────────┘     └────────────┘
       │                  │                  │
       ▼                  ▼                  ▼
   (async)          (coordinated)       (thread-safe)
```

### Enabling New Architecture

As of RN 0.76+, New Architecture is enabled by default. To check:

```javascript
import { Global } from 'react-native';

console.log('New Architecture:', Global.IsFastLookupEnabled);
```

---

## 6. React Component Types

React Native supports both functional and class components.

### Functional Components (Recommended)

Functional components are the modern, recommended approach:

```jsx
import React, { useState, useEffect } from 'react';
import { View, Text } from 'react-native';

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser(userId).then(setUser).finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return <Text>Loading...</Text>;
  }

  return (
    <View>
      <Text>{user.name}</Text>
      <Text>{user.email}</Text>
    </View>
  );
}
```

### Class Components (Legacy)

Class components still work but are considered legacy:

```jsx
import React, { Component } from 'react';
import { View, Text } from 'react-native';

class UserProfile extends Component {
  state = {
    user: null,
    loading: true,
  };

  componentDidMount() {
    this.fetchUser();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.userId !== this.props.userId) {
      this.fetchUser();
    }
  }

  async fetchUser() {
    const user = await fetchUser(this.props.userId);
    this.setState({ user, loading: false });
  }

  render() {
    const { user, loading } = this.state;

    if (loading) {
      return <Text>Loading...</Text>;
    }

    return (
      <View>
        <Text>{user.name}</Text>
        <Text>{user.email}</Text>
      </View>
    );
  }
}
```

### When to Use Each

| Aspect | Functional | Class |
|--------|------------|-------|
| Boilerplate | Less | More |
| State | useState hook | this.state |
| Effects | useEffect | componentDidMount/Update |
| this keyword | Not needed | Required |
| React.memo() | Native | PureComponent |
| Future | Recommended | Legacy |

**Always prefer functional components for new code.**

---

## 7. Core Components

React Native provides a set of essential components that map to native views.

### View

The fundamental container component, similar to HTML's `<div>`:

```jsx
import { View, StyleSheet } from 'react-native';

function Card() {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text>Card Title</Text>
      </View>
      <View style={styles.content}>
        <Text>Card content goes here</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, // Android shadow
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  content: {
    padding: 16,
  },
});
```

### Text

For displaying text, similar to HTML's `<span>`:

```jsx
import { Text, StyleSheet } from 'react-native';

function TextExamples() {
  return (
    <View>
      {/* Nested Text for inline styling */}
      <Text style={styles.title}>
        Welcome to <Text style={styles.bold}>React Native</Text>
      </Text>
      
      {/* Text with numberOfLines for truncation */}
      <Text numberOfLines={2}>
        This text will be truncated after two lines...
      </Text>
      
      {/* Text as a link */}
      <Text 
        style={styles.link}
        onPress={() => Linking.openURL('https://reactnative.dev')}
      >
        Learn more
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    color: '#333',
  },
  bold: {
    fontWeight: 'bold',
  },
  link: {
    color: '#007aff',
    textDecorationLine: 'underline',
  },
});
```

### TextInput

For user text input, similar to HTML's `<input>`:

```jsx
import { TextInput, View, Text, StyleSheet } from 'react-native';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={styles.form}>
      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      
      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Enter password"
        secureTextEntry
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
  },
});
```

### ScrollView

A container that provides scrolling, like a `<div>` with `overflow: auto`:

```jsx
import { ScrollView, Text, StyleSheet } from 'react-native';

function LongContent() {
  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={true}
    >
      {[...Array(50)].map((_, i) => (
        <Text key={i} style={styles.item}>Item {i + 1}</Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  item: {
    fontSize: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
});
```

**Note**: `ScrollView` renders all children immediately. For long lists, use `FlatList` instead.

### FlatList

An optimized, performant list component (like `RecyclerView` on Android or `UITableView` on iOS):

```jsx
import { FlatList, Text, View, StyleSheet } from 'react-native';

function ProductList({ products }) {
  const renderItem = ({ item }) => (
    <View style={styles.productItem}>
      <Text style={styles.productName}>{item.name}</Text>
      <Text style={styles.productPrice}>${item.price}</Text>
    </View>
  );

  return (
    <FlatList
      data={products}
      renderItem={renderItem}
      keyExtractor={item => item.id}
      ListHeaderComponent={<Text style={styles.header}>Products</Text>}
      ListEmptyComponent={<Text>No products found</Text>}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      onEndReached={loadMoreProducts}
      onEndReachedThreshold={0.5}
    />
  );
}

const styles = StyleSheet.create({
  productItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
  },
  productName: {
    fontSize: 16,
    fontWeight: '500',
  },
  productPrice: {
    fontSize: 16,
    color: '#007aff',
  },
  separator: {
    height: 1,
    backgroundColor: '#eee',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 16,
  },
});
```

**Why FlatList over ScrollView?**

| Aspect | ScrollView | FlatList |
|--------|------------|----------|
| Rendering | All items at once | Only visible items |
| Memory | High for large lists | Low (recycles views) |
| Use Case | Small, finite lists | Large, infinite lists |
| Performance | Slow for many items | Fast scrolling |

---

## 8. StyleSheet System

React Native's styling system resembles CSS but is implemented as JavaScript objects.

### Creating Styles

Use `StyleSheet.create()` to define styles:

```jsx
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    height: 60,
    backgroundColor: '#007aff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
});
```

### Flexbox Layout

React Native uses Flexbox for layout, similar to CSS but with some differences:

```jsx
import { View, Text, StyleSheet } from 'react-native';

function FlexboxExamples() {
  return (
    <View style={styles.container}>
      {/* Row layout */}
      <View style={styles.row}>
        <View style={[styles.box, { backgroundColor: '#ff6b6b' }]}>
          <Text>1</Text>
        </View>
        <View style={[styles.box, { backgroundColor: '#4ecdc4' }]}>
          <Text>2</Text>
        </View>
        <View style={[styles.box, { backgroundColor: '#45b7d1' }]}>
          <Text>3</Text>
        </View>
      </View>

      {/* Space between */}
      <View style={styles.rowSpaceBetween}>
        <View style={styles.smallBox} />
        <View style={styles.smallBox} />
      </View>

      {/* Centered content */}
      <View style={styles.centered}>
        <Text>Centered Text</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  row: {
    flexDirection: 'row', // main-axis: horizontal
    gap: 8, // Space between items
  },
  box: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  rowSpaceBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  smallBox: {
    width: 40,
    height: 40,
    backgroundColor: '#95a5a6',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
```

### Common Style Properties

```javascript
const commonStyles = StyleSheet.create({
  // Layout
  container: {
    flex: 1,
    flexDirection: 'column', // row, column, row-reverse, column-reverse
    justifyContent: 'flex-start', // flex-start, center, flex-end, space-between, space-around, space-evenly
    alignItems: 'stretch', // flex-start, center, flex-end, stretch, baseline
    flexWrap: 'nowrap', // wrap, nowrap
    flexGrow: 1,
    flexShrink: 0,
    flexBasis: 'auto',
  },
  
  // Spacing
  spacing: {
    margin: 10,
    marginHorizontal: 10,
    marginVertical: 10,
    marginTop: 10,
    marginBottom: 10,
    marginLeft: 10,
    marginRight: 10,
    padding: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  
  // Sizing
  size: {
    width: 100,
    height: 100,
    minWidth: 50,
    minHeight: 50,
    maxWidth: 200,
    maxHeight: 200,
  },
  
  // Border
  border: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    borderTopWidth: 0,
    borderBottomWidth: 2,
  },
  
  // Background
  background: {
    backgroundColor: '#f5f5f5',
    opacity: 0.9,
  },
  
  // Text
  text: {
    fontSize: 16,
    fontWeight: '400', // normal, bold, '100' to '900'
    color: '#333',
    textAlign: 'center', // auto, left, right, center, justify
    lineHeight: 24,
    letterSpacing: 1,
  },
  
  // Shadow (iOS)
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  
  // Elevation (Android)
  elevation: 5,
});
```

### Platform-Specific Styles

Apply styles based on platform:

```jsx
import { StyleSheet, Platform } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // Different shadows for iOS and Android
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 44 : 24, // Account for safe area
  },
});

// Or using Platform.OS directly
const headerStyle = Platform.OS === 'ios' ? styles.iosHeader : styles.androidHeader;
```

---

## 9. State Management

State management in React Native is identical to React web. The same hooks and patterns apply.

### useState Hook

```jsx
import React, { useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <View style={styles.container}>
      <Text style={styles.count}>{count}</Text>
      <Button 
        title="Increment" 
        onPress={() => setCount(count + 1)} 
      />
      <Button 
        title="Decrement" 
        onPress={() => setCount(count - 1)} 
      />
      <Button 
        title="Reset" 
        onPress={() => setCount(0)} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  count: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 20,
  },
});
```

### useReducer Hook

For complex state logic:

```jsx
import React, { useReducer } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

const initialState = { count: 0, step: 1 };

function reducer(state, action) {
  switch (action.type) {
    case 'INCREMENT':
      return { ...state, count: state.count + state.step };
    case 'DECREMENT':
      return { ...state, count: state.count - state.step };
    case 'SET_STEP':
      return { ...state, step: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

function CounterWithReducer() {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <View style={styles.container}>
      <Text style={styles.count}>{state.count}</Text>
      <Text style={styles.step}>Step: {state.step}</Text>
      
      <View style={styles.row}>
        <Button 
          title="-1" 
          onPress={() => dispatch({ type: 'DECREMENT' })} 
        />
        <Button 
          title="+1" 
          onPress={() => dispatch({ type: 'INCREMENT' })} 
        />
      </View>
      
      <View style={styles.row}>
        <Button 
          title="Step: 1" 
          onPress={() => dispatch({ type: 'SET_STEP', payload: 1 })} 
        />
        <Button 
          title="Step: 5" 
          onPress={() => dispatch({ type: 'SET_STEP', payload: 5 })} 
        />
      </View>
      
      <Button title="Reset" onPress={() => dispatch({ type: 'RESET' })} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  count: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  step: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
    marginVertical: 8,
  },
});
```

### Context API

For sharing state across components without prop drilling:

```jsx
import React, { createContext, useContext, useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

const ThemeContext = createContext();

function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);
  
  const toggleTheme = () => setIsDark(prev => !prev);
  
  const theme = {
    isDark,
    colors: isDark ? {
      background: '#1a1a1a',
      text: '#fff',
      primary: '#0a84ff',
    } : {
      background: '#fff',
      text: '#000',
      primary: '#007aff',
    },
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
}

function ThemedText({ children }) {
  const { colors } = useContext(ThemeContext);
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.text, { color: colors.text }]}>
        {children}
      </Text>
    </View>
  );
}

function ThemeToggle() {
  const { toggleTheme, colors } = useContext(ThemeContext);
  
  return (
    <Button
      title="Toggle Theme"
      onPress={toggleTheme}
      color={colors.primary}
    />
  );
}

function App() {
  return (
    <ThemeProvider>
      <ThemedText>This text changes color!</ThemedText>
      <ThemeToggle />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
```

### How State Triggers Re-renders

Understanding the render cycle:

```
┌─────────────────────────────────────────────────────────┐
│                    State Change                          │
│                  setCount(count + 1)                     │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                  Re-render Component                     │
│              Component function called again             │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   Virtual DOM Update                     │
│              New React Element tree created              │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                      Diffing                             │
│           Compare new tree with previous                 │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   Reconcile with Native                 │
│              Calculate minimal native changes           │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   Native Update                          │
│              Bridge sends instructions to native        │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   UI Updated                             │
│                 Native views reflect state              │
└─────────────────────────────────────────────────────────┘
```

---

## 10. Component Lifecycle in RN

React Native components go through a lifecycle similar to React web, but with React Native's event model.

### Mounting Phase

When a component is first created:

```jsx
import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // componentDidMount equivalent
  useEffect(() => {
    console.log('Component mounted');
    
    // This runs after render is committed to screen
    loadUserData();
    
    return () => {
      console.log('Component will unmount');
    };
  }, []); // Empty deps = only run once on mount

  // componentDidUpdate equivalent
  useEffect(() => {
    if (userId) {
      loadUserData();
    }
  }, [userId]); // Runs when userId changes

  async function loadUserData() {
    try {
      setLoading(true);
      const data = await fetch(`/api/users/${userId}`);
      setUser(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <ActivityIndicator size="large" />;
  }

  if (error) {
    return <Text>Error: {error}</Text>;
  }

  return (
    <View>
      <Text>{user.name}</Text>
    </View>
  );
}
```

### Common useEffect Patterns

```jsx
import React, { useState, useEffect, useRef } from 'react';
import { View, Text } from 'react-native';

// 1. Run on every render (rarely used)
useEffect(() => {
  console.log('Every render');
});

// 2. Run only on mount (data fetching, subscriptions)
useEffect(() => {
  const subscription = eventEmitter.subscribe(handleEvent);
  
  // Cleanup function (like componentWillUnmount)
  return () => {
    subscription.remove();
  };
}, []); // Empty dependency array

// 3. Run when specific values change
useEffect(() => {
  updateDocumentTitle(count);
}, [count]); // Runs when count changes

// 4. Multiple effects for separation of concerns
function MyComponent({ userId }) {
  // Effect for data loading
  useEffect(() => {
    loadData();
    return () => cleanupData();
  }, [userId]);

  // Effect for subscriptions
  useEffect(() => {
    const listener = subscribeToUpdates();
    return () => listener.unsubscribe();
  }, []);

  // Effect for analytics
  useEffect(() => {
    analytics.track('component_viewed', { userId });
  }, [userId]);
}
```

### Lifecycle Comparison Table

| Class Component | useEffect Equivalent |
|----------------|---------------------|
| componentDidMount | useEffect(() => {...}, []) |
| componentDidUpdate | useEffect(() => {...}, [deps]) |
| componentWillUnmount | useEffect(() => { return () => {...} }, []) |
| shouldComponentUpdate | React.memo() or useMemo() |
| getDerivedStateFromProps | useEffect with prop comparison |

---

## 11. Native Modules

Native modules let you access platform-specific features that aren't available in JavaScript.

### What Are Native Modules?

Native modules are Objective-C (iOS) or Java/Kotlin (Android) modules that can be called from JavaScript:

```javascript
// JavaScript calling a native module
import { NativeModules } from 'react-native';

const { CalendarModule } = NativeModules;

// Get events from native calendar
const events = await CalendarModule.getEvents();

// Add event to native calendar
await CalendarModule.addEvent({
  title: 'Meeting',
  startDate: '2024-01-15T10:00:00',
  endDate: '2024-01-15T11:00:00',
});
```

### When You Need Native Modules

- **Device APIs**: Camera, contacts, sensors not exposed by React Native
- **Performance-critical code**: Image processing, video encoding
- **Third-party SDKs**: Analytics, payment, social login
- **Platform-specific UI**: Custom native UI components

### Creating Native Modules (iOS - Swift)

```swift
// CalendarModule.swift
import Foundation
import React

@objc(CalendarModule)
class CalendarModule: NSObject {
  
  @objc
  static func requiresMainQueueSetup() -> Bool {
    return false
  }
  
  @objc
  func getEvents(_ resolve: @escaping RCTPromiseResolveBlock,
                 reject: @escaping RCTPromiseRejectBlock) {
    // Access EventKit here
    let eventStore = EKEventStore()
    
    let calendars = eventStore.calendars(for: .event)
    let now = Date()
    let endOfDay = Calendar.current.date(byAdding: .day, value: 1, to: now)!
    
    let predicate = eventStore.predicateForEvents(withStart: now, 
                                                   end: endOfDay, 
                                                   calendars: calendars)
    let events = eventStore.events(matching: predicate)
    
    let eventDicts = events.map { event -> [String: Any] in
      return [
        "id": event.eventIdentifier ?? "",
        "title": event.title ?? "",
        "startDate": event.startDate.timeIntervalSince1970 * 1000,
        "endDate": event.endDate.timeIntervalSince1970 * 1000,
      ]
    }
    
    resolve(eventDicts)
  }
  
  @objc
  func addEvent(_ options: NSDictionary,
                resolve: @escaping RCTPromiseResolveBlock,
                reject: @escaping RCTPromiseRejectBlock) {
    guard let title = options["title"] as? String,
          let startDate = options["startDate"] as? String else {
      reject("INVALID_ARGS", "Missing required arguments", nil)
      return
    }
    
    // Add event to EventKit
    // ...
    
    resolve(["success": true, "eventId": "new-event-id"])
  }
}
```

```objc
// CalendarModule.m (Objective-C bridge)
#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(CalendarModule, NSObject)

RCT_EXTERN_METHOD(getEvents:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(addEvent:(NSDictionary *)options
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

@end
```

### Creating Native Modules (Android - Kotlin)

```kotlin
// CalendarModule.kt
package com.mymodule

import com.facebook.react.bridge.*
import android.content.ContentResolver
import android.provider.CalendarContract

class CalendarModule(reactContext: ReactApplicationContext) : 
    ReactContextBaseJavaModule(reactContext) {
    
    override fun getName() = "CalendarModule"
    
    @ReactMethod
    fun getEvents(promise: Promise) {
        try {
            val events = mutableListOf<WritableMap>()
            
            // Query calendar events
            val projection = arrayOf(
                CalendarContract.Events.TITLE,
                CalendarContract.Events.DTSTART,
                CalendarContract.Events.DTEND
            )
            
            val cursor = contentResolver.query(
                CalendarContract.Events.CONTENT_URI,
                projection,
                null,
                null,
                null
            )
            
            cursor?.use {
                while (it.moveToNext()) {
                    val event = Arguments.createMap().apply {
                        putString("title", it.getString(0))
                        putDouble("startDate", it.getLong(1).toDouble())
                        putDouble("endDate", it.getLong(2).toDouble())
                    }
                    events.add(event)
                }
            }
            
            promise.resolve(events.toWritableArray())
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }
}
```

---

## 12. Native Components

Native components allow you to create custom UI components that render directly to native views.

### What Are Native Components?

Unlike native modules (which provide functionality), native components provide custom UI rendering:

```
┌─────────────────────────────────────────────────────────┐
│                    JavaScript                           │
│         <CustomCameraView deviceId={123} />             │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    ViewManager                           │
│    Exposes view properties to JS, handles rendering     │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   Native View                            │
│              (AVCaptureVideoPreviewLayer)               │
└─────────────────────────────────────────────────────────┘
```

### Creating Native Components (iOS - Swift)

```swift
// CustomCameraView.swift
import UIKit
import AVFoundation

class CustomCameraView: UIView {
    private var previewLayer: AVCaptureVideoPreviewLayer?
    var deviceId: String? {
        didSet {
            updateCamera()
        }
    }
    
    override init(frame: CGRect) {
        super.init(frame: frame)
        setupCamera()
    }
    
    required init?(coder: NSCoder) {
        super.init(coder: coder)
        setupCamera()
    }
    
    private func setupCamera() {
        backgroundColor = .black
        previewLayer = AVCaptureVideoPreviewLayer()
        previewLayer?.videoGravity = .resizeAspectFill
        layer.addSublayer(previewLayer!)
    }
    
    override func layoutSubviews() {
        super.layoutSubviews()
        previewLayer?.frame = bounds
    }
    
    private func updateCamera() {
        // Configure camera based on deviceId
    }
}
```

```objc
// CustomCameraViewManager.m
#import <React/RCTViewManager.h>

@interface RCT_EXTERN_MODULE(CustomCameraViewManager, RCTViewManager)

RCT_EXPORT_VIEW_PROPERTY(deviceId, NSString)

@end
```

```swift
// CustomCameraViewManager.swift
import Foundation

@objc(CustomCameraViewManager)
class CustomCameraViewManager: RCTViewManager {
    override func view() -> UIView! {
        return CustomCameraView()
    }
    
    override static func requiresMainQueueSetup() -> Bool {
        return true
    }
}
```

### Using Native Components in JavaScript

```javascript
import { requireNativeComponent, View, Text, StyleSheet } from 'react-native';

const CustomCameraView = requireNativeComponent('CustomCameraView');

function CameraScreen({ deviceId }) {
  const [hasPermission, setHasPermission] = useState(false);

  if (!hasPermission) {
    return (
      <View style={styles.permissionContainer}>
        <Text>Camera permission required</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CustomCameraView 
        style={styles.camera}
        deviceId={deviceId}
      />
      <View style={styles.overlay}>
        <Text style={styles.label}>Live Camera</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 8,
  },
  label: {
    color: '#fff',
    fontSize: 16,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
```

### ViewManagers

A ViewManager is a native module specifically for managing views:

| Responsibility | Description |
|---------------|-------------|
| Create View | Instantiate native view instance |
| Set Properties | Apply props sent from JS |
| Update View | Handle dynamic prop changes |
| Remove View | Clean up when unmounting |

```javascript
// Props flow from JS to Native:
<CustomView 
  style={{ width: 200, height: 200 }}  // Standard prop
  customProp="value"                     // Custom prop
  onPress={() => {}}                     // Event prop
/>
```

---

## Conclusion

React Native bridges the familiar world of React with the native capabilities of mobile platforms. Understanding its architecture helps you:

1. **Write better code** by understanding how React concepts map to native rendering
2. **Debug more effectively** by tracing issues through the architecture layers
3. **Make architectural decisions** knowing tradeoffs between bridge and JSI
4. **Extend the platform** confidently using native modules and components

As React Native continues to evolve with the New Architecture, these fundamentals remain essential for building performant, native-quality mobile applications.

---

## Further Reading

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [React Native Architecture Blog Posts](https://reactnative.dev/blog)
- [React Native GitHub Repository](https://github.com/facebook/react-native)
- [JSI Architecture RFC](https://github.com/react-native-community/discord-and-polls/issues)
- [Native Modules iOS Guide](https://reactnative.dev/docs/native-modules-intro)
- [Native Components iOS Guide](https://reactnative.dev/docs/native-components-ios)
