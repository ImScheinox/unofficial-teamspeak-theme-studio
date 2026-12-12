/* Replica elements and their real variables */
const EL = {
  windowbar: [
    'Fensterleiste',
    'Oberste Leiste (.tsv-window-bar).',
    ['--ts-new-header-bg', '--tsv-font-color', '--tsv-icon-base', '--tsv-tint']
  ],
  sidebar: [
    'Seitenleiste',
    'Verlauf von der Kopffarbe nach unten (.tsv-sidebar .tsv-body-background).',
    ['--ts-new-header-bg', '--tsv-side-bar-bg-gradient-bottom', '--tsv-font-color', '--tsv-font-subtitle-color']
  ],
  search: [
    'Suchen / Verbinden',
    'Such- und Adressfeld (.tsv-search-bar). Fokusrahmen in Tint.',
    ['--tsv-contrast-bg', '--tsv-font-subtitle-color', '--tsv-tint']
  ],
  subtitle: ['Zwischenüberschrift', 'Gedämpfter Text, z. B. Abschnittsnamen.', ['--tsv-font-subtitle-color']],
  sideitem: [
    'Ausgewählter Eintrag',
    'Markierung (.tsv-item-highlight).',
    ['--tsv-item-selection', '--tsv-font-color', '--tsv-contrast-bg']
  ],
  presence: [
    'Präsenz-Punkte',
    'Online, abwesend, bitte nicht stören, mit Rand in Hintergrundfarbe.',
    [
      '--presence-online',
      '--presence-away',
      '--presence-dnd',
      '--presence-outline-color',
      '--tsv-online-color',
      '--tsv-away-color',
      '--tsv-error-color'
    ]
  ],
  badge: ['Zähler', 'Anzahl ungelesener Einträge (.tsv-badge-count).', ['--tsv-tint']],
  sidefoot: [
    'Fuß der Seitenleiste',
    'Profil und Einstellungen, getrennt durch eine Linie.',
    ['--tsv-separation-border-color', '--tsv-font-color']
  ],
  tree: [
    'Server-Baum',
    'Hintergrund des Baums (.ts-server-tree-item-root).',
    ['--tsv-servertree-bg-gradient', '--tsv-main-bg-gradient-start', '--tsv-main-bg-gradient-end']
  ],
  serverheader: [
    'Server-Kopf',
    'Karte oben im Baum (.ts-server-header .tsv-view-banner).',
    [
      '--tsv-view-header-bg',
      '--tsv-server-header-gradient-start',
      '--tsv-server-header-gradient-end',
      '--tsv-contrast-bg',
      '--tsv-font-color'
    ]
  ],
  channel: [
    'Channel-Zeile',
    'Channel ohne Banner (.ts-server-tree-item-background-no-image).',
    ['--ts-tree-channel-bg-start', '--ts-tree-channel-bg-end', '--tsv-font-color']
  ],
  channelicon: [
    'Channel-Symbol',
    'Füllung und Kontur des Channel-Icons.',
    ['--tsv-icon-channel-shade1', '--tsv-icon-channel-shade2', '--tsv-icon-tint']
  ],
  channelsel: [
    'Markierte Zeile',
    'Ausgewählter oder überfahrener Eintrag im Baum (.tsv-item-highlight).',
    ['--tsv-item-selection']
  ],
  spacer: [
    'Spacer',
    'Trennzeilen wie [cspacer] (.spacer).',
    ['--spacer-bg-gradient-from', '--spacer-bg-gradient-to', '--tsv-font-subtitle-color']
  ],
  client: [
    'Client (spricht)',
    'Sprechender Client: Verlauf und Rand des Symbols.',
    [
      '--tsv-client-talking--gradient-start',
      '--tsv-client-talking--gradient-stop',
      '--tsv-client-talking--outline',
      '--tsv-font-color'
    ]
  ],
  clientsilent: [
    'Client (still)',
    'Nicht sprechender Client.',
    ['--tsv-client-silent--gradient-start', '--tsv-client-silent--gradient-stop', '--tsv-client-silent--outline']
  ],
  commander: [
    'Channel Commander',
    'Client mit Commander-Status.',
    [
      '--tsv-client-commander-talking--gradient-start',
      '--tsv-client-commander-talking--gradient-stop',
      '--tsv-client-commander-talking--outline'
    ]
  ],
  badges: [
    'Abzeichen-Leiste',
    'Gruppen-Icons und Flagge am Client (.ts-server-tree-inactive-status).',
    ['--ts-tree-badges-bg', '--tsv-font-subtitle-color']
  ],
  button: [
    'Button (gefüllt)',
    'z. B. „Channel erstellen“, „Speichern“ (.tsv-button-filled).',
    ['--tsv-button-bg', '--tsv-button-filled-bg', '--tsv-button-hover-bg', '--tsv-font-color']
  ],
  buttondanger: [
    'Button (destruktiv)',
    'Gefüllter Button mit .tsv-is-destructive.',
    ['--tsv-button-filled-destructive-bg', '--tsv-button-filled-destructive-hover-bg']
  ],
  constructive: [
    'Konstruktive Aktion',
    'z. B. „Stream starten“ (.tsv-is-constructive).',
    ['--tsv-accept-color', '--tsv-accept-light-color']
  ],
  main: [
    'Hauptfläche',
    'Inhaltsbereich und Fenster (.tsv-body-background, .tsv-window).',
    ['--tsv-bg', '--tsv-font-color', '--tsv-shaded-bg']
  ],
  header: [
    'Kopfzeile',
    'Titelzeile des Inhalts (.tsv-header).',
    ['--tsv-header-bg', '--tsv-header-font-color', '--tsv-separation-border-color']
  ],
  tabs: [
    'Tabs',
    'Aktiver Tab (.tsv-tabs .tsv-bar-item.active).',
    ['--tsv-tab-item-active', '--tsv-tab-content', '--tsv-font-subtitle-color']
  ],
  system: [
    'System-Nachricht',
    'Hinweise im Chat.',
    ['--ts-chat-system-message-bg', '--ts-chat-system-message-text-color']
  ],
  timestamp: ['Zeitstempel', '.ts-timestamp, dünn gesetzt.', ['--tsv-font-color']],
  bubble: [
    'Fremde Nachricht',
    'Sprechblase anderer (.ts-chat-room-event-bubble).',
    ['--tsv-chat-remote-bg', '--tsv-chat-remote-font-color']
  ],
  bubbleself: [
    'Eigene Nachricht',
    'Eigene Sprechblase (.ownclient).',
    ['--tsv-chat-self-bg', '--tsv-chat-self-font-color']
  ],
  bubbleref: [
    'Nachricht beim Antworten',
    'Blase, auf die gerade geantwortet wird (.ts-currently-referencing).',
    ['--tsv-tint2']
  ],
  mention: ['Erwähnung', 'Hervorhebung von @-Erwähnungen.', ['--tsv-chat-mention-bg']],
  link: [
    'Link im Chat',
    'Links in Nachrichten (.ts-chat-room-event-bubble a) nutzen --tsv-chat-link-color, Markdown-Links im Editor --md-link. Für einheitliche Links beide setzen.',
    ['--tsv-chat-link-color', '--md-link', '--tsv-tint2']
  ],
  selfclient: [
    'Eigener Client',
    'Dein Eintrag im Baum (.ts-server-tree-item-leaf.client.self). Der Client färbt ihn mit --tsv-highlight-color.',
    ['--tsv-highlight-color']
  ],
  chatinput: [
    'Eingabefeld',
    '.ts-chat-input-container. Der Rahmen bei Fokus und Hover nutzt --tsv-highlight-color.',
    ['--tsv-shaded-bg', '--tsv-separation-border-color', '--tsv-highlight-color', '--tsv-font-subtitle-color']
  ],
  toolbar: [
    'Formatierungsleiste',
    '.ts-chat-input-edit-toolbar.',
    ['--tsv-shaded-bg', '--tsv-font-color', '--tsv-font-subtitle-color']
  ],
  ctx: [
    'Kontextmenü',
    '.ts-context-menu, mit Weichzeichner hinterlegt.',
    ['--ts-context-menu-background', '--ts-context-menu-font-color', '--tsv-shadow-color']
  ],
  ctxitem: ['Menüeintrag', 'Normaler Eintrag.', ['--ts-context-menu-font-color', '--ts-context-menu-icon-tint-color']],
  ctxsel: ['Menüeintrag (Hover)', 'Überfahrener Eintrag.', ['--tsv-context-menu-item-selection']],
  ctxicon: ['Menü-Symbol', 'Symbolfarbe im Kontextmenü.', ['--ts-context-menu-icon-tint-color']],
  ctxerror: [
    'Menüeintrag (destruktiv)',
    'z. B. Löschen, Verbindung trennen (.tsv-is-destructive).',
    ['--tsv-context-menu-error-color']
  ],
  ctxdisabled: ['Menüeintrag (deaktiviert)', '.tsv-is-disabled.', ['--tsv-context-menu-disabled-color']],
  ctxsection: ['Menü-Abschnitt', 'Überschriften wie „Werkzeuge“.', ['--tsv-font-subtitle-color']],
  scroll: ['Scrollbalken', '::-webkit-scrollbar-thumb.', ['--tsv-scrollbar-bg']],
  card: ['Karte', '.ts-card in Einstellungen und Infos.', ['--tsv-shaded-bg', '--tsv-separation-border-color']],
  toggle: ['Schalter', '.ts-toggle: aus, an, Griff.', ['--tsv-toggle-bg', '--tsv-tint', '--tsv-control-handle-bg']],
  slider: [
    'Schieberegler',
    'Spur, Füllung, Griff.',
    ['--tsv-slider-track-bg', '--tsv-tint', '--tsv-control-handle-active-bg']
  ],
  select: [
    'Auswahlfeld',
    '.ts-select.',
    [
      '--ts-select-bg',
      '--ts-select-color',
      '--ts-select-border-color',
      '--ts-select-arrow-color',
      '--ts-select-option-highlight-bg',
      '--ts-select-option-selected-color'
    ]
  ],
  textinput: ['Texteingabe', '.ts-input in Karten.', ['--tsv-bg', '--tsv-separation-border-color', '--tsv-font-color']],
  status: [
    'Status-Farben',
    'Erfolg, Warnung, Fehler, Online.',
    ['--tsv-online-color', '--tsv-away-color', '--tsv-error-color', '--tsv-error-light-color', '--tsv-accept-color']
  ]
};
const XEL = {
  windowbar: [
    '--tsv-header-window-bar-height',
    '--tsv-icon-size-small',
    '--tsv-icon-scale',
    '--tsv-font-size-subtitle-large'
  ],
  sidebar: ['--tsv-padding-v', '--tsv-padding-v-minimal', '--tsv-row-height'],
  search: ['--tsv-border-radius', '--tsv-bar-element-height', '--tsv-font-size-small'],
  subtitle: ['--tsv-font-size-small'],
  sideitem: ['--tsv-border-radius', '--tsv-row-height', '--tsv-padding-h-minimal'],
  presence: ['--presence-width', '--presence-border-width', '--tsv-icon-size'],
  badge: ['--tsv-font-size-small', '--tsv-font-weight-semibold'],
  sidefoot: ['--tsv-separation-border-width'],
  tree: ['--tsv-padding-v', '--tsv-padding-v-minimal'],
  serverheader: ['--tsv-border-radius-xlarge', '--tsv-border-radius-large', '--tsv-padding-h-small', '--tsv-font-size'],
  channel: ['--tsv-border-radius', '--channel-height', '--tsv-padding-h-small', '--tsv-font-size-content'],
  channelicon: ['--tsv-icon-size-small'],
  channelsel: ['--tsv-border-radius'],
  spacer: ['--tsv-border-radius', '--channel-height', '--tsv-font-size-small'],
  client: ['--tsv-row-height', '--tsv-icon-size-small'],
  clientsilent: ['--tsv-row-height', '--tsv-icon-size-small'],
  commander: ['--tsv-row-height', '--tsv-icon-size-small'],
  selfclient: ['--tsv-row-height'],
  badges: ['--tsv-border-radius'],
  button: [
    '--tsv-border-radius-pill',
    '--tsv-control-element-height',
    '--tsv-padding-h-small',
    '--tsv-font-weight-semibold'
  ],
  buttondanger: ['--tsv-border-radius'],
  constructive: ['--tsv-font-size-small'],
  main: [
    '--tsv-font-family',
    '--tsv-font-size-content',
    '--tsv-line-height-content',
    '--tsv-font-weight-normal',
    '--tsv-padding-h',
    '--tsv-padding-v'
  ],
  header: ['--tsv-bar-height', '--tsv-font-size-large', '--tsv-separation-border-width'],
  tabs: ['--tsv-border-radius', '--tsv-font-size-small'],
  system: ['--tsv-border-radius-pill', '--tsv-font-size-small'],
  timestamp: ['--tsv-font-size-minimal', '--tsv-font-weight-semilight'],
  bubble: ['--tsv-border-radius', '--tsv-padding-v-small', '--tsv-padding-v'],
  bubbleself: ['--tsv-border-radius', '--tsv-padding-v-small', '--tsv-padding-v'],
  bubbleref: ['--tsv-border-radius'],
  chatinput: ['--tsv-border-radius', '--tsv-separation-border-width', '--tsv-padding-h-small'],
  toolbar: ['--tsv-border-radius-large'],
  ctx: ['--tsv-border-radius', '--tsv-context-menu-border', '--tsv-padding-v-small'],
  ctxitem: ['--tsv-row-height', '--tsv-padding-v'],
  ctxsel: ['--tsv-row-height'],
  ctxsection: ['--tsv-font-size-minimal'],
  ctxicon: ['--tsv-icon-size-small'],
  scroll: ['--tsv-scrollbar-width'],
  card: ['--tsv-border-radius-large', '--tsv-separation-border-width', '--tsv-padding-h', '--tsv-padding-h-small'],
  select: ['--ts-select-border-radius', '--ts-select-border-width', '--ts-select-min-height'],
  textinput: ['--tsv-border-radius', '--ts-text-input-box-height']
};
const SHAPES = [
  [
    'Radien',
    [
      '--tsv-border-radius-small',
      '--tsv-border-radius',
      '--tsv-border-radius-large',
      '--tsv-border-radius-xlarge',
      '--tsv-border-radius-xxlarge',
      '--tsv-border-radius-xxxlarge',
      '--tsv-border-radius-pill',
      '--ts-select-border-radius',
      '--ts-tree-item-hover-border-radius',
      '--tsv-video-border-radius'
    ]
  ],
  [
    'Rahmen & Linien',
    [
      '--tsv-border-width',
      '--tsv-separation-border-width',
      '--tsv-separation-border-strong-width',
      '--tsv-separation-border',
      '--tsv-separation-border-strong',
      '--tsv-context-menu-border',
      '--ts-select-border-width',
      '--horizontal-separator-width',
      '--tsv-video-border-width'
    ]
  ],
  [
    'Abstände',
    [
      '--tsv-padding-h-minimal',
      '--tsv-padding-h-small',
      '--tsv-padding-h',
      '--tsv-padding-h-large',
      '--tsv-padding-v-minimal',
      '--tsv-padding-v-small',
      '--tsv-padding-v',
      '--tsv-padding-v-large'
    ]
  ],
  [
    'Höhen',
    [
      '--tsv-row-height-minimal',
      '--tsv-row-height-small',
      '--tsv-row-height',
      '--tsv-row-height-large',
      '--tsv-row-height-xlarge',
      '--channel-height',
      '--tsv-bar-height',
      '--tsv-bar-element-height',
      '--tsv-control-element-height',
      '--ts-text-input-box-height',
      '--ts-select-min-height',
      '--tsv-header-window-bar-height'
    ]
  ],
  [
    'Schrift',
    [
      '--tsv-font-family',
      '--tsv-font-family-monospace',
      '--tsv-font-size-minimal',
      '--tsv-font-size-small',
      '--tsv-font-size-content',
      '--tsv-font-size',
      '--tsv-font-size-large',
      '--tsv-font-size-subtitle-large',
      '--tsv-font-size-title-small',
      '--tsv-font-size-title',
      '--tsv-font-weight-light',
      '--tsv-font-weight-semilight',
      '--tsv-font-weight-normal',
      '--tsv-font-weight-semibold',
      '--tsv-font-weight-bold',
      '--tsv-line-height-minimal',
      '--tsv-line-height-small',
      '--tsv-line-height-content',
      '--tsv-line-height',
      '--tsv-line-height-large'
    ]
  ],
  [
    'Icons & Präsenz',
    [
      '--tsv-icon-scale',
      '--tsv-icon-size-small',
      '--tsv-icon-size',
      '--tsv-icon-size-large',
      '--tsv-emoji-size',
      '--tsv-icon-portrait-size-small',
      '--tsv-icon-portrait-size',
      '--presence-width',
      '--presence-border-width'
    ]
  ],
  ['Sonstiges', ['--tsv-scrollbar-width', '--tsv-readability-width', '--tsv-timestamp-width']]
];
const FONTS = [
  ['"Noto Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', 'Noto Sans (Standard)'],
  ['"Segoe UI", system-ui, sans-serif', 'Segoe UI'],
  ['system-ui, sans-serif', 'Systemschrift'],
  ['Arial, Helvetica, sans-serif', 'Arial'],
  ['Verdana, Geneva, sans-serif', 'Verdana'],
  ['Tahoma, Geneva, sans-serif', 'Tahoma'],
  ['"Trebuchet MS", sans-serif', 'Trebuchet MS'],
  ['Georgia, serif', 'Georgia'],
  ['Consolas, ui-monospace, monospace', 'Consolas']
];
const JSREAD = /row-height|channel-height|tree-.*height|header-window-bar-height|bar-height|bar-element-height/;
const OPTS = [
  {
    id: 'flatChannels',
    g: 'Server-Baum',
    l: 'Channels flach',
    d: 'Channel-Zeilen ohne eigenen Hintergrund, der Baum-Hintergrund scheint durch.',
    css: () => `.ts-server-tree-item-background-no-image{background:transparent!important}`,
    m: () => `#app .m-ch:not(.hl){background:transparent}`
  },
  {
    id: 'treeAccent',
    g: 'Server-Baum',
    l: 'Markierung im Baum mit Akzent-Rahmen',
    d: 'Hover, aktive und ausgewählte Einträge bekommen einen Rahmen und einen hellen Hintergrund in --tsv-tint.',
    css: () =>
      `.ts-server-tree-item-leaf:hover .tsv-item-highlight,.ts-server-tree-item-leaf:hover .tsv-item-highlight-extra,.ts-server-tree-item-leaf.tsv-active .tsv-item-highlight,.ts-server-tree-item-leaf.tsv-active .tsv-item-highlight-extra,.ts-server-tree-item-leaf.tsv-selected .tsv-item-highlight,.ts-server-tree-item-leaf.tsv-selected .tsv-item-highlight-extra{display:block!important;background:color-mix(in srgb,var(--tsv-tint) 15%,transparent)!important;border:1px solid var(--tsv-tint)!important;border-radius:var(--tsv-border-radius)!important}`,
    m: () => `#app .m-ch.hl{background:color-mix(in srgb,var(--tsv-tint) 15%,transparent);border-color:var(--tsv-tint)}`
  },
  {
    id: 'noTail',
    g: 'Chat',
    l: 'Sprechblasen ohne Spitze',
    d: 'Blendet die kleine Spitze links an jeder Sprechblase aus (.ts-chat-room-event-bubble::before).',
    css: () => `.ts-chat-room-event-detailed .ts-chat-room-event-bubble::before{display:none!important}`,
    m: () => `#app .m-bubble::before{display:none}`
  },
  {
    id: 'flatMsgs',
    g: 'Chat',
    l: 'Nachrichten ohne Blasen',
    d: 'Nachrichten stehen ohne Hintergrund direkt im Chat. Antworten behalten ihre Markierung.',
    css: () =>
      `.ts-chat-room-event-detailed:not(.ts-currently-referencing) .ts-chat-room-event-bubble{background:transparent!important;box-shadow:none!important}\n.ts-chat-room-event-detailed:not(.ts-currently-referencing) .ts-chat-room-event-bubble::before{display:none!important}`,
    m: () =>
      `#app .m-bubble:not(.ref){background:transparent;padding-left:0}#app .m-bubble:not(.ref)::before{display:none}`
  },
  {
    id: 'iconHover',
    g: 'Menüs & Symbole',
    l: 'Symbole beim Überfahren vergrößern',
    d: 'Einfache Symbol-Buttons wachsen beim Hover auf 115 %.',
    css: () =>
      `.tsv-button-plain:hover{transform:scale(1.15)!important;transform-origin:50% 50%!important;transition:transform .1s ease-out!important}`,
    m: () => `#app .m-bar .m-ico:hover{transform:scale(1.15)}`
  },
  {
    id: 'ctxBlur',
    g: 'Menüs & Symbole',
    l: 'Weichzeichner des Kontextmenüs',
    d: 'Stärke der Unschärfe hinter Kontextmenüs. Standard im Client: 4 px.',
    range: [0, 24, 1, 4, 'px'],
    css: v => `.ts-context-menu,.ts-false-context-menu{backdrop-filter:blur(${v}px)!important}`,
    m: v => `#app .m-ctx{backdrop-filter:blur(${v}px)}`
  },
  {
    id: 'hideHoverTs',
    g: 'Chat',
    l: 'Zeitstempel beim Überfahren ausblenden',
    d: 'Versteckt die Uhrzeit, die links neben zusammengefassten Nachrichten beim Hover erscheint (.ts-chat-room-event-timestamp-container). In der Nachbildung nicht sichtbar.',
    css: () => `.ts-chat-room-event-timestamp-container{display:none!important}`,
    m: () => ''
  },
  {
    id: 'heroStatic',
    g: 'Bewegung',
    l: 'Hero-Buttons ohne Animation',
    d: 'Große Werbe-Buttons (.tsv-button-hero) ohne Puls und Schatten. In der Nachbildung nicht sichtbar.',
    css: () => `.tsv-button-hero{animation:none!important;box-shadow:none!important}`,
    m: () => ''
  },
  {
    id: 'hideCommunity',
    g: 'Seitenleiste',
    l: 'Community-Banner ausblenden',
    d: 'Versteckt den „Community starten“-Banner und den „Community beitreten“-Button. In der Nachbildung nicht sichtbar.',
    css: () =>
      `.ts-join-community .tsv-button-filled,.ts-start-community-banner,.ts-start-community-banner + .ts-horizontal-separator{display:none!important}`,
    m: () => ''
  },
  {
    id: 'noAnim',
    g: 'Bewegung',
    l: 'Animationen und Übergänge aus',
    d: 'Schaltet alle Bewegungen ab: Einblendungen, Hover-Übergänge, pulsierende Elemente. Gut bei Reizempfindlichkeit oder langsamen Rechnern.',
    css: () =>
      `*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:0s!important;transition-delay:0s!important}`,
    m: () => ''
  },
  {
    id: 'hoverDur',
    g: 'Bewegung',
    l: 'Dauer der Hover-Übergänge',
    d: 'Wie weich Farben beim Überfahren von Einträgen und Buttons wechseln. 0 ms = sofort.',
    range: [0, 600, 10, 120, 'ms'],
    css: v =>
      `.tsv-action,.tsv-button,.tsv-item,.tsv-item-container,.tsv-bar-item,.tsv-tab-item,.ts-server-tree-item-leaf,.tsv-item-highlight{transition:background-color ${v}ms ease,color ${v}ms ease,border-color ${v}ms ease,box-shadow ${v}ms ease,transform ${v}ms ease!important}`,
    m: () => ''
  },
  {
    id: 'menuFade',
    g: 'Bewegung',
    l: 'Menüs sanft einblenden',
    d: 'Kontextmenüs und Auswahllisten blenden mit einer kurzen Bewegung ein.',
    range: [0, 400, 10, 0, 'ms'],
    css: v =>
      `@keyframes tsStudioFadeIn{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}\n.ts-context-menu,.ts-false-context-menu,.multiselect__content-wrapper,.v-popper__popper{animation:tsStudioFadeIn ${v}ms ease-out both}`,
    m: () => ''
  },
  {
    id: 'inputBorder',
    g: 'Eingaben & Schalter',
    l: 'Eingabefelder mit Rahmen',
    d: 'Such- und Eingabefelder bekommen einen feinen Rahmen, der beim Fokus in Akzentfarbe leuchtet. Als Schatten gezeichnet, damit sich nichts verschiebt.',
    css: () =>
      `.tsv-search-bar,.ts-text-input-box .ts-input-wrapper{box-shadow:inset 0 0 0 1px var(--tsv-separation-border-color)!important;border-radius:var(--tsv-border-radius)}\n.tsv-search-bar:hover,.ts-text-input-box .ts-input-wrapper:hover{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tsv-tint) 60%,transparent)!important}\n.tsv-search-bar:focus-within,.tsv-search-bar.tsv-active,.ts-text-input-box .ts-input-wrapper:focus-within{box-shadow:inset 0 0 0 1px var(--tsv-tint),0 0 0 2px color-mix(in srgb,var(--tsv-tint) 30%,transparent)!important}`,
    m: () => ''
  },
  {
    id: 'chatInputAccent',
    g: 'Eingaben & Schalter',
    l: 'Chat-Eingabe mit Akzentrahmen',
    d: 'Das Nachrichtenfeld nutzt beim Überfahren und Schreiben die Akzentfarbe statt der Markierungsfarbe, mit leichtem Leuchten.',
    css: () =>
      `.ts-chat-input-container.focus,.ts-chat-input-container:hover{border-color:var(--tsv-tint)!important}\n.ts-chat-input-container.focus{box-shadow:0 0 0 2px color-mix(in srgb,var(--tsv-tint) 25%,transparent)}\n.ts-chat-input-container.focus .ts-chat-input-emoji-picker,.ts-chat-input-container:hover .ts-chat-input-emoji-picker{border-color:var(--tsv-tint)!important}`,
    m: () => ''
  },
  {
    id: 'toggleAccent',
    g: 'Eingaben & Schalter',
    l: 'Schalter und Häkchen in Akzentfarbe',
    d: 'Aktive Schalter und Häkchen sind im Original grün (Online-Farbe). Hier folgen sie der Akzentfarbe.',
    css: () =>
      `.ts-toggle.checked{border-color:var(--tsv-tint)!important}\n.ts-toggle-inner.checked:after{background:var(--tsv-tint)!important}\n.ts-checkbox .ts-checkbox-inner .ts-checkbox-checkmark{--tsv-icon-base:var(--tsv-tint)!important}`,
    m: () => ''
  },
  {
    id: 'flatSliders',
    g: 'Eingaben & Schalter',
    l: 'Flache Schieberegler',
    d: 'Regler ohne Farbverlauf: der gefüllte Teil in Akzentfarbe, der Rest in der tiefen Fläche.',
    css: () =>
      `.ts-slider-segment-value.ts-slider-segment-value-on{background:var(--tsv-tint)!important}\n.ts-slider-segment-value.ts-slider-segment-value-off{background:var(--tsv-contrast-bg)!important}`,
    m: () => ''
  },
  {
    id: 'radiusAll',
    g: 'Form & Ecken',
    l: 'Einheitliche Ecken überall',
    d: 'Karten, Chat-Eingabe, Menüs, Auswahllisten, Leisten-Gruppen und Markierungen im Baum folgen dem allgemeinen Eckenradius (--tsv-border-radius).',
    css: () =>
      `.ts-card,.ts-chat-input-container,.ts-chat-input-container-content,.tsv-view-background__img,.multiselect,.tsv-tool-menu,.ts-context-menu,.ts-context-menu:before,.tsv-segmented-control:not(.tsv-segmented-control-list),.ts-chat-quick-actions:before,.tsv-header .tsv-central-toolbar-buttons:before,.ts-server-informative-buttons:before,.ts-server-tree-item-leaf .tsv-item-highlight,.ts-server-tree-item-leaf .tsv-item-highlight-extra,.ts-server-tree-item-leaf .ts-server-tree-item-background-no-image,.ts-server-tree-item-leaf .ts-server-tree-item-background-image,.tsv-activities .tsv-item-group:before{border-radius:var(--tsv-border-radius)!important}\n.multiselect__content-wrapper{border-bottom-left-radius:var(--tsv-border-radius)!important;border-bottom-right-radius:var(--tsv-border-radius)!important}`,
    m: () => ''
  },
  {
    id: 'menuIconTint',
    g: 'Menüs & Symbole',
    l: 'Symbole in Menüs beim Überfahren einfärben',
    d: 'Icons in Kontextmenüs und Segment-Buttons wachsen beim Überfahren leicht und nehmen die Akzentfarbe an.',
    css: () =>
      `.ts-context-menu .tsv-item .tsv-icon-stack svg,.tsv-segmented-button svg{transition:transform .1s ease-out;transform-origin:50% 50%}\n.ts-context-menu .tsv-item:hover .tsv-icon-stack svg,.tsv-segmented-button:hover svg{transform:scale(1.15)}\n.ts-context-menu .tsv-item:hover .tsv-icon-stack .tsv-icon-base-fill,.ts-context-menu .tsv-item:hover .tsv-icon-stack .tsv-icon-base-stroke{--tsv-icon-base:var(--tsv-tint)}`,
    m: () => ''
  },
  {
    id: 'sidebarIconTint',
    g: 'Menüs & Symbole',
    l: 'Seitenleisten-Symbole beim Überfahren einfärben',
    d: 'Icons in den Listen der Seitenleiste werden beim Überfahren etwas größer und akzentfarben.',
    css: () =>
      `.tsv-sidebar .tsv-item .tsv-icon{transition:transform .1s ease-out;transform-origin:50% 50%}\n.tsv-sidebar .tsv-item:hover>.tsv-item-container .tsv-icon:not(.tsv-avatar){transform:scale(1.12)}\n.tsv-sidebar .tsv-item:hover .tsv-icon-base-fill,.tsv-sidebar .tsv-item:hover .tsv-icon-base-stroke{--tsv-icon-base:var(--tsv-tint)}`,
    m: () => ''
  },
  {
    id: 'sysLine',
    g: 'Chat',
    l: 'Systemnachrichten mit linker Linie',
    d: 'Systemnachrichten verlieren ihre Verlaufsfläche und bekommen eine dünne Linie links. In den aufgenommenen Ansichten kommt das nicht vor, deshalb in der Nachbildung nicht sichtbar.',
    css: () =>
      `.ts-chat-room-event-detailed .ts-chat-message-system-body{background:transparent!important;box-shadow:inset 2px 0 0 var(--tsv-separation-border-color);padding-left:8px}`,
    m: () => ''
  },
  {
    id: 'mentionHL',
    g: 'Chat',
    l: 'Erwähnungen mit Akzentlinie',
    d: 'Nachrichten, die dich erwähnen, behalten ihre Erwähnungsfarbe und bekommen zusätzlich eine Linie in Akzentfarbe links. In den aufgenommenen Ansichten kommt das nicht vor, deshalb in der Nachbildung nicht sichtbar.',
    css: () =>
      `.ts-chat-room-event-detailed .ts-chat-room-event-bubble.self-mention{box-shadow:inset 3px 0 0 var(--tsv-tint)!important}\n.ts-chat-room-event-detailed .ts-chat-room-event-bubble.self-mention:before{display:none!important}`,
    m: () => ''
  },
  {
    id: 'replyLine',
    g: 'Chat',
    l: 'Antworten mit Akzentlinie',
    d: 'Die Nachricht, auf die du gerade antwortest, bekommt eine Linie in Akzentfarbe links. In den aufgenommenen Ansichten kommt das nicht vor, deshalb in der Nachbildung nicht sichtbar.',
    css: () =>
      `.ts-chat-room-event-detailed.ts-currently-referencing .ts-chat-room-event-bubble{box-shadow:inset 3px 0 0 var(--tsv-tint)!important}\n.ts-chat-room-event-detailed.ts-currently-referencing .ts-chat-room-event-bubble:before{display:none!important}`,
    m: () => ''
  },
  {
    id: 'attachCard',
    g: 'Chat',
    l: 'Anhänge als Karte',
    d: 'Dateien, Bilder und Link-Vorschauen bekommen eine Fläche, einen feinen Rahmen und runde Ecken.',
    css: () =>
      `.ts-chat-message-attachment .ts-chat-message-attachment-inner{background-color:var(--tsv-shaded-bg)!important;box-shadow:inset 0 0 0 1px var(--tsv-separation-border-color);border-radius:var(--tsv-border-radius)!important;overflow:hidden}`,
    m: () => ''
  },
  {
    id: 'ytLine',
    g: 'Chat',
    l: 'YouTube-Vorschauen markieren',
    d: 'Link-Vorschauen von YouTube bekommen eine rote Linie links.',
    css: () =>
      `.ts-chat-message-attachment-inner:has(.ts-attachment-youtube-wrapper){box-shadow:inset 3px 0 0 #FF0033!important}`,
    m: () => ''
  },
  {
    id: 'spoilerBar',
    g: 'Chat',
    l: 'Spoiler als deckender Balken',
    d: 'Verdeckter Text erscheint als undurchsichtiger Balken statt halbtransparent und hellt sich beim Überfahren leicht auf. In den aufgenommenen Ansichten kommt das nicht vor, deshalb in der Nachbildung nicht sichtbar.',
    css: () =>
      `.ts-parsed-text-content .md-spoiler:not([visible]){background-color:var(--tsv-contrast-bg)!important;opacity:1!important}\n.ts-parsed-text-content .md-spoiler:not([visible]):hover{background-color:color-mix(in srgb,var(--tsv-contrast-bg) 80%,var(--tsv-font-color))!important}`,
    m: () => ''
  },
  {
    id: 'chatPadRight',
    g: 'Chat',
    l: 'Abstand zur Scrollleiste im Chat',
    d: 'Der Chat-Inhalt hält 8 px Abstand zum Scrollbalken, damit Text und Bilder nicht an ihm kleben.',
    css: () =>
      `.tsv-view.tsv-activity-detail.tsv-activity-secondary .tsv-body.tsv-body-background{padding-right:8px!important;box-sizing:border-box!important}`,
    m: () => ''
  },
  {
    id: 'chatIndent',
    g: 'Chat',
    l: 'Chat-Zeilen einrücken',
    d: 'Rückt jede Zeile im Chat vom linken Rand ab, damit Avatare und Nachrichten etwas Luft haben.',
    range: [0, 20, 1, 0, 'px'],
    css: v => `.tsv-activity-detail .tsv-virtual-list-item{padding-left:${v}px!important;box-sizing:border-box}`,
    m: () => ''
  },
  {
    id: 'treeInset',
    g: 'Server-Baum',
    l: 'Channel-Zeilen mit seitlichem Abstand',
    d: 'Channels im Server-Baum halten links und rechts 5 px Abstand, Markierung und Hover wirken dadurch wie eigene Kacheln.',
    css: () =>
      `.tsv-virtual-list-item:has(.ts-server-tree-item-leaf.channel){padding-left:5px!important;padding-right:5px!important;box-sizing:border-box}`,
    m: () => ''
  },
  {
    id: 'treeGap',
    g: 'Server-Baum',
    l: 'Abstand zwischen Channels und Spacern',
    d: 'Lücke zwischen den Channel- und Spacer-Zeilen im Server-Baum. 0 px lässt die Zeilen direkt aneinanderstoßen. Standard im Client: 14 px (--channel-spacing). Der Client übernimmt geänderte Höhen erst nach einem Wechsel der Anzeigengröße (z. B. auf Mittel und zurück) oder einem Neustart, auch wenn man danach zu einem anderen Theme wechselt.',
    range: [0, 40, 1, 14, 'px'],
    /* The client insets the channel background by half the spacing, but its highlight and outline (e.g. the red
       ring of a full channel) by a fixed amount that only fits the default; outside hover they would not match */
    css: v =>
      `html:root,html ::before,html ::after{--channel-spacing:${v}px!important}\n.ts-server-tree-item-leaf.channel .tsv-item-highlight,.ts-server-tree-item-leaf.channel .tsv-item-highlight-extra,.ts-server-tree-item-leaf.channel .ts-server-tree-item-background-image,.ts-server-tree-item-leaf.channel .ts-server-tree-item-background-image-full,.ts-server-tree-item-leaf.channel .ts-server-tree-item-background-no-image{top:calc(var(--channel-spacing)/2)!important;bottom:calc(var(--channel-spacing)/2)!important}`,
    m: () => ''
  },
  /* Row heights are set on the root: the client reads these two variables there to lay out its virtual list */
  {
    id: 'chanHeight',
    g: 'Server-Baum',
    l: 'Höhe der Channel-Zeilen',
    d: 'Höhe einer Channel-Zeile im Server-Baum, ohne den Abstand darunter. Spacer haben eine eigene Einstellung. Standard im Client: 30 px. Der Client übernimmt geänderte Höhen erst nach einem Wechsel der Anzeigengröße (z. B. auf Mittel und zurück) oder einem Neustart, auch wenn man danach zu einem anderen Theme wechselt.',
    range: [16, 64, 1, 30, 'px'],
    css: v =>
      `html:root,html ::before,html ::after{--ts-tree-channel-height-default:calc(${v}px + var(--channel-spacing))!important}`,
    m: () => ''
  },
  {
    id: 'spacerHeight',
    g: 'Server-Baum',
    l: 'Höhe der Spacer-Zeilen',
    d: 'Höhe einer Spacer-Zeile ([spacer], [cspacer] …) im Server-Baum, ohne den Abstand darunter. Unabhängig von den Channels. Standard im Client: 30 px. Der Client übernimmt geänderte Höhen erst nach einem Wechsel der Anzeigengröße (z. B. auf Mittel und zurück) oder einem Neustart, auch wenn man danach zu einem anderen Theme wechselt.',
    range: [8, 64, 1, 30, 'px'],
    css: v =>
      `html:root,html ::before,html ::after{--ts-tree-spacer-height-default:calc(${v}px + var(--channel-spacing))!important}`,
    m: () => ''
  },
  {
    id: 'chatSelectAccent',
    g: 'Chat',
    l: 'Ausgewählte Nachrichten in Akzentfarbe',
    d: 'Bei der Mehrfachauswahl im Chat bekommen ausgewählte Nachrichten einen Rahmen in voller Akzentfarbe und einen leicht getönten Hintergrund. Behebt nebenbei die fest eingebaute Blaufläche im kompakten Chat. In den aufgenommenen Ansichten kommt das nicht vor, deshalb in der Nachbildung nicht sichtbar.',
    css: () =>
      `.ts-chat-room-event-detailed.ts-chat-room-event-selected{--room-event-highlight-border2:var(--tsv-tint);--room-event-highlight-bg:color-mix(in srgb,var(--tsv-tint) 16%,transparent)}\n.ts-chat-room-event-compact.ts-chat-room-event-selected .ts-chat-message-compact-container .actual:before,.ts-chat-room-event-compact .ts-chat-message-compact-container.selected:before{background:color-mix(in srgb,var(--tsv-tint) 16%,transparent)!important;box-shadow:0 0 0 1px var(--tsv-tint)!important}`,
    m: () => ''
  },
  {
    id: 'rowHover',
    g: 'Chat',
    l: 'Chat-Zeilen beim Überfahren hervorheben',
    d: 'Die Zeile unter dem Mauszeiger bekommt im Chat einen dezenten Hintergrund. Systemnachrichten bleiben ruhig.',
    css: () =>
      `.tsv-activity-detail .tsv-virtual-list-item:hover{background-color:color-mix(in srgb,var(--tsv-font-color) 5%,transparent)}\n.tsv-activity-detail .tsv-virtual-list-item:has(.ts-chat-message-system-body):hover{background-color:transparent}`,
    m: () => ''
  },
  {
    id: 'selfClient',
    g: 'Server-Baum',
    l: 'Eigener Client in Akzentfarbe',
    d: 'Dein eigener Eintrag im Server-Baum steht in Akzentfarbe statt in der Markierungsfarbe und etwas fetter.',
    css: () => `.ts-server-tree-item-leaf.client.self{color:var(--tsv-tint)!important;font-weight:600!important}`,
    m: () => ''
  },
  {
    id: 'badgeBg',
    g: 'Server-Baum',
    l: 'Gruppen-Badges heller',
    d: 'Gruppen-Abkürzungen neben Namen stehen auf der normalen Fläche statt auf der tiefen und in Schriftfarbe. In den aufgenommenen Ansichten kommt das nicht vor, deshalb in der Nachbildung nicht sichtbar.',
    css: () =>
      `.ts-server-tree-item-groups span{background:var(--tsv-shaded-bg)!important;color:var(--tsv-font-color)!important}`,
    m: () => ''
  },
  {
    id: 'bannerCenter',
    g: 'Server-Baum',
    l: 'Channel-Banner zentrieren',
    d: 'Bannerbilder im Baum werden mittig auf volle Breite skaliert, der Bannertext bekommt einen kräftigeren Schatten.',
    css: () =>
      `.ts-server-tree-item-background-image img,.ts-server-tree-item-background-image-full img{position:absolute!important;top:50%!important;left:50%!important;transform:translate(-50%,-50%)!important;width:100%!important;height:auto!important;min-height:100%;object-fit:cover}\n.ts-server-tree-item-leaf .ts-server-tree-item-text.banner{text-shadow:0 1px 3px var(--tsv-contrast-bg),0 0 8px var(--tsv-contrast-bg),0 0 12px var(--tsv-contrast-bg)!important}`,
    m: () => ''
  },
  {
    id: 'expanderBg',
    g: 'Server-Baum',
    l: 'Aufklapp-Pfeile mit Fläche',
    d: 'Die Pfeile zum Auf- und Zuklappen von Channels sitzen auf einer kleinen Fläche.',
    css: () =>
      `.ts-server-tree-item-node .ts-expander{background-color:var(--tsv-shaded-bg)!important;border-radius:var(--tsv-border-radius)}`,
    m: () => ''
  },
  {
    id: 'sidebarFooter',
    g: 'Seitenleiste',
    l: 'Profilbereich mit Trennlinie',
    d: 'Der Bereich mit deinem Namen unten in der Seitenleiste bekommt eine eigene Fläche und eine Linie oben.',
    css: () =>
      `.tsv-sidebar .tsv-footer:not(.transparent){background:var(--tsv-contrast-bg)!important;box-shadow:inset 0 1px 0 var(--tsv-separation-border-color)}`,
    m: () => ''
  },
  {
    id: 'profileGrid',
    g: 'Seitenleiste',
    l: 'Profil zweizeilig',
    d: 'Unten in der Seitenleiste stehen Name und Status untereinander neben dem Avatar statt nebeneinander. Gilt nur für den Profilbereich, nicht für andere Leisten.',
    css: () =>
      `.tsv-sidebar .tsv-footer .tsv-item-content.tsv-item-content-primary{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;grid-template-rows:auto auto!important;column-gap:var(--tsv-padding-h-small)!important;align-items:center}\n.tsv-sidebar .tsv-footer .tsv-item-content-primary>.tsv-icon{grid-column:1;grid-row:1/3;margin-right:0!important}\n.tsv-sidebar .tsv-footer .tsv-item-content-primary>.tsv-item-text{grid-column:2;grid-row:1;align-self:end;min-width:0;line-height:1.2}\n.tsv-sidebar .tsv-footer .tsv-item-content-primary>.tsv-item-text-detail{grid-column:2;grid-row:2;align-self:start;margin:0!important;line-height:1.2;color:var(--tsv-font-subtitle-color)}`,
    m: () => ''
  },
  {
    id: 'flatScroll',
    g: 'Sonstiges',
    l: 'Schmale Scrollbalken',
    d: 'Scrollbalken mit eigener Breite, ohne Spur-Fläche und mit runden Enden in einem dezenten Ton der Schrift.',
    range: [3, 14, 1, 8, 'px'],
    css: v =>
      `::-webkit-scrollbar{width:${v}px!important;height:${v}px!important;background-color:transparent!important}\n::-webkit-scrollbar-track{background-color:transparent!important}\n::-webkit-scrollbar-thumb{background-color:color-mix(in srgb,var(--tsv-font-color) 22%,transparent)!important;border-radius:${v}px!important}\n::-webkit-scrollbar-thumb:hover{background-color:color-mix(in srgb,var(--tsv-font-color) 38%,transparent)!important}\n.ts-chunk-scroll-track__thumb{background-color:color-mix(in srgb,var(--tsv-font-color) 22%,transparent)!important;border-radius:${v}px!important}`,
    m: () => ''
  },
  {
    id: 'destructiveHover',
    g: 'Sonstiges',
    l: 'Rote Buttons beim Überfahren dunkler',
    d: 'Löschen- und andere destruktive Buttons werden beim Überfahren um 20 % dunkler, wie bei normalen Buttons.',
    css: () =>
      `.tsv-button-filled.tsv-is-destructive:hover,.tsv-button-hero.tsv-is-destructive:hover{background:color-mix(in srgb,var(--tsv-button-filled-destructive-bg) 80%,#000)!important}`,
    m: () => ''
  },
  {
    id: 'handCursor',
    g: 'Sonstiges',
    l: 'Hand-Mauszeiger auf allem Klickbaren',
    d: 'Aktionen, Badges, Regler, Emojis und Theme-Kacheln zeigen den Hand-Cursor.',
    css: () =>
      `.tsv-action,.ts-account-badges-area,.ts-slider-knob,.ts-emoji-picker-emoji,.ts-emoji-picker-anchor,.ts-chat-input-tabs,.tsv-item-accessory,.ts-appearance-settings .ts-collection-container,.ts-sidebar-tab-sub-panel-accessory{cursor:pointer!important}`,
    m: () => ''
  },
  {
    id: 'accentDetails',
    g: 'Sonstiges',
    l: 'Akzentfarbe für Logo und Ablage',
    d: 'Das TeamSpeak-Logo oben links und die Markierung beim Ziehen und Ablegen haben im Original feste Blautöne. Hier folgen sie der Akzentfarbe.',
    css: () =>
      `.ts-title-logo{--tsv-icon-tint:var(--tsv-tint)!important}\n.ts-dnd-drag-into:after{background-color:color-mix(in srgb,var(--tsv-tint) 12%,transparent)!important;border:1px dashed var(--tsv-tint)!important}`,
    m: () => ''
  },
  {
    id: 'scaleImages',
    g: 'Chat',
    l: 'Bilder im Chat in voller Höhe',
    d: 'Bild-Anhänge werden nicht mehr auf eine feste Höhe beschnitten, sondern in ihrem Seitenverhältnis gezeigt.',
    css: () =>
      `.ts-chat-message-attachment-myts-file.isImage{height:unset!important}\n.ts-chat-message-attachment .ts-chat-message-attachment-inner .ts-chat-message-attachment-image{height:unset!important}`,
    m: () => ''
  },
  {
    id: 'noImageBg',
    g: 'Chat',
    l: 'Bilder ohne Hintergrund',
    d: 'Entfernt die unscharfe Hintergrundfläche hinter Bild-Anhängen; das Bild füllt den Rahmen vollständig.',
    css: () =>
      `.ts-chat-message-attachment-myts-file-background{display:none}\n.ts-chat-message-attachment .ts-chat-message-attachment-inner .ts-chat-message-attachment-image .display{width:100%;height:100%}`,
    m: () => ''
  },
  {
    id: 'snow',
    g: 'Effekte',
    l: 'Schneefall',
    d: 'Animierte Schneeflocken in drei Tiefen über dem ganzen Client. Sie liegen über allem, Klicks gehen hindurch. Nutzt body::before sowie #app::before und #app::after.',
    params: [
      ['amount', 'Menge', 10, 100, 5, 50, '%'],
      ['speed', 'Geschwindigkeit', 1, 10, 1, 4, ''],
      ['size', 'Flockengröße', 50, 200, 10, 100, '%']
    ],
    css: v => fxSnowCss(v),
    m: () => ''
  },
  {
    id: 'bounce',
    g: 'Effekte',
    l: 'Schwebender Schriftzug',
    d: 'Ein Schriftzug gleitet wie ein alter DVD-Bildschirmschoner durch den Client, prallt an den Rändern ab und wechselt dabei die Farbe. Klicks gehen hindurch.',
    /* one text field per copy; the fifth entry is the count from which the field is shown.
       Empty fields take the first filled text, so filling one field names all copies alike. */
    params: [
      ['count', 'Anzahl', 1, 3, 1, 1, ''],
      ['text', 'Text', 'text', 'THEME'],
      ['text2', 'Text 2', 'text', '', 2],
      ['text3', 'Text 3', 'text', '', 3],
      ['size', 'Größe', 50, 300, 10, 100, '%'],
      ['speed', 'Geschwindigkeit', 1, 10, 1, 4, '']
    ],
    css: v => fxBounceCss(v),
    m: () => ''
  },
  {
    id: 'calmBg',
    g: 'Effekte',
    l: 'Ruhiger Hintergrund',
    d: 'Ersetzt den Fensterhintergrund durch einen ruhigen dunklen Verlauf mit einem sanften Schimmer in der Akzentfarbe. Gedacht für dunkle Themes mit durchscheinenden Flächen wie liquid.glass; bei deckenden Flächen ist davon kaum etwas zu sehen.',
    /* "html" in front so it also wins over a backdrop a template sets on .tsv-window in its own rules */
    css: () =>
      `html .tsv-window{background:radial-gradient(90% 70% at 20% 0%,color-mix(in srgb,var(--tsv-tint) 20%,transparent),transparent 70%),linear-gradient(170deg,color-mix(in srgb,var(--tsv-tint) 9%,#0B0D1C) 0%,#08091A 100%)!important}`,
    m: () => ''
  }
];

