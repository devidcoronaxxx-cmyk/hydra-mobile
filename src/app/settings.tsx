import { View, Text, TouchableOpacity, Switch, SafeAreaView, Alert } from 'react-native';
import { useAuthStore } from '@/stores/useAuthStore';
import { useRuntimeStore } from '@/stores/useRuntimeStore';
import { wineRuntime } from '@/native/WineRuntimeBridge';
import { COLORS, TYPOGRAPHY, SPACING } from '@/types/theme';

export default function SettingsScreen() {
  const { status: authStatus, logout } = useAuthStore();
  const { status: runtimeStatus, setStatus } = useRuntimeStore();

  const handleInitialize = async () => {
    setStatus('initializing', { progress: 0 });
    try {
      await wineRuntime.initialize();
      setStatus('ready');
      Alert.alert('Runtime', 'Runtime inizializzato correttamente.');
    } catch (e: any) {
      setStatus('error', { error: e.message });
      Alert.alert('Errore', e.message ?? 'Inizializzazione fallita.');
    }
  };

  const handleLaunch = () => {
    Alert.alert('Avvio gioco', 'Seleziona un gioco dalla Libreria o Home per avviarlo.');
  };

  const handleClearCache = async () => {
    Alert.alert('Cache', 'La pulizia cache verrà gestita dal sistema Android automaticamente.');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={{ padding: SPACING.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ ...TYPOGRAPHY.h1, color: COLORS.text }}>Impostazioni</Text>
        {authStatus === 'authenticated' && (
          <TouchableOpacity onPress={logout}>
            <Text style={{ color: COLORS.accent, ...TYPOGRAPHY.body, fontWeight: '600' }}>Esci</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: 10, marginHorizontal: SPACING.md, marginBottom: SPACING.lg }}>
        <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body, fontWeight: '600', marginBottom: SPACING.md }}>Account</Text>
        {authStatus === 'authenticated' ? (
          <Text style={{ color: COLORS.textSecondary, ...TYPOGRAPHY.caption }}>Sessione attiva (token in Keychain)</Text>
        ) : (
          <Text style={{ color: COLORS.textSecondary, ...TYPOGRAPHY.caption }}>Non autenticato</Text>
        )}
      </View>

      <View style={{ backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: 10, marginHorizontal: SPACING.md, marginBottom: SPACING.lg }}>
        <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body, fontWeight: '600', marginBottom: SPACING.md }}>Runtime Wine / Box64 / DXVK</Text>
        <Text style={{ color: COLORS.textSecondary, ...TYPOGRAPHY.caption, marginBottom: SPACING.md }}>Stato: {runtimeStatus}</Text>
        <TouchableOpacity
          onPress={handleInitialize}
          style={{ backgroundColor: COLORS.accent, padding: SPACING.md, borderRadius: 8, alignItems: 'center', marginBottom: SPACING.md }}
        >
          <Text style={{ color: COLORS.text, fontWeight: '600' }}>Inizializza runtime</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleLaunch}
          style={{ backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border }}
        >
          <Text style={{ color: COLORS.accent, fontWeight: '600' }}>Avvia gioco</Text>
        </TouchableOpacity>
      </View>

      <View style={{ backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: 10, marginHorizontal: SPACING.md, marginBottom: SPACING.lg }}>
        <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body, fontWeight: '600', marginBottom: SPACING.md }}>Notifiche</Text>
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: COLORS.border,
          }}
        >
          <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body }}>Completamento download</Text>
          <Switch value={true} onValueChange={() => {}} />
        </TouchableOpacity>
      </View>

      <View style={{ backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: 10, marginHorizontal: SPACING.md, marginBottom: SPACING.lg }}>
        <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body, fontWeight: '600', marginBottom: SPACING.md }}>Manutenzione</Text>
        <TouchableOpacity
          onPress={handleClearCache}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: COLORS.border,
          }}
        >
          <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body }}>Pulizia cache</Text>
          <Text style={{ color: COLORS.accent, ...TYPOGRAPHY.caption }}>Svuota</Text>
        </TouchableOpacity>
      </View>

      <View style={{ backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: 10, marginHorizontal: SPACING.md }}>
        <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body, fontWeight: '600', marginBottom: SPACING.md }}>Info versione</Text>
        <Text style={{ color: COLORS.textSecondary, ...TYPOGRAPHY.caption }}>Hydra Mobile v1.0.0</Text>
        <Text style={{ color: COLORS.textSecondary, ...TYPOGRAPHY.caption, marginTop: SPACING.xs }}>Android • Package com.hydra.mobile</Text>
      </View>
    </SafeAreaView>
  );
}
