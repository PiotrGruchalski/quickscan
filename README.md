# QuickScan (Skaner Dokumentów)

Expo SDK 58 + TypeScript. **Nie używaj Expo Go** — AdMob i `react-native-document-scanner-plugin` wymagają Dev Client / EAS.

## Po zmianach natywnych

```bash
npx expo prebuild --platform android
npx expo run:android
# lub: npx eas-cli@latest build --profile preview --platform android
```

## Flow skanu

1. **Skanuj** → ML Kit Document Scanner (live edges, `maxNumDocuments: 1`)
2. **Edycja** → filtr + obrót 90° (zapisane do JPEG)
3. Modal **„Czy chcesz dodać kolejną stronę…?”** → Tak = kolejny skan / Nie = PDF
4. PDF → folder aplikacji; zdjęcia stron → album Galerii „QuickScan” (opcjonalnie); share + SAF

## EAS preview APK

Zobacz docs w Project store: `eas-preview-apk.md`  
Profil `preview` → `android.buildType: "apk"`.
