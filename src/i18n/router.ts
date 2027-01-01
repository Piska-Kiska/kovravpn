// src/i18n/router.ts
//
// The page of Kovra for OpenWrt routers (/router), in all five site
// languages. Files and commands come from src/lib/kovra-router.ts.
//
// Kovra's own page on the router speaks Russian and English, so its buttons
// are quoted in Russian in `ru` and in English in the rest. The cabinet's
// device is quoted as src/lib/dash-i18n.ts has it (`dev_router`).
// `{menu}` is the place in the router's menu, the same in every language.
//
// No imports but types: tests load this file under plain Node type stripping.

import type { Lang } from "./dict";

export const ROUTER_MENU = "Services - Kovra";

export interface RouterDoc {
  readonly title: string;
  readonly intro: string;
  readonly toInstall: string;
  readonly toPlan: string;
  /** The router plan's prices: {m1}, {m6} and {m12} are the sums. */
  readonly price: string;
  /** Stands in place of the prices while the plan is not on sale. */
  readonly saleOff: string;
  /** What the picture of the router's page shows. */
  readonly alt: string;
  readonly fitH: string;
  readonly fit: readonly { readonly t: string; readonly b: string }[];
  readonly checkT: string;
  /** The same while the plan is not on sale. */
  readonly checkOffT: string;
  readonly checkB: string;
  readonly installH: string;
  readonly addT: string;
  readonly addB: string;
  /** The same while the plan is not on sale: for who has paid already. */
  readonly addOffB: string;
  readonly sshT: string;
  readonly sshB: string;
  readonly runT: string;
  readonly runB: string;
  readonly codeT: string;
  readonly codeB: string;
  readonly onT: string;
  readonly onB: string;
  readonly cabinet: string;
  readonly copy: string;
  readonly copied: string;
  readonly copyFailed: string;
  readonly knowH: string;
  readonly know: readonly { readonly t: string; readonly b: string }[];
  readonly removeT: string;
  readonly removeB: string;
  readonly filesT: string;
  readonly filesB: string;
  readonly sums: string;
  readonly support: string;
  readonly noAccount: string;
  readonly register: string;
  readonly pricing: string;
}

