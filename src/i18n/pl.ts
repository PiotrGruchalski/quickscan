import type { UiTexts } from '@/i18n/types';

export const pl: UiTexts = {
  brand: 'QuickScan',
  tagline: 'Skaner Dokumentów',
  homeSubtitle:
    'Skanuj, popraw i zapisuj dokumenty jako PDF — szybko i czytelnie.',
  scan: 'Skanuj',
  scannedDocuments: 'Zeskanowane dokumenty',
  mergeUpload: 'Scal pliki (Upload)',
  recentDocuments: 'Ostatnie dokumenty',
  noRecentDocuments:
    'Brak ostatnich dokumentów. Naciśnij „Skanuj”, aby zacząć.',
  cancel: 'Anuluj',
  page: (n) => `Strona ${n}`,
  pageCount: (n) => {
    if (n === 1) return '1 strona';
    if (n >= 2 && n <= 4) return `${n} strony`;
    return `${n} stron`;
  },
  scanning: 'Uruchamianie skanera…',
  scannerHint:
    'Natywny skaner ML Kit wykrywa krawędzie dokumentu. Po skanie możesz ustawić filtr i obrót.',
  startScan: 'Uruchom skaner',
  cameraDeniedTitle: 'Brak dostępu do aparatu',
  cameraDeniedMessage:
    'Aby skanować dokumenty, QuickScan potrzebuje uprawnienia aparatu. Włącz je w ustawieniach aplikacji.',
  galleryDeniedTitle: 'Brak dostępu do galerii',
  galleryDeniedMessage:
    'Aby zapisywać zdjęcia stron w albumie QuickScan, włącz dostęp do zdjęć w ustawieniach aplikacji.',
  pickerDeniedMessage:
    'Aby wybierać pliki, włącz dostęp do zdjęć w ustawieniach aplikacji.',
  openSettings: 'Otwórz ustawienia',
  tryAgain: 'Spróbuj ponownie',
  original: 'Oryginał',
  documentFilter: 'Dokument',
  bwFilter: 'Czarno-biały',
  confirm: 'Zatwierdź',
  rotateLeft: '↺ 90°',
  rotateRight: '↻ 90°',
  addAnotherPageTitle: 'Kolejna strona?',
  addAnotherPageMessage: 'Czy chcesz dodać kolejną stronę do dokumentu?',
  yes: 'Tak',
  no: 'Nie',
  savedTitle: 'Zapisano',
  savedMessageGallery:
    'PDF zapisano w pamięci aplikacji. Zdjęcia stron trafiły do albumu Galerii „QuickScan”.',
  savedMessageInternal:
    'PDF zapisano w pamięci aplikacji. Możesz go udostępnić lub wyeksportować (SAF).',
  share: 'Udostępnij',
  exportSaf: 'Eksportuj (SAF)',
  ok: 'OK',
  delete: 'Usuń',
  deleteDocumentTitle: 'Usuń dokument',
  deleteDocumentConfirm: (title) => `Usunąć „${title}”?`,
  defaultSaveLocation: 'Domyślne miejsce zdjęć stron',
  gallery: 'Galeria',
  internalStorage: 'Tylko aplikacja',
  saveLocationHint:
    'Galeria = zdjęcia stron w albumie QuickScan. PDF zawsze zostaje w folderze aplikacji (udostępnianie / SAF).',
  noDocuments:
    'Brak zeskanowanych dokumentów. Wróć na ekran główny i wybierz „Skanuj”.',
  mergeIntro:
    'Wybierz zdjęcia lub PDF-y, ustaw kolejność i scal w jeden dokument.',
  fromGallery: 'Z galerii',
  filesPdf: 'Pliki / PDF',
  noFilesYet: 'Nie dodano jeszcze plików. Użyj przycisków powyżej.',
  mergeIntoOne: 'Scal w jeden dokument',
  notEnoughFilesTitle: 'Za mało plików',
  notEnoughFilesMessage: 'Dodaj co najmniej 2 pliki do scalenia.',
  mergedTitle: 'Scalono',
  mergedMessage: 'Pliki połączono w jeden dokument PDF w pamięci aplikacji.',
  sharingUnavailableTitle: 'Udostępnianie niedostępne',
  sharingUnavailableMessage: 'To urządzenie nie obsługuje udostępniania.',
  shareDialogTitle: 'Udostępnij dokument',
  saveErrorTitle: 'Błąd zapisu',
  mergeErrorTitle: 'Błąd scalania',
  editErrorTitle: 'Błąd',
  unknownError: 'Nieznany błąd',
  noPhotoToEdit: 'Brak zdjęcia do edycji.',
  goBack: 'Wróć',
  editNote:
    'Skaner ML Kit już przyciął stronę. Filtr i obrót są zapisywane do pliku przed PDF.',
  adPlaceholder: 'Reklama (Dev Client)',
  scanCancelled: 'Anulowano skanowanie.',
  scannerUnavailableTitle: 'Skaner niedostępny',
  scannerUnavailableMessage:
    'Natywny skaner wymaga Development Build / EAS (nie Expo Go). Uruchom: npx expo prebuild && npx expo run:android',
  pdfEncrypted:
    'Ten PDF jest zaszyfrowany lub chroniony hasłem i nie można go scalić.',
  pdfCorrupt: 'Ten PDF jest uszkodzony lub nieczytelny.',
  safSuccess: 'PDF wyeksportowano do wybranego folderu.',
  safCancelled: 'Nie wybrano folderu eksportu.',
  safError: 'Nie udało się wyeksportować PDF (SAF).',
  privacy: 'Prywatność',
  privacyLocalMessage:
    'Twoje dokumenty są przetwarzane lokalnie na urządzeniu. Pliki nie są wysyłane na nasze serwery.',
  privacyFormError: 'Nie udało się otworzyć opcji prywatności reklam.',
  screenHome: 'QuickScan',
  screenScan: 'Skanuj',
  screenEdit: 'Edycja strony',
  screenDocuments: 'Zeskanowane dokumenty',
  screenMerge: 'Scal pliki',
  documentTitle: (when) => `Dokument ${when}`,
  mergedTitleNamed: (when) => `Scalony ${when}`,
  editFailed: 'Błąd edycji',
  saveFailed: (detail) => `Nie udało się zapisać dokumentu.\n${detail}`,
  mergeFailed: (detail) => `Nie udało się scalić plików.\n${detail}`,
  photoFallbackName: (index) => `zdjęcie-${index}.jpg`,
  docsDirMissing: 'Brak katalogu dokumentów aplikacji.',
};
