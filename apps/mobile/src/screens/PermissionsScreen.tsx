import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useTheme } from '@private-jarvis/ui';

export interface Permission {
  id: string;
  name: string;
  description: string;
  required: boolean;
  granted: boolean;
}

interface PermissionsScreenProps {
  permissions: Permission[];
  onRequestPermission: (id: string) => void;
  onComplete: () => void;
}

const PermissionItem: React.FC<{ permission: Permission; onRequest: () => void; theme: typeof import('@private-jarvis/ui').theme }> = ({
  permission, onRequest, theme
}) => (
  <View style={[styles.permissionItem, { backgroundColor: theme.colors.backgroundSurface }]}>
    <View style={styles.permissionInfo}>
      <Text style={[styles.permissionName, { color: theme.colors.textPrimary }]}>
        {permission.name}
      </Text>
      <Text style={[styles.permissionDesc, { color: theme.colors.textSecondary }]}>
        {permission.description}
      </Text>
    </View>
    {permission.granted ? (
      <View style={[styles.status, { backgroundColor: theme.colors.permissionGranted }]}>
        <Text style={styles.statusText}>✓</Text>
      </View>
    ) : (
      <TouchableOpacity 
        style={[styles.grantButton, { borderColor: theme.colors.accent }]} 
        onPress={onRequest}
      >
        <Text style={{ color: theme.colors.accent }}>Grant</Text>
      </TouchableOpacity>
    )}
  </View>
);

export const PermissionsScreen: React.FC<PermissionsScreenProps> = ({
  permissions,
  onRequestPermission,
  onComplete,
}) => {
  const theme = useTheme();
  const allGranted = permissions.every(p => p.granted || !p.required);
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Permissions
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Grant permissions to enable full functionality
        </Text>
        
        <View style={styles.list}>
          {permissions.map(permission => (
            <PermissionItem
              key={permission.id}
              permission={permission}
              onRequest={() => onRequestPermission(permission.id)}
              theme={theme}
            />
          ))}
        </View>
      </ScrollView>
      
      {allGranted && (
        <TouchableOpacity 
          style={[styles.button, { backgroundColor: theme.colors.accent }]} 
          onPress={onComplete}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24 },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 8 },
  subtitle: { fontSize: 15, marginBottom: 32 },
  list: { gap: 12 },
  permissionItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 12 },
  permissionInfo: { flex: 1 },
  permissionName: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  permissionDesc: { fontSize: 13 },
  status: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  statusText: { color: '#000', fontWeight: '700' },
  grantButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  button: { margin: 24, padding: 18, borderRadius: 12, alignItems: 'center' },
  buttonText: { fontSize: 17, fontWeight: '600', color: '#000' },
});
