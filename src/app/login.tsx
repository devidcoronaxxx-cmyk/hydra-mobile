import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/hooks/useAuth';
import { COLORS, TYPOGRAPHY, SPACING } from '@/types/theme';

export default function LoginScreen() {
  const { login, status, error, isAuthenticated } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm<{ email: string; password: string }>({
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated) return null;

  const onSubmit = (data: { email: string; password: string }) => {
    login(data.email, data.password);
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background, padding: SPACING.lg }}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: 80, height: 80, borderRadius: 20, backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.xl }}>
          <Text style={{ fontSize: 32 }}>H</Text>
        </View>
        <Text style={{ ...TYPOGRAPHY.h1, color: COLORS.text, marginBottom: SPACING.xl }}>Hydra Mobile</Text>

        <View style={{ width: '100%', maxWidth: 340 }}>
          <View style={{ marginBottom: SPACING.md }}>
            <Text style={{ ...TYPOGRAPHY.caption, color: COLORS.textSecondary, marginBottom: SPACING.sm }}>Email</Text>
            <TextInput
              {...register('email')}
              autoCapitalize="none"
              keyboardType="email-address"
              autoCompleteType="email"
              style={{
                backgroundColor: COLORS.surface,
                color: COLORS.text,
                padding: SPACING.md,
                borderRadius: 10,
                marginBottom: SPACING.sm,
                borderWidth: 1,
                borderColor: errors.email ? COLORS.error : COLORS.border,
              }}
            />
            {errors.email && (
              <Text style={{ color: COLORS.error, ...TYPOGRAPHY.caption, marginTop: 4 }}>
                Email non valida
              </Text>
            )}
          </View>

          <View style={{ marginBottom: SPACING.lg }}>
            <Text style={{ ...TYPOGRAPHY.caption, color: COLORS.textSecondary, marginBottom: SPACING.sm }}>Password</Text>
            <TextInput
              {...register('password')}
              secureTextEntry
              autoCompleteType="password"
              style={{
                backgroundColor: COLORS.surface,
                color: COLORS.text,
                padding: SPACING.md,
                borderRadius: 10,
                marginBottom: SPACING.sm,
                borderWidth: 1,
                borderColor: errors.password ? COLORS.error : COLORS.border,
              }}
            />
            {errors.password && (
              <Text style={{ color: COLORS.error, ...TYPOGRAPHY.caption, marginTop: 4 }}>
                Password richiesta
              </Text>
            )}
          </View>

          <TouchableOpacity
            onPress={handleSubmit(onSubmit)}
            disabled={status === 'loading'}
            style={{
              backgroundColor: COLORS.accent,
              padding: SPACING.md,
              borderRadius: 10,
              alignItems: 'center',
              opacity: status === 'loading' ? 0.6 : 1,
              elevation: 4,
            }}
          >
            <Text style={{ ...TYPOGRAPHY.body, color: COLORS.text, fontWeight: '700' }}>
              {status === 'loading' ? 'Accesso in corso...' : 'Accedi'}
            </Text>
          </TouchableOpacity>

          {error && (
            <View style={{ marginTop: SPACING.md, padding: SPACING.md, backgroundColor: 'rgba(255, 68, 68, 0.15)', borderRadius: 8, borderWidth: 1, borderColor: COLORS.error }}>
              <Text style={{ color: COLORS.error, ...TYPOGRAPHY.caption }}>{error}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
