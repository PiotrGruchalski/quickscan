import { Alert, Linking, Platform } from 'react-native';
import { Camera } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library/legacy';
import * as ImagePicker from 'expo-image-picker';
import { uiTexts } from '@/constants/uiTexts';

export async function ensureCameraPermission(): Promise<boolean> {
  const current = await Camera.getCameraPermissionsAsync();
  if (current.granted) return true;
  const requested = await Camera.requestCameraPermissionsAsync();
  if (requested.granted) return true;
  showPermissionAlert(uiTexts.cameraDeniedTitle, uiTexts.cameraDeniedMessage);
  return false;
}

export async function ensureMediaLibraryPermission(
  writeOnly = false,
): Promise<boolean> {
  const current = await MediaLibrary.getPermissionsAsync(writeOnly);
  if (current.granted) return true;
  const requested = await MediaLibrary.requestPermissionsAsync(writeOnly);
  if (requested.granted) return true;
  showPermissionAlert(uiTexts.galleryDeniedTitle, uiTexts.galleryDeniedMessage);
  return false;
}

export async function ensureImagePickerPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return true;
  const current = await ImagePicker.getMediaLibraryPermissionsAsync();
  if (current.granted) return true;
  const requested = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (requested.granted) return true;
  showPermissionAlert(uiTexts.galleryDeniedTitle, uiTexts.pickerDeniedMessage);
  return false;
}

export function showPermissionAlert(title: string, message: string) {
  Alert.alert(title, message, [
    { text: uiTexts.cancel, style: 'cancel' },
    {
      text: uiTexts.openSettings,
      onPress: () => {
        void Linking.openSettings();
      },
    },
  ]);
}