/* ===== Animated overlay effects (pure CSS, so they work in the exported theme) ===== */
function fxVal(id, v, k) {
  const o = OPTS.find(x => x.id === id),
    p = o.params.find(x => x[0] === k);
  const raw = v && typeof v === 'object' && v[k] != null ? v[k] : p[2] === 'text' ? p[3] : p[5];
  if (p[2] === 'text') return String(raw);
  return Math.min(p[3], Math.max(p[2], +raw || p[5]));
}
function fxRand(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* One seamless snow tile: flakes near an edge are drawn again on the opposite side */
function fxSnowTile(size, count, rMin, rMax, alpha, seed) {
  const rnd = fxRand(seed);
  let c = '';
  for (let i = 0; i < count; i++) {
    const x = rnd() * size,
      y = rnd() * size,
      r = rMin + rnd() * (rMax - rMin),
      a = (alpha * (0.6 + rnd() * 0.4)).toFixed(2);
    for (const dx of [-size, 0, size])
      for (const dy of [-size, 0, size]) {
        const cx = x + dx,
          cy = y + dy;
        if (cx + r * 2 < 0 || cx - r * 2 > size || cy + r * 2 < 0 || cy - r * 2 > size) continue;
        c += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 2).toFixed(2)}" fill="url(#f)" opacity="${a}"/>`;
      }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><defs><radialGradient id="f"><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>${c}</svg>`;
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(svg)
      .replace(/%20/g, ' ')
      .replace(/%3D/g, '=')
      .replace(/%3A/g, ':')
      .replace(/%2F/g, '/')
      .replace(/%22/g, "'")
  );
}
function fxSnowCss(v) {
  const amount = fxVal('snow', v, 'amount') / 100,
    speed = fxVal('snow', v, 'speed'),
    sz = fxVal('snow', v, 'size') / 100;
  /* far, middle, near: bigger tiles move further per loop, so nearer flakes fall faster */
  const L = [
    [256, 34, 0.7, 1.3, 0.55, 11],
    [384, 22, 1.3, 2.1, 0.75, 23],
    [512, 10, 2.1, 3.4, 0.95, 37]
  ];
  const urls = L.map(([t, n, a, b, al, seed]) =>
    fxSnowTile(t, Math.max(1, Math.round(n * amount)), a * sz, b * sz, al, seed)
  );
  /* Each depth is its own layer that is moved as a whole (transform), so the graphics card
     shifts a finished image instead of the client repainting the whole window every frame.
     Every layer moves exactly one tile per loop, which makes the loop seamless. */
  const els = ['body::before', '#app::before', '#app::after'];
  const pxs = [0.45, 0.7, 1].map(f => (12 + 14 * speed) * f);
  /* the moving layers reach below the window edge; the window itself must never scroll */
  let css =
    'html,body{overflow:hidden}\n' +
    L.map(
      ([t], i) => `@keyframes tsStudioSnow${i}{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,${t}px,0)}}`
    ).join('\n');
  L.forEach(([t], i) => {
    css += `\n${els[i]}{content:"";position:absolute;left:0;top:-${t}px;width:100%;height:calc(100% + ${t}px);z-index:2147483000;pointer-events:none;background:url("${urls[i]}") 0 0/${t}px ${t}px repeat;will-change:transform;animation:tsStudioSnow${i} ${(t / pxs[i]).toFixed(2)}s linear infinite}`;
  });
  return css;
}
/* texts of the three copies: empty fields fall back to the first filled one */
function fxBounceTexts(v) {
  const t = ['text', 'text2', 'text3'].map(k =>
    fxVal('bounce', v, k)
      .replace(/[\\"\n\r]/g, '')
      .trim()
      .slice(0, 24)
  );
  const fill = t.find(Boolean) || 'THEME';
  return t.map(x => x || fill);
}
function fxBounceCss(v) {
  const count = fxVal('bounce', v, 'count'),
    size = fxVal('bounce', v, 'size') / 100,
    speed = fxVal('bounce', v, 'speed');
  const px = 20 + 22 * speed; /* pixels per second on a 1920 x 1080 window */
  const els = ['body::after', 'html::before', 'html::after'].slice(0, count);
  const texts = fxBounceTexts(v);
  let css = `@keyframes tsStudioBounceX{from{translate:0 0}to{translate:calc(100vw - 100%) 0}}
