// src/i18n/apps.ts
//
// The page of our own app (/apps), in all five site languages. What it lists
// comes from src/lib/kovra-app.ts; this file only names it.
//
// The app speaks Russian and English, so the other languages quote its
// English button. The cabinet's button is quoted in each language as
// src/lib/dash-i18n.ts has it (`app_code`).
//
// No imports but types: tests load this file under plain Node type stripping.

import type { AppBuildId } from "../lib/kovra-app";
import type { Lang } from "./dict";

export interface AppsDoc {
  readonly title: string;
  readonly intro: string;
  readonly getH: string;
  /** Marks the rows of the visitor's own system. */
  readonly yours: string;
  readonly builds: Readonly<Record<AppBuildId, { readonly name: string; readonly note: string }>>;
  readonly signH: string;
  readonly sign: readonly string[];
  readonly signNote: string;
  readonly cabinet: string;
  readonly knowH: string;
  readonly windows: string;
  readonly linux: string;
  readonly iphone: string;
  readonly updates: string;
  readonly androidH: string;
  readonly android: string;
  readonly guide: string;
  readonly sums: string;
}

export const APPS: Readonly<Record<Lang, AppsDoc>> = {
  en: {
    title: "The Kovra app",
    intro: "Our own app for iPhone, iPad, Mac, Windows and Linux. You sign in with a short code instead of copying a link.",
    getH: "Get the app",
    yours: "Your device",
    builds: {
      iphone: { name: "iPhone and iPad", note: "Through TestFlight, Apple's app for test versions" },
      "mac-arm": { name: "Mac with Apple silicon", note: "M1 and newer, macOS 12 or later" },
      "mac-intel": { name: "Mac with Intel", note: "macOS 12 or later" },
      "win-x64": { name: "Windows", note: "Windows 10 and 11, most computers" },
      "win-arm": { name: "Windows on ARM", note: "Windows 11 on Snapdragon and other ARM processors" },
      "linux-deb": { name: "Linux, .deb", note: "Debian 12, Ubuntu 22.04 and newer, x86_64" },
      "linux-appimage": { name: "Linux, AppImage", note: "Other distributions, x86_64" },
    },
    signH: "How to sign in",
    sign: [
      "Install the app and open it.",
      "In your account, open the menu of your device and choose “Code for the app”.",
      "In the app, choose “Sign in with a code from your account” and type the code. It works once, for ten minutes.",
    ],
    signNote: "One link serves one device. Signing in moves the link into the Kovra app, so another app that used it stops connecting.",
    cabinet: "Open my account",
    knowH: "Good to know",
    windows: "The Windows file is not code-signed yet, so Windows may show “Windows protected your PC”. Choose “More info”, then “Run anyway”.",
    linux: "Install the .deb from its folder with: sudo apt install ./{deb}",
    iphone: "Install TestFlight from the App Store first, then open our link on the same device.",
    updates: "The app does not update itself on computers yet. New versions appear on this page.",
    androidH: "Android and TV",
    android: "Our app is not out for Android yet. Your Kovra link works in Happ on Android and TV:",
    guide: "setup guide",
    sums: "SHA-256 checksums of the files",
  },
  ru: {
    title: "Приложение Kovra",
    intro: "Наше приложение для iPhone, iPad, Mac, Windows и Linux. Вход по короткому коду, ссылку копировать не нужно.",
    getH: "Скачать",
    yours: "Ваше устройство",
    builds: {
      iphone: { name: "iPhone и iPad", note: "Через TestFlight, приложение Apple для пробных версий" },
      "mac-arm": { name: "Mac на Apple silicon", note: "M1 и новее, macOS 12 и выше" },
      "mac-intel": { name: "Mac на Intel", note: "macOS 12 и выше" },
      "win-x64": { name: "Windows", note: "Windows 10 и 11, большинство компьютеров" },
      "win-arm": { name: "Windows на ARM", note: "Windows 11 на Snapdragon и других процессорах ARM" },
      "linux-deb": { name: "Linux, .deb", note: "Debian 12, Ubuntu 22.04 и новее, x86_64" },
      "linux-appimage": { name: "Linux, AppImage", note: "Другие дистрибутивы, x86_64" },
    },
    signH: "Как войти",
    sign: [
      "Установите приложение и откройте его.",
      "В кабинете откройте меню своего устройства и выберите «Код для приложения».",
      "В приложении нажмите «Войти по коду из аккаунта» и введите код. Он срабатывает один раз и действует десять минут.",
    ],
    signNote: "Одна ссылка работает на одном устройстве. Вход переносит её в приложение Kovra: другое приложение, где она была, перестанет подключаться.",
    cabinet: "Открыть кабинет",
    knowH: "Полезно знать",
    windows: "У файла для Windows пока нет цифровой подписи, поэтому может появиться окно «Система Windows защитила ваш компьютер». Нажмите «Подробнее», затем «Выполнить в любом случае».",
    linux: "Пакет .deb ставится из его папки командой: sudo apt install ./{deb}",
    iphone: "Сначала установите TestFlight из App Store, потом откройте нашу ссылку на том же устройстве.",
    updates: "На компьютерах приложение пока не обновляется само. Новые версии появляются на этой странице.",
    androidH: "Android и ТВ",
    android: "Для Android нашего приложения пока нет. Ссылка Kovra работает на Android и ТВ в Happ:",
    guide: "инструкция",
    sums: "Контрольные суммы SHA-256",
  },
  es: {
    title: "La app Kovra",
    intro: "Nuestra propia app para iPhone, iPad, Mac, Windows y Linux. Inicias sesión con un código corto, sin copiar ningún enlace.",
    getH: "Descarga la app",
    yours: "Tu dispositivo",
    builds: {
      iphone: { name: "iPhone y iPad", note: "Con TestFlight, la app de Apple para versiones de prueba" },
      "mac-arm": { name: "Mac con Apple silicon", note: "M1 y posteriores, macOS 12 o superior" },
      "mac-intel": { name: "Mac con Intel", note: "macOS 12 o superior" },
      "win-x64": { name: "Windows", note: "Windows 10 y 11, la mayoría de los ordenadores" },
      "win-arm": { name: "Windows en ARM", note: "Windows 11 con Snapdragon y otros procesadores ARM" },
      "linux-deb": { name: "Linux, .deb", note: "Debian 12, Ubuntu 22.04 y posteriores, x86_64" },
      "linux-appimage": { name: "Linux, AppImage", note: "Otras distribuciones, x86_64" },
    },
    signH: "Cómo iniciar sesión",
    sign: [
      "Instala la app y ábrela.",
      "En tu cuenta, abre el menú de tu dispositivo y elige «Código para la app».",
      "En la app, elige «Sign in with a code from your account» e introduce el código. Funciona una vez, durante diez minutos.",
    ],
    signNote: "Un enlace sirve para un dispositivo. Al iniciar sesión, el enlace pasa a la app Kovra y otra app que lo usara dejará de conectarse.",
    cabinet: "Abrir mi cuenta",
    knowH: "Conviene saber",
    windows: "El archivo para Windows aún no tiene firma digital, así que Windows puede mostrar un aviso de SmartScreen. Elige «Más información» y luego «Ejecutar de todas formas».",
    linux: "Instala el .deb desde su carpeta con: sudo apt install ./{deb}",
    iphone: "Instala primero TestFlight desde el App Store y abre después nuestro enlace en el mismo dispositivo.",
    updates: "En ordenadores la app aún no se actualiza sola. Las versiones nuevas aparecen en esta página.",
    androidH: "Android y TV",
    android: "Nuestra app aún no está disponible para Android. Tu enlace de Kovra funciona en Happ en Android y TV:",
    guide: "guía de configuración",
    sums: "Sumas SHA-256 de los archivos",
  },
  de: {
    title: "Die Kovra-App",
    intro: "Unsere eigene App für iPhone, iPad, Mac, Windows und Linux. Du meldest dich mit einem kurzen Code an, ohne einen Link zu kopieren.",
    getH: "App herunterladen",
    yours: "Dein Gerät",
    builds: {
      iphone: { name: "iPhone und iPad", note: "Über TestFlight, Apples App für Testversionen" },
      "mac-arm": { name: "Mac mit Apple Chip", note: "M1 und neuer, ab macOS 12" },
      "mac-intel": { name: "Mac mit Intel", note: "Ab macOS 12" },
      "win-x64": { name: "Windows", note: "Windows 10 und 11, die meisten Computer" },
      "win-arm": { name: "Windows auf ARM", note: "Windows 11 mit Snapdragon und anderen ARM-Prozessoren" },
      "linux-deb": { name: "Linux, .deb", note: "Debian 12, Ubuntu 22.04 und neuer, x86_64" },
      "linux-appimage": { name: "Linux, AppImage", note: "Andere Distributionen, x86_64" },
    },
    signH: "So meldest du dich an",
    sign: [
      "Installiere die App und öffne sie.",
      "Öffne in deinem Konto das Menü deines Geräts und wähle „Code für die App“.",
      "Wähle in der App „Sign in with a code from your account“ und gib den Code ein. Er gilt einmal und zehn Minuten lang.",
    ],
    signNote: "Ein Link gilt für ein Gerät. Die Anmeldung verschiebt den Link in die Kovra-App, eine andere App mit diesem Link verbindet sich dann nicht mehr.",
    cabinet: "Mein Konto öffnen",
    knowH: "Gut zu wissen",
    windows: "Die Windows-Datei ist noch nicht digital signiert, daher zeigt Windows eventuell „Der Computer wurde durch Windows geschützt“. Wähle „Weitere Informationen“ und dann „Trotzdem ausführen“.",
    linux: "Installiere das .deb aus seinem Ordner mit: sudo apt install ./{deb}",
    iphone: "Installiere zuerst TestFlight aus dem App Store und öffne dann unseren Link auf demselben Gerät.",
    updates: "Auf Computern aktualisiert sich die App noch nicht selbst. Neue Versionen erscheinen auf dieser Seite.",
    androidH: "Android und TV",
    android: "Für Android gibt es unsere App noch nicht. Dein Kovra-Link funktioniert auf Android und TV in Happ:",
    guide: "Anleitung",
    sums: "SHA-256-Prüfsummen der Dateien",
  },
  fr: {
    title: "L’app Kovra",
    intro: "Notre propre app pour iPhone, iPad, Mac, Windows et Linux. Vous vous connectez avec un code court, sans copier de lien.",
    getH: "Télécharger l’app",
    yours: "Votre appareil",
    builds: {
      iphone: { name: "iPhone et iPad", note: "Avec TestFlight, l’app d’Apple pour les versions de test" },
      "mac-arm": { name: "Mac avec puce Apple", note: "M1 et plus récent, macOS 12 ou version ultérieure" },
      "mac-intel": { name: "Mac avec Intel", note: "macOS 12 ou version ultérieure" },
      "win-x64": { name: "Windows", note: "Windows 10 et 11, la plupart des ordinateurs" },
      "win-arm": { name: "Windows sur ARM", note: "Windows 11 avec Snapdragon et autres processeurs ARM" },
      "linux-deb": { name: "Linux, .deb", note: "Debian 12, Ubuntu 22.04 et plus récent, x86_64" },
      "linux-appimage": { name: "Linux, AppImage", note: "Autres distributions, x86_64" },
    },
    signH: "Comment se connecter",
    sign: [
      "Installez l’app et ouvrez-la.",
      "Dans votre compte, ouvrez le menu de votre appareil et choisissez « Code pour l’app ».",
      "Dans l’app, choisissez « Sign in with a code from your account » et saisissez le code. Il fonctionne une fois, pendant dix minutes.",
    ],
    signNote: "Un lien sert à un seul appareil. La connexion transfère le lien vers l’app Kovra : une autre app qui l’utilisait ne se connectera plus.",
    cabinet: "Ouvrir mon compte",
    knowH: "Bon à savoir",
    windows: "Le fichier Windows n’est pas encore signé, Windows peut donc afficher « Windows a protégé votre ordinateur ». Choisissez « Informations complémentaires », puis « Exécuter quand même ».",
    linux: "Installez le .deb depuis son dossier avec : sudo apt install ./{deb}",
    iphone: "Installez d’abord TestFlight depuis l’App Store, puis ouvrez notre lien sur le même appareil.",
    updates: "Sur ordinateur, l’app ne se met pas encore à jour toute seule. Les nouvelles versions paraissent sur cette page.",
    androidH: "Android et TV",
    android: "Notre app n’est pas encore disponible pour Android. Votre lien Kovra fonctionne dans Happ sur Android et TV :",
    guide: "guide d’installation",
    sums: "Sommes SHA-256 des fichiers",
  },
};
