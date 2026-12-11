import { Linking, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/ActionButton';
import { colors } from '@/constants/colors';
import { uiTexts } from '@/constants/uiTexts';

type Props = {
  title: string;
  message: string;
  onRetry?: () => void;
};

export function PermissionDenied({ title, message, onRetry }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      <ActionButton
        label={uiTexts.openSettings}
        onPress={() => {
          void Linking.openSettings();
        }}
        style={styles.btn}
      />
      {onRetry ? (
        <ActionButton
          label={uiTexts.tryAgain}
          variant="secondary"
          onPress={onRetry}
          style={styles.btn}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 22,
    color: colors.text,
    marginBottom: 12,
  },
  message: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 24,
    color: colors.textMuted,
    marginBottom: 28,
  },
  btn: { marginBottom: 12 },
});
