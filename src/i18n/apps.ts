// src/i18n/apps.ts
//
// The page of our own app (/apps), in all five site languages. What it lists
// comes from src/lib/kovra-app.ts; this file only names it.
//
// The app speaks every language of this page, so its field for the code is
// quoted as the app spells it (its src/i18n.ts and src/locales,
// `pair.code.label`). The cabinet's button is quoted as src/lib/dash-i18n.ts
// has it (`app_code`).
//
// No imports but types: tests load this file under plain Node type stripping.

import type { AppBuildId, AppSystem } from "../lib/kovra-app";
import type { Lang } from "./dict";

/** The systems our app has a build for. */
type BuiltSystem = Exclude<AppSystem, "android">;

export interface AppsDoc {
  readonly title: string;
  readonly intro: string;
  /** The button of the first screen, for the visitor's own system. */
  readonly get: Readonly<Record<BuiltSystem, string>>;
  readonly all: string;
  /** Before the name of the second file of the visitor's system. */
  readonly other: string;
  readonly altHome: string;
  readonly getH: string;
  readonly systems: Readonly<Record<BuiltSystem, string>>;
  /** Marks the rows of the visitor's own system. */
  readonly yours: string;
  readonly builds: Readonly<Record<AppBuildId, { readonly name: string; readonly note: string }>>;
  readonly lookH: string;
  readonly look: readonly { readonly t: string; readonly b: string }[];
  readonly altLocations: string;
  readonly signH: string;
  readonly sign: readonly string[];
  readonly signNote: string;
  readonly cabinet: string;
  readonly altSign: string;
  readonly knowH: string;
  readonly windows: string;
  readonly linux: string;
  readonly iphone: string;
  readonly updatesH: string;
  readonly updates: string;
  /** Kovra on a router: shown only while its plan is on sale (features.routerInstallUrl). */
  readonly routerH: string;
  readonly router: string;
  readonly routerLink: string;
  readonly androidH: string;
  readonly android: string;
  readonly guide: string;
  readonly sums: string;
  readonly noAccount: string;
  readonly register: string;
  readonly pricing: string;
}

