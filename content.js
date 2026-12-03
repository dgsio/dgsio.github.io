window.DGS = {
  build: "1.5 (374)",
  modeGroups: [
    { title: "Сюжетные кампании", modes: [
      ["Тень Чернобыля", "Начни на Кордоне и пройди историю Меченого. Выполняй сюжетные задания, торгуй и открывай переходы между локациями."],
      ["Зов Припяти", "Отправляйся на Затон и выполняй задания Скадовска."],
      ["Чистое небо", "Начни отдельную историю на Болотах."]
    ] },
    { title: "Вылазки", modes: [
      ["Выживание", "Выбери карту и фракцию. Пополняй припасы между волнами и удерживай отряд в живых."],
      ["Свободная экспедиция", "Выбери точку старта и сам решай, куда отправиться дальше."]
    ] },
    { title: "Борьба за территории", modes: [
      ["Война группировок", "Примкни к фракции, нанимай бойцов и выполняй задания своей стороны."],
      ["Захват Зоны", "Расширяй территорию группировки, захватывая и удерживая точки."],
      ["Все против всех", "Удерживай базы и сохраняй отряды в борьбе за контроль над локациями."]
    ] },
    { title: "Другие режимы", modes: [
      ["Онлайн", "Сетевые матчи в тестовом режиме.", "Тестовый режим"],
      ["Всё или ничего", "Сценарий захвата Залесья. Ранее созданные сохранения остаются на диске.", "Временно отключён"]
    ] }
  ],
  gallery: [
    {
      "title": "Кордон · Тень Чернобыля",
      "alt": "Вид сверху на деревню новичков, отряд Меченого и ближайшие аномалии",
      "src": "assets/gallery/cordon.webp",
      "thumb": "assets/gallery/cordon-small.webp"
    },
    {
      "title": "Карта Кордона в КПК",
      "alt": "Карта с дорогами, отрядом, точками интереса и переходами",
      "src": "assets/gallery/pda-map.webp",
      "thumb": "assets/gallery/pda-map-small.webp"
    },
    {
      "title": "Снаряжение и рюкзак отряда",
      "alt": "Оружие, броня, детектор и припасы в рюкзаке бойца",
      "src": "assets/gallery/inventory.webp",
      "thumb": "assets/gallery/inventory-small.webp"
    },
    {
      "title": "Торговля у Сидоровича",
      "alt": "Ассортимент Сидоровича и предметы в рюкзаке игрока",
      "src": "assets/gallery/trade.webp",
      "thumb": "assets/gallery/trade-small.webp"
    },
    {
      "title": "КПК Меченого",
      "alt": "Активное задание кампании Меченого с описанием и целью",
      "src": "assets/gallery/pda-story.webp",
      "thumb": "assets/gallery/pda-story-small.webp"
    },
    {
      "title": "Малая Зона · История Скифа",
      "alt": "Отряд Скифа на Малой Зоне и индикаторы состояния",
      "src": "assets/gallery/skif.webp",
      "thumb": "assets/gallery/skif-small.webp"
    },
    {
      "title": "Рюкзак Скифа",
      "alt": "Запасы и экипировка Скифа с показателями веса",
      "src": "assets/gallery/skif-gear.webp",
      "thumb": "assets/gallery/skif-gear-small.webp"
    },
    {
      "title": "Новые земли · Начало кампании",
      "alt": "Деревня новичков, HUD дополнения и диалог с Талью",
      "src": "assets/gallery/new-lands.webp",
      "thumb": "assets/gallery/new-lands-small.webp"
    },
    {
      "title": "Затон · Зов Припяти",
      "alt": "Местность у Скадовска и интерфейс полевого отряда",
      "src": "assets/gallery/zaton.webp",
      "thumb": "assets/gallery/zaton-small.webp"
    },
    {
      "title": "Агропром · Выживание",
      "alt": "Дневная карта Агропрома с базой и отрядом в выживании",
      "src": "assets/gallery/survival.webp",
      "thumb": "assets/gallery/survival-small.webp"
    },
    {
      "title": "Свалка · Захват Зоны",
      "alt": "Точки и границы контроля на Свалке в режиме захвата",
      "src": "assets/gallery/conquest.webp",
      "thumb": "assets/gallery/conquest-small.webp"
    },
    {
      "title": "Агропром · Война группировок",
      "alt": "Поле отряда и точки фракций на Агропроме",
      "src": "assets/gallery/faction-war.webp",
      "thumb": "assets/gallery/faction-war-small.webp"
    },
    {
      "title": "Болота · Чистое небо",
      "alt": "Начало сценария на Болотах",
      "src": "assets/gallery/swamps.webp",
      "thumb": "assets/gallery/swamps-small.webp"
    },
    {
      "title": "Меню DLC «Новые земли»",
      "alt": "Вход в кампанию и вкладки режимов дополнения",
      "src": "assets/gallery/new-lands-menu.webp",
      "thumb": "assets/gallery/new-lands-menu-small.webp"
    },
    {
      "title": "Меню DLC «История Скифа»",
      "alt": "Вход в кампанию Скифа и пункт «Захват Зоны»",
      "src": "assets/gallery/skif-menu.webp",
      "thumb": "assets/gallery/skif-menu-small.webp"
    }
  ],
  hero: {"src": "assets/gallery/survival.webp", "title": "Агропром · Выживание"},
  dlcArt: {"dlc-lands": "assets/gallery/new-lands.webp", "dlc-skif": "assets/gallery/skif.webp"},
  requirements: [
    ["Android", "Android 7.0 (API 24) или новее. Архитектура ARM64. Это требования пакета. Минимальный объём памяти и производительность на устройствах пока не заявлены."],
    ["Windows", "Сборка для Windows x64. Проверенных минимальных требований к версии Windows, видеокарте и оперативной памяти пока нет."]
  ],
  history: [
    ["1.5 (374)", "2026-12-03", "Настроили запасы и ассортимент боеприпасов по режимам и количество патронов, которое торговля предлагает при покупке."],
    ["1.5 (373)", "2026-12-03", "Укрепили восстановление обновлений и проверку совместимости патчей. В меню видны базовая и текущая сборки."],
    ["1.5 (372)", "2026-12-02", "Подготовили накопительный патч от сборки 370 и отдельный патч для базы 371."],
    ["1.5 (371)", "2026-12-02", "Проверили частичное обновление и откат через меню «Обновления»."]
  ],
  downloads: [
    { title: "Android APK", action: "Скачать Android APK", version: "1.5 (374)", bytes: 772197956, date: "2026-12-03", url: "https://github.com/viktor005675600-ops/dgs-releases/releases/download/v1.5.374/DGS_1_5_374_Android.apk" },
    { title: "Windows x64", action: "Скачать Windows-версию", version: "1.5 (374)", bytes: 615995143, date: "2026-12-03", url: "https://github.com/viktor005675600-ops/dgs-releases/releases/download/v1.5.374/DGS_1_5_374_Windows_x64.zip", note: "DGS.exe без подписи Authenticode. Windows может показать предупреждение о неизвестном издателе." }
  ],
  checksumsUrl: "https://github.com/viktor005675600-ops/dgs-releases/releases/download/v1.5.374/SHA256SUMS.txt",
  archive: [
    { title: "Накопительный патч 370 → 372", date: "2026-12-02", bytes: 479006, note: "Для полной базы 370." },
    { title: "Патч 371 → 372", date: "2026-12-02", bytes: 42085, note: "Для полной базы 371." }
  ],
  telegramUrl: null,
  reportEndpoint: null
};
