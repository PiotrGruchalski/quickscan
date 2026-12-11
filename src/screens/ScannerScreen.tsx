import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import DocumentScanner, {
  ResponseType,
  ScanDocumentResponseStatus,
} from 'react-native-document-scanner-plugin';
import { ActionButton } from '@/components/ActionButton';
import { PermissionDenied } from '@/components/PermissionDenied';
import { colors } from '@/constants/colors';
import { uiTexts } from '@/constants/uiTexts';
import { ensureCameraPermission } from '@/utils/permissions';

/**
 * Native ML Kit / VisionKit document scanner (Dev Client / EAS only).
 * One page per session (maxNumDocuments: 1) so our Polish multi-page modal runs after edit.
 */
export default function ScannerScreen() {
  const params = useLocalSearchParams<{
    pages?: string;
    pageIndex?: string;
  }>();
  const pageIndex = Number(params.pageIndex ?? '1');
  const [permissionOk, setPermissionOk] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const autoStarted = useRef(false);

  const checkPermission = useCallback(async () => {
    const ok = await ensureCameraPermission();
    setPermissionOk(ok);
    return ok;
  }, []);

  const launchScanner = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      const ok = await ensureCameraPermission();
      if (!ok) {
        setPermissionOk(false);
        return;
      }
      setPermissionOk(true);

      const result = await DocumentScanner.scanDocument({
        maxNumDocuments: 1,
        croppedImageQuality: 90,
        responseType: ResponseType.ImageFilePath,
      });

      if (result.status === ScanDocumentResponseStatus.Cancel) {
        if (!params.pages) {
          router.back();
        }
        return;
      }

      const images = result.scannedImages ?? [];
      if (images.length === 0) {
        Alert.alert(uiTexts.editErrorTitle, uiTexts.scanCancelled);
        return;
      }

      const uri = images[0].startsWith('file://')
        ? images[0]
        : `file://${images[0]}`;

      router.replace({
        pathname: '/edit',
        params: {
          uri,
          pages: params.pages ?? '',
          pageIndex: String(pageIndex),
        },
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : '';
      Alert.alert(
        uiTexts.scannerUnavailableTitle,
        message.includes('Native') || message.includes('null')
          ? uiTexts.scannerUnavailableMessage
          : message || uiTexts.scannerUnavailableMessage,
      );
    } finally {
      setBusy(false);
    }
  }, [busy, pageIndex, params.pages]);

  useEffect(() => {
    void (async () => {
      const ok = await checkPermission();
      if (ok && !autoStarted.current) {
        autoStarted.current = true;
        await launchScanner();
      }
    })();
  }, [checkPermission, launchScanner]);

  if (permissionOk === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.hint}>{uiTexts.scanning}</Text>
      </View>
    );
  }

  if (!permissionOk) {
    return (
      <PermissionDenied
        title={uiTexts.cameraDeniedTitle}
        message={uiTexts.cameraDeniedMessage}
        onRetry={() => {
          void checkPermission().then((ok) => {
            if (ok) void launchScanner();
          });
        }}
      />
    );
  }

  return (
    <View style={styles.center}>
      <Text style={styles.page}>{uiTexts.page(pageIndex)}</Text>
      <Text style={styles.hint}>{uiTexts.scannerHint}</Text>
      {busy ? (
        <ActivityIndicator
          color={colors.primary}
          size="large"
          style={{ marginVertical: 24 }}
        />
      ) : (
        <ActionButton
          label={uiTexts.startScan}
          onPress={() => {
            void launchScanner();
          }}
          style={{ alignSelf: 'stretch', marginTop: 16 }}
        />
      )}
      <ActionButton
        label={uiTexts.cancel}
        variant="ghost"
        onPress={() => router.back()}
        style={{ marginTop: 8 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  page: {
    fontFamily: 'DMSans_700Bold',
    fontSize: 18,
    color: colors.primaryDark,
    marginBottom: 12,
  },
  hint: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