export const APPS: Readonly<Record<Lang, AppsDoc>> = {
  en: {
    title: "The Kovra app",
    intro: "Our own app for iPhone, iPad, Mac, Windows and Linux. You sign in with a short code instead of copying a link.",
    get: { iphone: "Open in TestFlight", mac: "Download for Mac", windows: "Download for Windows", linux: "Download for Linux" },
    all: "All downloads",
    other: "Another file:",
    altHome: "The Kovra app on a computer and on a phone: connected, with the word Protected and the country under it.",
    getH: "Get the app",
    systems: { iphone: "iPhone and iPad", mac: "Mac", windows: "Windows", linux: "Linux" },
    yours: "Your device",
    builds: {
      iphone: { name: "TestFlight", note: "Apple's app for test versions, free" },
      "mac-arm": { name: "Apple silicon", note: "M1 and newer, macOS 12 or later" },
      "mac-intel": { name: "Intel", note: "Macs with an Intel processor, macOS 12 or later" },
      "win-x64": { name: "Windows 10 and 11", note: "Most computers, 64-bit" },
      "win-arm": { name: "Windows on ARM", note: "Windows 11 on Snapdragon and other ARM processors" },
      "linux-deb": { name: "Debian and Ubuntu", note: "Debian 12, Ubuntu 22.04 and newer, x86_64" },
      "linux-appimage": { name: "Other distributions", note: "AppImage, x86_64" },
    },
    lookH: "Inside the app",
    look: [
      { t: "Countries on one board", b: "Choose one by hand, or leave it to WataFast: it picks the country itself and remembers what worked on your network." },
      { t: "One slide", b: "Slide to turn Kovra on, slide back to turn it off." },
      { t: "Your language, your theme", b: "The app speaks ten languages and follows the light or dark look of your system." },
    ],
    altLocations: "The list of countries in the Kovra app, with a city code beside each.",
    signH: "How to sign in",
    sign: [
      "Install the app and open it.",
      "In your account, open the menu of your device and choose “Code for the app”.",
      "Type the code in the app, in the field “Code for the app”. It works once, for ten minutes.",
    ],
    signNote: "One link serves one device. Signing in moves the link into the Kovra app, so another app that used it stops connecting.",
    cabinet: "Open my account",
    altSign: "The sign-in screen of the Kovra app with the field for the code.",
    knowH: "Good to know",
    windows: "The Windows file is not code-signed yet, so Windows may show “Windows protected your PC”. Choose “More info”, then “Run anyway”.",
    linux: "Install the .deb from its folder with: sudo apt install ./{deb}",
    iphone: "Install TestFlight from the App Store first, then open our link on the same device.",
    updatesH: "Updates",
    updates: "The app does not update itself on computers yet. New versions appear on this page.",
    routerH: "Router",
    router: "Kovra also runs on an OpenWrt router and then covers every device at home. It needs the router plan.",
    routerLink: "What fits and how to install",
    androidH: "Android and TV",
    android: "Our app is not out for Android yet. Your Kovra link works in Happ on Android and TV:",
    guide: "setup guide",
    sums: "SHA-256 checksums of the files",
    noAccount: "No account yet?",
    register: "Create an account",
    pricing: "Pricing",
  },
  ru: {
    title: "Приложение Kovra",
    intro: "Наше приложение для iPhone, iPad, Mac, Windows и Linux. Вход по короткому коду, ссылку копировать не нужно.",
    get: { iphone: "Открыть в TestFlight", mac: "Скачать для Mac", windows: "Скачать для Windows", linux: "Скачать для Linux" },
    all: "Все загрузки",
    other: "Другой файл:",
    altHome: "Приложение Kovra на компьютере и на телефоне: соединение включено, на экране слово «Защищено» и страна.",
    getH: "Скачать",
    systems: { iphone: "iPhone и iPad", mac: "Mac", windows: "Windows", linux: "Linux" },
    yours: "Ваше устройство",
    builds: {
      iphone: { name: "TestFlight", note: "Бесплатное приложение Apple для пробных версий" },
      "mac-arm": { name: "Apple silicon", note: "M1 и новее, macOS 12 и выше" },
      "mac-intel": { name: "Intel", note: "Mac с процессором Intel, macOS 12 и выше" },
      "win-x64": { name: "Windows 10 и 11", note: "Большинство компьютеров, 64 бита" },
      "win-arm": { name: "Windows на ARM", note: "Windows 11 на Snapdragon и других процессорах ARM" },
      "linux-deb": { name: "Debian и Ubuntu", note: "Debian 12, Ubuntu 22.04 и новее, x86_64" },
      "linux-appimage": { name: "Другие дистрибутивы", note: "AppImage, x86_64" },
    },
    lookH: "Что внутри",
    look: [
      { t: "Страны на одном табло", b: "Выберите страну сами или доверьте это WataFast: он выбирает её сам и помнит, что сработало в вашей сети." },
      { t: "Одно движение", b: "Сдвиньте ползунок, чтобы включить Kovra, и верните его, чтобы выключить." },
      { t: "Ваш язык и оформление", b: "Приложение говорит на десяти языках и становится светлым или тёмным вместе с системой." },
    ],
    altLocations: "Список стран в приложении Kovra, рядом с каждой код города.",
    signH: "Как войти",
    sign: [
      "Установите приложение и откройте его.",
      "В кабинете откройте меню своего устройства и выберите «Код для приложения».",
      "Введите код в приложении, в поле «Код для приложения». Он срабатывает один раз и действует десять минут.",
    ],
    signNote: "Одна ссылка работает на одном устройстве. Вход переносит её в приложение Kovra: другое приложение, где она была, перестанет подключаться.",
    cabinet: "Открыть кабинет",
    altSign: "Экран входа приложения Kovra с полем для кода.",
    knowH: "Полезно знать",
    windows: "У файла для Windows пока нет цифровой подписи, поэтому может появиться окно «Система Windows защитила ваш компьютер». Нажмите «Подробнее», затем «Выполнить в любом случае».",
    linux: "Пакет .deb ставится из его папки командой: sudo apt install ./{deb}",
    iphone: "Сначала установите TestFlight из App Store, потом откройте нашу ссылку на том же устройстве.",
    updatesH: "Обновления",
    updates: "На компьютерах приложение пока не обновляется само. Новые версии появляются на этой странице.",
    routerH: "Роутер",
    router: "Kovra работает и на роутере с OpenWrt: тогда через неё идут все устройства дома. Нужен тариф роутера.",
    routerLink: "Что подойдёт и как установить",
    androidH: "Android и ТВ",
    android: "Для Android нашего приложения пока нет. Ссылка Kovra работает на Android и ТВ в Happ:",
    guide: "инструкция",
    sums: "Контрольные суммы SHA-256",
    noAccount: "Ещё нет аккаунта?",
    register: "Создать аккаунт",
    pricing: "Цены",
  },
  es: {
    title: "La app Kovra",
    intro: "Nuestra propia app para iPhone, iPad, Mac, Windows y Linux. Inicias sesión con un código corto, sin copiar ningún enlace.",
    get: { iphone: "Abrir en TestFlight", mac: "Descargar para Mac", windows: "Descargar para Windows", linux: "Descargar para Linux" },
    all: "Todas las descargas",
    other: "Otro archivo:",
    altHome: "La app Kovra en un ordenador y en un teléfono, conectada y con el país debajo.",
    getH: "Descarga la app",
    systems: { iphone: "iPhone y iPad", mac: "Mac", windows: "Windows", linux: "Linux" },
    yours: "Tu dispositivo",
    builds: {
      iphone: { name: "TestFlight", note: "La app gratuita de Apple para versiones de prueba" },
      "mac-arm": { name: "Apple silicon", note: "M1 y posteriores, macOS 12 o superior" },
      "mac-intel": { name: "Intel", note: "Mac con procesador Intel, macOS 12 o superior" },
      "win-x64": { name: "Windows 10 y 11", note: "La mayoría de los ordenadores, 64 bits" },
      "win-arm": { name: "Windows en ARM", note: "Windows 11 con Snapdragon y otros procesadores ARM" },
      "linux-deb": { name: "Debian y Ubuntu", note: "Debian 12, Ubuntu 22.04 y posteriores, x86_64" },
      "linux-appimage": { name: "Otras distribuciones", note: "AppImage, x86_64" },
    },
    lookH: "Dentro de la app",
    look: [
      { t: "Los países en un solo panel", b: "Elige uno a mano o déjaselo a WataFast: elige el país y recuerda lo que funcionó en tu red." },
      { t: "Un solo gesto", b: "Desliza para activar Kovra y desliza de vuelta para desactivarla." },
      { t: "Tu idioma y tu tema", b: "La app habla diez idiomas y sigue el aspecto claro u oscuro de tu sistema." },
    ],
    altLocations: "La lista de países de la app Kovra, cada uno con el código de su ciudad.",
    signH: "Cómo iniciar sesión",
    sign: [
      "Instala la app y ábrela.",
      "En tu cuenta, abre el menú de tu dispositivo y elige «Código para la app».",
      "Introduce el código en la app, en el campo «Código para la app». Funciona una vez, durante diez minutos.",
    ],
    signNote: "Un enlace sirve para un dispositivo. Al iniciar sesión, el enlace pasa a la app Kovra y otra app que lo usara dejará de conectarse.",
    cabinet: "Abrir mi cuenta",
    altSign: "La pantalla de inicio de sesión de la app Kovra con el campo del código.",
    knowH: "Conviene saber",
    windows: "El archivo para Windows aún no tiene firma digital, así que Windows puede mostrar un aviso de SmartScreen. Elige «Más información» y luego «Ejecutar de todas formas».",
    linux: "Instala el .deb desde su carpeta con: sudo apt install ./{deb}",
    iphone: "Instala primero TestFlight desde el App Store y abre después nuestro enlace en el mismo dispositivo.",
    updatesH: "Actualizaciones",
    updates: "En ordenadores la app aún no se actualiza sola. Las versiones nuevas aparecen en esta página.",
    routerH: "Router",
    router: "Kovra también funciona en un router con OpenWrt y entonces cubre todos los dispositivos de casa. Hace falta el plan del router.",
    routerLink: "Qué router sirve y cómo instalarla",
    androidH: "Android y TV",
    android: "Nuestra app aún no está disponible para Android. Tu enlace de Kovra funciona en Happ en Android y TV:",
    guide: "guía de configuración",
    sums: "Sumas SHA-256 de los archivos",
    noAccount: "¿Aún no tienes cuenta?",
    register: "Crear cuenta",
    pricing: "Precios",
  },
  de: {
    title: "Die Kovra-App",
    intro: "Unsere eigene App für iPhone, iPad, Mac, Windows und Linux. Du meldest dich mit einem kurzen Code an, ohne einen Link zu kopieren.",
    get: { iphone: "In TestFlight öffnen", mac: "Für Mac laden", windows: "Für Windows laden", linux: "Für Linux laden" },
    all: "Alle Downloads",
    other: "Andere Datei:",
    altHome: "Die Kovra-App auf einem Computer und einem Telefon, verbunden und mit dem Land darunter.",
    getH: "App herunterladen",
    systems: { iphone: "iPhone und iPad", mac: "Mac", windows: "Windows", linux: "Linux" },
    yours: "Dein Gerät",
    builds: {
      iphone: { name: "TestFlight", note: "Apples kostenlose App für Testversionen" },
      "mac-arm": { name: "Apple Chip", note: "M1 und neuer, ab macOS 12" },
      "mac-intel": { name: "Intel", note: "Mac mit Intel-Prozessor, ab macOS 12" },
      "win-x64": { name: "Windows 10 und 11", note: "Die meisten Computer, 64 Bit" },
      "win-arm": { name: "Windows auf ARM", note: "Windows 11 mit Snapdragon und anderen ARM-Prozessoren" },
      "linux-deb": { name: "Debian und Ubuntu", note: "Debian 12, Ubuntu 22.04 und neuer, x86_64" },
      "linux-appimage": { name: "Andere Distributionen", note: "AppImage, x86_64" },
    },
    lookH: "In der App",
    look: [
      { t: "Alle Länder auf einer Tafel", b: "Wähle selbst oder überlass es WataFast: Es wählt das Land und merkt sich, was in deinem Netz funktioniert hat." },
      { t: "Eine Bewegung", b: "Schieben schaltet Kovra ein, zurückschieben schaltet es aus." },
      { t: "Deine Sprache, dein Design", b: "Die App spricht zehn Sprachen und wird mit deinem System hell oder dunkel." },
    ],
    altLocations: "Die Länderliste der Kovra-App, neben jedem Land ein Städtecode.",
    signH: "So meldest du dich an",
    sign: [
      "Installiere die App und öffne sie.",
      "Öffne in deinem Konto das Menü deines Geräts und wähle „Code für die App“.",
      "Gib den Code in der App in das Feld „Code für die App“ ein. Er gilt einmal und zehn Minuten lang.",
    ],
    signNote: "Ein Link gilt für ein Gerät. Die Anmeldung verschiebt den Link in die Kovra-App, eine andere App mit diesem Link verbindet sich dann nicht mehr.",
    cabinet: "Mein Konto öffnen",
    altSign: "Der Anmeldebildschirm der Kovra-App mit dem Feld für den Code.",
    knowH: "Gut zu wissen",
    windows: "Die Windows-Datei ist noch nicht digital signiert, daher zeigt Windows eventuell „Der Computer wurde durch Windows geschützt“. Wähle „Weitere Informationen“ und dann „Trotzdem ausführen“.",
    linux: "Installiere das .deb aus seinem Ordner mit: sudo apt install ./{deb}",
    iphone: "Installiere zuerst TestFlight aus dem App Store und öffne dann unseren Link auf demselben Gerät.",
    updatesH: "Updates",
    updates: "Auf Computern aktualisiert sich die App noch nicht selbst. Neue Versionen erscheinen auf dieser Seite.",
    routerH: "Router",
    router: "Kovra läuft auch auf einem Router mit OpenWrt und deckt dann alle Geräte zu Hause ab. Dafür brauchst du den Router-Tarif.",
    routerLink: "Was passt und wie du sie installierst",
    androidH: "Android und TV",
    android: "Für Android gibt es unsere App noch nicht. Dein Kovra-Link funktioniert auf Android und TV in Happ:",
    guide: "Anleitung",
    sums: "SHA-256-Prüfsummen der Dateien",
    noAccount: "Noch kein Konto?",
    register: "Konto erstellen",
    pricing: "Preise",
  },
  fr: {
    title: "L’app Kovra",
    intro: "Notre propre app pour iPhone, iPad, Mac, Windows et Linux. Vous vous connectez avec un code court, sans copier de lien.",
    get: { iphone: "Ouvrir dans TestFlight", mac: "Télécharger pour Mac", windows: "Télécharger pour Windows", linux: "Télécharger pour Linux" },
    all: "Tous les téléchargements",
    other: "Autre fichier :",
    altHome: "L’app Kovra sur un ordinateur et sur un téléphone, connectée, avec le pays en dessous.",
    getH: "Télécharger l’app",
    systems: { iphone: "iPhone et iPad", mac: "Mac", windows: "Windows", linux: "Linux" },
    yours: "Votre appareil",
    builds: {
      iphone: { name: "TestFlight", note: "L’app gratuite d’Apple pour les versions de test" },
      "mac-arm": { name: "Puce Apple", note: "M1 et plus récent, macOS 12 ou version ultérieure" },
      "mac-intel": { name: "Intel", note: "Mac avec processeur Intel, macOS 12 ou version ultérieure" },
      "win-x64": { name: "Windows 10 et 11", note: "La plupart des ordinateurs, 64 bits" },
      "win-arm": { name: "Windows sur ARM", note: "Windows 11 avec Snapdragon et autres processeurs ARM" },
      "linux-deb": { name: "Debian et Ubuntu", note: "Debian 12, Ubuntu 22.04 et plus récent, x86_64" },
      "linux-appimage": { name: "Autres distributions", note: "AppImage, x86_64" },
    },
    lookH: "Dans l’app",
    look: [
      { t: "Les pays sur un seul tableau", b: "Choisissez vous-même ou laissez faire WataFast : il choisit le pays et se souvient de ce qui a fonctionné sur votre réseau." },
      { t: "Un seul geste", b: "Faites glisser pour activer Kovra, et dans l’autre sens pour la désactiver." },
      { t: "Votre langue, votre thème", b: "L’app parle dix langues et suit l’apparence claire ou sombre de votre système." },
    ],
    altLocations: "La liste des pays dans l’app Kovra, chacun avec le code de sa ville.",
    signH: "Comment se connecter",
    sign: [
      "Installez l’app et ouvrez-la.",
      "Dans votre compte, ouvrez le menu de votre appareil et choisissez « Code pour l’app ».",
      "Saisissez le code dans l’app, dans le champ « Code pour l’application ». Il fonctionne une fois, pendant dix minutes.",
    ],
    signNote: "Un lien sert à un seul appareil. La connexion transfère le lien vers l’app Kovra : une autre app qui l’utilisait ne se connectera plus.",
    cabinet: "Ouvrir mon compte",
    altSign: "L’écran de connexion de l’app Kovra avec le champ du code.",
    knowH: "Bon à savoir",
    windows: "Le fichier Windows n’est pas encore signé, Windows peut donc afficher « Windows a protégé votre ordinateur ». Choisissez « Informations complémentaires », puis « Exécuter quand même ».",
    linux: "Installez le .deb depuis son dossier avec : sudo apt install ./{deb}",
    iphone: "Installez d’abord TestFlight depuis l’App Store, puis ouvrez notre lien sur le même appareil.",
    updatesH: "Mises à jour",
    updates: "Sur ordinateur, l’app ne se met pas encore à jour toute seule. Les nouvelles versions paraissent sur cette page.",
    routerH: "Routeur",
    router: "Kovra fonctionne aussi sur un routeur OpenWrt et couvre alors tous les appareils de la maison. Il faut la formule routeur.",
    routerLink: "Quel routeur convient et comment l’installer",
    androidH: "Android et TV",
    android: "Notre app n’est pas encore disponible pour Android. Votre lien Kovra fonctionne dans Happ sur Android et TV :",
    guide: "guide d’installation",
    sums: "Sommes SHA-256 des fichiers",
    noAccount: "Pas encore de compte ?",
    register: "Créer un compte",
    pricing: "Tarifs",
  },
};