export const ROUTER: Readonly<Record<Lang, RouterDoc>> = {
  en: {
    title: "Kovra on your router",
    intro: "Install Kovra on an OpenWrt router and the whole home network goes through it. Nothing to install on the TV, the console or the phones at home.",
    toInstall: "How to install",
    toPlan: "See the plan",
    price: "The router plan: {m1} for 1 month, {m6} for 6 months, {m12} for 12 months. Paid once, nothing renews by itself.",
    saleOff: "The router plan is not on sale right now. Routers already paid for keep working.",
    alt: "Kovra's page on the router: connected, with the country, the list of countries and the button that turns it off.",
    fitH: "Will it run on your router",
    fit: [
      { t: "System", b: "OpenWrt 24.10 or newer. The maker's own firmware will not do, and neither will Keenetic." },
      { t: "Processor", b: "64-bit: ARM64 or x86-64. Routers on MIPS and 32-bit ARM are not supported yet." },
      { t: "Free space", b: "About 16 MB in the router's own storage." },
    ],
    checkT: "Check before you pay",
    checkOffT: "Check your router",
    checkB: "Run this on the router. You need version 24.10 or higher, aarch64 or x86_64, and at least 16 MB in the Available column.",
    installH: "How to install",
    addT: "Add the router in your account",
    addB: "Buy the router plan, then add a device and choose “Router”.",
    addOffB: "If the router plan is already paid, add a device and choose “Router”.",
    sshT: "Connect to the router",
    sshB: "On a computer at home open a terminal and run this. The address and the password are those of your router's page.",
    runT: "Run one command there",
    runB: "It picks the files for your processor, checks them and installs them. If the router does not fit, it says why and changes nothing.",
    codeT: "Enter the code",
    codeB: "Take a code in your account. On the router's page sign in again, open {menu}, enter the code and press “Sign in”. It works once, for ten minutes.",
    onT: "Turn it on",
    onB: "Choose a country or leave “Auto”, then press “Turn on”.",
    cabinet: "Open my account",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Could not copy. Select the text by hand.",
    knowH: "Good to know",
    know: [
      { t: "Where we tried it", b: "On OpenWrt 24.10.8 and 25.12.7 for ARM64 in virtual machines, not on a physical router yet. On x86-64 we only checked that the programs start. The speed depends on the router's processor. If something goes wrong on your model, write to us." },
      { t: "What goes through Kovra", b: "Every device of the home network, by cable and by Wi-Fi. A guest network keeps going out directly." },
      { t: "If Kovra cannot connect", b: "After 45 seconds the home goes back to the ordinary internet. It also does for a few seconds while the router starts. With “Strict mode” on there is no internet without Kovra." },
      { t: "Ping", b: "While Kovra is on, ping from home devices to the internet gets no answer. Ordinary connections, TCP and UDP, go through." },
      { t: "Updates", b: "Kovra on the router does not update itself. Run the same command again: the sign-in and the settings stay." },
      { t: "Firmware upgrades", b: "An upgrade of OpenWrt removes Kovra, and the internet goes out directly, with “Strict mode” too, until you run the command again. The sign-in stays." },
    ],
    removeT: "Removing it",
    removeB: "The first line is for OpenWrt 24.10, the second for 25.12. The sign-in and the rules go with the packages.",
    filesT: "Files",
    filesB: "To install by hand, put install.sh, SHA256SUMS and the two packages for your router in one folder and run sh install.sh there.",
    sums: "SHA-256 checksums of the files",
    support: "Write to support",
    noAccount: "No account yet?",
    register: "Create an account",
    pricing: "Pricing",
  },
  ru: {
    title: "Kovra на роутере",
    intro: "Установите Kovra на роутер с OpenWrt, и вся домашняя сеть пойдёт через неё. На телевизор, приставку и телефоны дома ничего ставить не нужно.",
    toInstall: "Как установить",
    toPlan: "Посмотреть тариф",
    price: "Тариф для роутера: {m1} за 1 месяц, {m6} за 6 месяцев, {m12} за 12 месяцев. Платёж разовый, сам ничего не продлевается.",
    saleOff: "Тариф для роутера сейчас не продаётся. Уже оплаченные роутеры работают как обычно.",
    alt: "Страница Kovra на роутере: соединение включено, видны страна, список стран и кнопка выключения.",
    fitH: "Подойдёт ли ваш роутер",
    fit: [
      { t: "Система", b: "OpenWrt 24.10 или новее. Заводская прошивка не подойдёт, Keenetic тоже." },
      { t: "Процессор", b: "64-битный: ARM64 или x86-64. Роутеры на MIPS и 32-битных ARM пока не поддерживаются." },
      { t: "Свободное место", b: "Около 16 МБ в памяти самого роутера." },
    ],
    checkT: "Проверьте до оплаты",
    checkOffT: "Проверьте роутер",
    checkB: "Выполните это на роутере. Нужны версия 24.10 или выше, aarch64 или x86_64 и не меньше 16 МБ в столбце Available.",
    installH: "Как установить",
    addT: "Добавьте роутер в кабинете",
    addB: "Купите тариф для роутера, затем добавьте устройство и выберите «Роутер».",
    addOffB: "Если тариф для роутера уже оплачен, добавьте устройство и выберите «Роутер».",
    sshT: "Подключитесь к роутеру",
    sshB: "На компьютере дома откройте терминал и выполните команду. Адрес и пароль те же, что у страницы роутера.",
    runT: "Выполните там одну команду",
    runB: "Она сама выберет файлы под ваш процессор, проверит их и установит. Если роутер не подходит, она скажет почему и ничего не изменит.",
    codeT: "Введите код",
    codeB: "Возьмите код в кабинете. На странице роутера войдите заново, откройте {menu}, введите код и нажмите «Войти». Он срабатывает один раз и действует десять минут.",
    onT: "Включите",
    onB: "Выберите страну или оставьте «Авто» и нажмите «Включить».",
    cabinet: "Открыть кабинет",
    copy: "Скопировать",
    copied: "Скопировано",
    copyFailed: "Не удалось скопировать. Выделите текст вручную.",
    knowH: "Полезно знать",
    know: [
      { t: "Где мы проверяли", b: "На OpenWrt 24.10.8 и 25.12.7 для ARM64 в виртуальных машинах, на настоящем роутере пока нет. На x86-64 проверили только запуск программ. Скорость зависит от процессора роутера. Если на вашей модели что-то пойдёт не так, напишите нам." },
      { t: "Что идёт через Kovra", b: "Все устройства домашней сети, по кабелю и по Wi-Fi. Гостевая сеть выходит в интернет напрямую." },
      { t: "Если Kovra не может подключиться", b: "Через 45 секунд дом возвращается к обычному интернету. Так же бывает несколько секунд при запуске роутера. Со «Строгим режимом» интернета без Kovra не будет." },
      { t: "Ping", b: "Пока Kovra включена, ping с домашних устройств в интернет остаётся без ответа. Обычные соединения, TCP и UDP, проходят." },
      { t: "Обновления", b: "На роутере Kovra сама не обновляется. Выполните ту же команду ещё раз: вход и настройки сохранятся." },
      { t: "Обновление прошивки", b: "Обновление OpenWrt удаляет Kovra, и интернет идёт напрямую, в том числе со «Строгим режимом», пока вы не выполните команду снова. Вход сохраняется." },
    ],
    removeT: "Как удалить",
    removeB: "Первая строка для OpenWrt 24.10, вторая для 25.12. Вместе с пакетами уходят вход и правила.",
    filesT: "Файлы",
    filesB: "Чтобы установить вручную, положите install.sh, SHA256SUMS и два пакета для вашего роутера в одну папку и выполните там sh install.sh.",
    sums: "Контрольные суммы SHA-256",
    support: "Написать в поддержку",
    noAccount: "Ещё нет аккаунта?",
    register: "Создать аккаунт",
    pricing: "Тарифы",
  },
  es: {
    title: "Kovra en tu router",
    intro: "Instala Kovra en un router con OpenWrt y toda la red de casa pasará por ella. No hay que instalar nada en la tele, la consola ni los móviles de casa.",
    toInstall: "Cómo instalar",
    toPlan: "Ver el plan",
    price: "El plan para router: {m1} por 1 mes, {m6} por 6 meses, {m12} por 12 meses. Un solo pago, nada se renueva solo.",
    saleOff: "El plan para router no está a la venta en este momento. Los routers ya pagados siguen funcionando.",
    alt: "La página de Kovra en el router: conectada, con el país, la lista de países y el botón para apagarla.",
    fitH: "¿Sirve para tu router?",
    fit: [
      { t: "Sistema", b: "OpenWrt 24.10 o posterior. El firmware del fabricante no sirve, y Keenetic tampoco." },
      { t: "Procesador", b: "De 64 bits: ARM64 o x86-64. Los routers con MIPS o ARM de 32 bits aún no son compatibles." },
      { t: "Espacio libre", b: "Unos 16 MB en la memoria del propio router." },
    ],
    checkT: "Compruébalo antes de pagar",
    checkOffT: "Comprueba tu router",
    checkB: "Ejecuta esto en el router. Necesitas la versión 24.10 o superior, aarch64 o x86_64, y al menos 16 MB en la columna Available.",
    installH: "Cómo instalar",
    addT: "Añade el router en tu cuenta",
    addB: "Compra el plan para router, luego añade un dispositivo y elige «Router».",
    addOffB: "Si el plan para router ya está pagado, añade un dispositivo y elige «Router».",
    sshT: "Conéctate al router",
    sshB: "En un ordenador de casa abre una terminal y ejecuta esto. La dirección y la contraseña son las de la página de tu router.",
    runT: "Ejecuta allí un solo comando",
    runB: "Elige los archivos para tu procesador, los comprueba y los instala. Si el router no sirve, dice por qué y no cambia nada.",
    codeT: "Escribe el código",
    codeB: "Pide un código en tu cuenta. En la página del router vuelve a iniciar sesión, abre {menu}, escribe el código y pulsa «Sign in». Funciona una sola vez, durante diez minutos.",
    onT: "Actívala",
    onB: "Elige un país o deja «Auto» y pulsa «Turn on».",
    cabinet: "Abrir mi cuenta",
    copy: "Copiar",
    copied: "Copiado",
    copyFailed: "No se pudo copiar. Selecciona el texto a mano.",
    knowH: "Conviene saber",
    know: [
      { t: "Dónde la probamos", b: "En OpenWrt 24.10.8 y 25.12.7 para ARM64 en máquinas virtuales, todavía no en un router físico. En x86-64 solo comprobamos que los programas arrancan. La velocidad depende del procesador del router. Si algo falla en tu modelo, escríbenos." },
      { t: "Qué pasa por Kovra", b: "Todos los dispositivos de la red de casa, por cable y por Wi-Fi. La red de invitados sigue saliendo directamente." },
      { t: "Si Kovra no puede conectarse", b: "A los 45 segundos la casa vuelve al internet normal. También ocurre unos segundos mientras arranca el router. Con «Strict mode» no hay internet sin Kovra." },
      { t: "Ping", b: "Con Kovra activada, el ping desde los dispositivos de casa a internet no recibe respuesta. Las conexiones normales, TCP y UDP, pasan." },
      { t: "Actualizaciones", b: "En el router Kovra no se actualiza sola. Ejecuta el mismo comando otra vez: la sesión y los ajustes se conservan." },
      { t: "Cambio de firmware", b: "Al actualizar OpenWrt se elimina Kovra e internet sale directamente, también con «Strict mode», hasta que vuelvas a ejecutar el comando. La sesión se conserva." },
    ],
    removeT: "Cómo quitarla",
    removeB: "La primera línea es para OpenWrt 24.10, la segunda para 25.12. La sesión y las reglas se van con los paquetes.",
    filesT: "Archivos",
    filesB: "Para instalar a mano, pon install.sh, SHA256SUMS y los dos paquetes de tu router en una carpeta y ejecuta allí sh install.sh.",
    sums: "Sumas SHA-256 de los archivos",
    support: "Escribir a soporte",
    noAccount: "¿Aún no tienes cuenta?",
    register: "Crear una cuenta",
    pricing: "Precios",
  },
  de: {
    title: "Kovra auf deinem Router",
    intro: "Installiere Kovra auf einem Router mit OpenWrt, und das ganze Heimnetz läuft darüber. Auf Fernseher, Konsole und Handys zu Hause musst du nichts installieren.",
    toInstall: "So installierst du es",
    toPlan: "Tarif ansehen",
    price: "Der Router-Tarif: {m1} für 1 Monat, {m6} für 6 Monate, {m12} für 12 Monate. Eine Zahlung, nichts verlängert sich von selbst.",
    saleOff: "Der Router-Tarif wird gerade nicht verkauft. Bereits bezahlte Router laufen weiter.",
    alt: "Die Kovra-Seite auf dem Router: verbunden, mit dem Land, der Länderliste und der Schaltfläche zum Ausschalten.",
    fitH: "Passt es auf deinen Router?",
    fit: [
      { t: "System", b: "OpenWrt 24.10 oder neuer. Die Firmware des Herstellers reicht nicht, Keenetic auch nicht." },
      { t: "Prozessor", b: "64 Bit: ARM64 oder x86-64. Router mit MIPS oder 32-Bit-ARM werden noch nicht unterstützt." },
      { t: "Freier Speicher", b: "Etwa 16 MB im Speicher des Routers selbst." },
    ],
    checkT: "Prüfe es vor dem Bezahlen",
    checkOffT: "Prüfe deinen Router",
    checkB: "Führe das auf dem Router aus. Du brauchst Version 24.10 oder höher, aarch64 oder x86_64 und mindestens 16 MB in der Spalte Available.",
    installH: "So installierst du es",
    addT: "Router im Konto hinzufügen",
    addB: "Kaufe den Router-Tarif, füge dann ein Gerät hinzu und wähle „Router“.",
    addOffB: "Wenn der Router-Tarif schon bezahlt ist, füge ein Gerät hinzu und wähle „Router“.",
    sshT: "Mit dem Router verbinden",
    sshB: "Öffne an einem Computer zu Hause ein Terminal und führe das aus. Adresse und Passwort sind die der Router-Seite.",
    runT: "Dort einen Befehl ausführen",
    runB: "Er wählt die Dateien für deinen Prozessor, prüft und installiert sie. Passt der Router nicht, sagt er warum und ändert nichts.",
    codeT: "Code eingeben",
    codeB: "Hole dir einen Code in deinem Konto. Melde dich auf der Router-Seite neu an, öffne {menu}, gib den Code ein und drücke „Sign in“. Er gilt einmal, zehn Minuten lang.",
    onT: "Einschalten",
    onB: "Wähle ein Land oder lass „Auto“ stehen und drücke „Turn on“.",
    cabinet: "Mein Konto öffnen",
    copy: "Kopieren",
    copied: "Kopiert",
    copyFailed: "Kopieren nicht möglich. Markiere den Text von Hand.",
    knowH: "Gut zu wissen",
    know: [
      { t: "Wo wir es getestet haben", b: "Auf OpenWrt 24.10.8 und 25.12.7 für ARM64 in virtuellen Maschinen, noch nicht auf einem echten Router. Auf x86-64 haben wir nur geprüft, dass die Programme starten. Das Tempo hängt vom Prozessor des Routers ab. Wenn bei deinem Modell etwas nicht klappt, schreib uns." },
      { t: "Was über Kovra läuft", b: "Alle Geräte im Heimnetz, per Kabel und per WLAN. Ein Gastnetz geht weiter direkt ins Internet." },
      { t: "Wenn Kovra keine Verbindung bekommt", b: "Nach 45 Sekunden geht das Heimnetz wieder normal ins Internet. Das passiert auch für ein paar Sekunden, während der Router startet. Mit „Strict mode“ gibt es ohne Kovra kein Internet." },
      { t: "Ping", b: "Solange Kovra an ist, bekommt ein Ping von Geräten zu Hause ins Internet keine Antwort. Normale Verbindungen über TCP und UDP laufen." },
      { t: "Updates", b: "Auf dem Router aktualisiert sich Kovra nicht selbst. Führe denselben Befehl noch einmal aus: Anmeldung und Einstellungen bleiben." },
      { t: "Firmware-Upgrade", b: "Ein Upgrade von OpenWrt entfernt Kovra, und das Internet geht direkt hinaus, auch mit „Strict mode“, bis du den Befehl wieder ausführst. Die Anmeldung bleibt." },
    ],
    removeT: "Entfernen",
    removeB: "Die erste Zeile ist für OpenWrt 24.10, die zweite für 25.12. Anmeldung und Regeln verschwinden mit den Paketen.",
    filesT: "Dateien",
    filesB: "Für die Installation von Hand lege install.sh, SHA256SUMS und die zwei Pakete für deinen Router in einen Ordner und führe dort sh install.sh aus.",
    sums: "SHA-256-Prüfsummen der Dateien",
    support: "Support schreiben",
    noAccount: "Noch kein Konto?",
    register: "Konto erstellen",
    pricing: "Preise",
  },
  fr: {
    title: "Kovra sur votre routeur",
    intro: "Installez Kovra sur un routeur OpenWrt et tout le réseau de la maison passe par elle. Rien à installer sur la télé, la console ou les téléphones de la maison.",
    toInstall: "Comment installer",
    toPlan: "Voir le forfait",
    price: "Le forfait routeur : {m1} pour 1 mois, {m6} pour 6 mois, {m12} pour 12 mois. Un seul paiement, rien ne se renouvelle tout seul.",
    saleOff: "Le forfait routeur n’est pas en vente en ce moment. Les routeurs déjà payés continuent de fonctionner.",
    alt: "La page de Kovra sur le routeur : connectée, avec le pays, la liste des pays et le bouton pour l’arrêter.",
    fitH: "Votre routeur convient-il ?",
    fit: [
      { t: "Système", b: "OpenWrt 24.10 ou plus récent. Le micrologiciel du fabricant ne convient pas, Keenetic non plus." },
      { t: "Processeur", b: "64 bits : ARM64 ou x86-64. Les routeurs MIPS et ARM 32 bits ne sont pas encore pris en charge." },
      { t: "Espace libre", b: "Environ 16 Mo dans la mémoire du routeur lui-même." },
    ],
    checkT: "Vérifiez avant de payer",
    checkOffT: "Vérifiez votre routeur",
    checkB: "Lancez ceci sur le routeur. Il faut la version 24.10 ou supérieure, aarch64 ou x86_64, et au moins 16 Mo dans la colonne Available.",
    installH: "Comment installer",
    addT: "Ajoutez le routeur dans votre compte",
    addB: "Achetez le forfait routeur, puis ajoutez un appareil et choisissez « Routeur ».",
    addOffB: "Si le forfait routeur est déjà payé, ajoutez un appareil et choisissez « Routeur ».",
    sshT: "Connectez-vous au routeur",
    sshB: "Sur un ordinateur de la maison, ouvrez un terminal et lancez ceci. L’adresse et le mot de passe sont ceux de la page de votre routeur.",
    runT: "Lancez-y une seule commande",
    runB: "Elle choisit les fichiers pour votre processeur, les vérifie et les installe. Si le routeur ne convient pas, elle dit pourquoi et ne change rien.",
    codeT: "Saisissez le code",
    codeB: "Prenez un code dans votre compte. Sur la page du routeur, reconnectez-vous, ouvrez {menu}, saisissez le code et appuyez sur « Sign in ». Il sert une seule fois, pendant dix minutes.",
    onT: "Activez-la",
    onB: "Choisissez un pays ou laissez « Auto », puis appuyez sur « Turn on ».",
    cabinet: "Ouvrir mon compte",
    copy: "Copier",
    copied: "Copié",
    copyFailed: "Copie impossible. Sélectionnez le texte à la main.",
    knowH: "Bon à savoir",
    know: [
      { t: "Où nous l’avons essayée", b: "Sur OpenWrt 24.10.8 et 25.12.7 pour ARM64 dans des machines virtuelles, pas encore sur un routeur physique. Sur x86-64, nous avons seulement vérifié que les programmes démarrent. La vitesse dépend du processeur du routeur. Si quelque chose ne va pas sur votre modèle, écrivez-nous." },
      { t: "Ce qui passe par Kovra", b: "Tous les appareils du réseau de la maison, par câble et en Wi-Fi. Un réseau invité continue de sortir directement." },
      { t: "Si Kovra ne peut pas se connecter", b: "Au bout de 45 secondes, la maison revient à l’internet ordinaire. C’est aussi le cas quelques secondes pendant le démarrage du routeur. Avec « Strict mode », pas d’internet sans Kovra." },
      { t: "Ping", b: "Quand Kovra est activée, un ping des appareils de la maison vers internet reste sans réponse. Les connexions ordinaires, TCP et UDP, passent." },
      { t: "Mises à jour", b: "Sur le routeur, Kovra ne se met pas à jour seule. Relancez la même commande : la connexion au compte et les réglages restent." },
      { t: "Mise à niveau du système", b: "Une mise à niveau d’OpenWrt supprime Kovra et internet sort directement, même avec « Strict mode », jusqu’à ce que vous relanciez la commande. La connexion au compte reste." },
    ],
    removeT: "La retirer",
    removeB: "La première ligne est pour OpenWrt 24.10, la seconde pour 25.12. La connexion au compte et les règles partent avec les paquets.",
    filesT: "Fichiers",
    filesB: "Pour installer à la main, mettez install.sh, SHA256SUMS et les deux paquets de votre routeur dans un dossier et lancez-y sh install.sh.",
    sums: "Sommes SHA-256 des fichiers",
    support: "Écrire au support",
    noAccount: "Pas encore de compte ?",
    register: "Créer un compte",
    pricing: "Tarifs",
  },
};