@keyframes tsStudioBounceY{from{transform:translateY(0)}to{transform:translateY(calc(100vh - 100%))}}
@keyframes tsStudioBounceHue{from{filter:hue-rotate(0deg)}to{filter:hue-rotate(360deg)}}
${els.join(',')}{position:absolute;left:0;top:0;z-index:2147483001;pointer-events:none;box-sizing:border-box;width:max-content;white-space:nowrap;padding:.12em .45em;border:.12em solid currentColor;border-radius:.35em;color:var(--tsv-tint);font:italic 800 ${Math.round(34 * size)}px/1.1 var(--tsv-font-family,sans-serif);letter-spacing:.04em;text-shadow:0 0 .3em color-mix(in srgb,currentColor 45%,transparent)}`;
  els.forEach((e, i) => {
    /* slightly different paths per copy; colour steps exactly when a side wall is hit */
    const tx = ((1920 - 220 * size) / px) * (1 + i * 0.17),
      ty = ((1080 - 60 * size) / px) * (1 + i * 0.11),
      dl = -(i * tx * 0.61).toFixed(2);
    css += `
${e}{content:"${texts[i]}";animation:tsStudioBounceX ${tx.toFixed(2)}s linear ${dl}s infinite alternate,tsStudioBounceY ${ty.toFixed(2)}s linear ${dl}s infinite alternate,tsStudioBounceHue ${(tx * 6).toFixed(2)}s steps(6,end) ${dl}s infinite}`;
  });
  return css;
}
