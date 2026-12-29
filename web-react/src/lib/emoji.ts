// Categorías, listas y cuentas se guardan con un emoji, que el bot usa en sus mensajes.
// La app no muestra emojis: dibuja el ícono parecido, sin cambiar lo guardado.

// Ícono de Tabler y los emojis que representa. Si un emoji está repetido, vale el primero.
const CATALOG: [icon: string, emojis: string][] = [
  ['ti-gas-station', '⛽'],
  ['ti-device-tv', '📺📹📡'],
  ['ti-credit-card', '💳🏧'],
  ['ti-trending-up', '📈💹'],
  ['ti-trending-down', '📉'],
  ['ti-building-bank', '🏦🏛'],
  ['ti-luggage', '🧳'],
  ['ti-receipt', '🧾'],
  ['ti-tag', '🏷'],
  ['ti-repeat', '🔁🔄🔃'],
  ['ti-id', '🪪'],
  ['ti-salad', '🥬🥗🥦'],
  ['ti-pencil', '✏✍'],
  ['ti-meat', '🥩🍖🍗'],
  ['ti-milk', '🥛🍼'],
  ['ti-tool', '🔧🛠🔨⚒🧰⛏🪛🪚👷🚧🪜🧱'],
  ['ti-glass-full', '🍷🥂🍾'],
  ['ti-home', '🏠🏡🏘🛖🏚'],
  ['ti-briefcase', '💼👔🧳👨‍💼👩‍💼'],
  ['ti-building', '🏢🏬🏭🏗🏨🏙🏪🏤🏣⛪🕌'],
  ['ti-broadcast', '🗼🗽🏰🏯🛰'],
  ['ti-car', '🚗🚙🚘🚖🚕🏎🚓🛻🅿'],
  ['ti-truck', '🚚🚛🚜🚒🚑🚐'],
  ['ti-bus', '🚌🚍🚎🚆🚇🚊🚉🚂🚋🚃🚄🚅'],
  ['ti-bike', '🚲🛵🏍🛴🚴'],
  ['ti-plane', '✈🛫🛬🚁🗺🧭'],
  ['ti-ship', '🚢⛵🛥🚤⚓🛳⛴🛶'],
  ['ti-tent', '🏕⛺🎒🥾🎪'],
  ['ti-mountain', '⛰🏔🗻🌋🎿🏂⛷'],
  ['ti-beach', '🏖🏝🌴🥥🌊🏄'],
  ['ti-map-pin', '📍📌🗾'],
  ['ti-world', '🌍🌎🌏🌐🪐'],
  ['ti-shopping-bag', '🛍👜👛👝'],
  ['ti-shopping-cart', '🛒🧺'],
  ['ti-tools-kitchen-2', '🍽🍴🥄🍳🥘🍲🍝🍜🍣🥗🍔🍟🌮🌯🥪🍖🍗🥩🔪👨‍🍳👩‍🍳🥖🍞🥐🧀🥚🍚🌭🥟'],
  ['ti-pizza', '🍕'],
  ['ti-coffee', '☕🍵🧉🫖🥤🧃'],
  ['ti-beer', '🍺🍻🍸🍹🥃'],
  ['ti-apple', '🍎🍏🍐🍊🍋🍌🍉🍇🍓🍒🍑🥭🍍🥝🍅🥑🥕🌽🥒🧅🧄🥔'],
  ['ti-cake', '🎂🍰🧁🍩🍪🍫🍬🍭🍦🍨🍮'],
  ['ti-gift', '🎁🎀'],
  ['ti-confetti', '🎉🎊🥳🎈🪅🪩🎆🎇🎄'],
  ['ti-settings', '⚙🔩🎛🎚'],
  ['ti-palette', '🎨🖌🖍🖼🪄'],
  ['ti-robot', '🤖🦾👾'],
  ['ti-device-laptop', '💻🖥⌨🖱🖨💾💿📀🧑‍💻👨‍💻👩‍💻'],
  ['ti-device-mobile', '📱📞☎📲📳'],
  ['ti-bug', '🐛🐞🪲🦟🕷🐜🪳'],
  ['ti-rocket', '🚀🛸'],
  ['ti-bulb', '💡🔦🕯🧠💭'],
  ['ti-book', '📚📖📕📗📘📙📓📔📒'],
  ['ti-school', '🎓🏫🧑‍🎓👨‍🎓👩‍🎓📐📏✏'],
  ['ti-flask', '🧪🔬🧬⚗🔭🧫'],
  ['ti-notes', '📝📄📃📑📋🗒📜🖊🖋✒📰'],
  ['ti-folder', '📁📂🗂🗃🗄📎🖇'],
  ['ti-package', '📦📮📫📬'],
  ['ti-calendar', '📅📆🗓'],
  ['ti-clock', '⏰⏱⏲⌚⌛⏳🕐🕑🕒🕓🕔🕕🕖🕗🕘🕙🕚🕛🕰'],
  ['ti-chart-bar', '📊'],
  ['ti-cash', '💰💵💴💶💷💸🤑🪙'],
  ['ti-target', '🎯🏁🥅🚩'],
  ['ti-trophy', '🏆🥇🥈🥉🏅🎖👑'],
  ['ti-users', '👥👤👪👨‍👩‍👧👨‍👩‍👦👨‍👩‍👧‍👦👨‍👩‍👦‍👦👨‍👩‍👧‍👧👫👬👭🧑‍🤝‍🧑🙋👦👧👨👩🧑👴👵🤝🫂🤵👰'],
  ['ti-spy', '🕵🥷🎭🥸😎🕶'],
  ['ti-message-circle', '💬🗨🗯📢📣👋📧✉📩📨📥📤💌🗣'],
  ['ti-movie', '🎬🎥📽🎞🍿'],
  ['ti-camera', '📷📸'],
  ['ti-music', '🎵🎶🎸🎹🎤🎧🥁🎺🎷🎻🎼🎙📻'],
  ['ti-device-gamepad-2', '🎮🕹🎲🧩♟🃏🎰🎳'],
  ['ti-barbell', '🏋💪🤸🏃🚶🧘🥊🥋🤾👟'],
  ['ti-ball-football', '⚽🏀🏈⚾🎾🏐🏉🎱🏓🏸🏒🏑'],
  ['ti-pill', '🏥💊💉🩺🩹🦷🧑‍⚕👨‍⚕👩‍⚕😷🤒⚕'],
  ['ti-heart', '❤🧡💛💚💙💜🖤🤍🤎💕💖💗💓💞💘💝😍🥰💑💍❣'],
  ['ti-baby-carriage', '👶🧸🚼🤰👼'],
  ['ti-paw', '🐶🐕🐩🐱🐈🐾🦴🐹🐰🐇🐟🐠🐦🦜🐢🐴🐎'],
  ['ti-plant-2', '🌱🌿🍀🌳🌲🌵🪴🍃🍂🍁🌾🌷🌸🌹🌻🌼🌺💐☘'],
  ['ti-sun', '☀🌞🌅🌄🌤⛅🌈🌇'],
  ['ti-moon', '🌙🌛🌜🌚🌝🌕🌑😴💤🛌🛏🌃'],
  ['ti-cloud', '☁🌧⛈🌩🌨☔🌂☂❄⛄☃🌬🌪'],
  ['ti-wash', '🧹🧼🧽🪣🧴🧻🚿🛁🛀🫧🚽🪥'],
  ['ti-shirt', '👕👗👖🧥👚🧦👠👞👢🧢👒🎩🧣🧤👙🩳'],
  ['ti-door', '🚪'],
  ['ti-key', '🔑🗝'],
  ['ti-lock', '🔒🔐🔓🔏🛡👮🚨'],
  ['ti-scale', '⚖🪪🛂🗳'],
  ['ti-search', '🔍🔎👀👁'],
  ['ti-bell', '🔔🔕🛎'],
  ['ti-alert-triangle', '⚠🚫⛔🛑❗❕‼⁉🆘🔴📛'],
  ['ti-help-circle', '❓❔🤔ℹ'],
  ['ti-link', '🔗⛓'],
  ['ti-plus', '➕🆕🔝'],
  ['ti-check', '✅☑✔👍👌🆗🟢💯'],
  ['ti-x', '❌✖❎👎➖'],
  ['ti-trash', '🗑♻🚮'],
  ['ti-flame', '🔥🧨💥🧯'],
  ['ti-bolt', '⚡🔋🔌🪫'],
  ['ti-star', '⭐🌟✨💫🌠💎'],
  ['ti-mood-smile', '😀😃😄😁😆😅😂🤣🙂🙃😉😊😇😋😜🤩🤗😌🥹😺'],
  ['ti-bookmark', '🔖'],
];

// Un emoji: bandera, tecla, o pictograma con sus modificadores y uniones. Los que son texto por defecto (©, ™, ↔) no cuentan solos.
const PICTO = '(?:\\p{Emoji_Presentation}|(?![©®™ℹ‼⁉\\u2190-\\u21FF\\u2B05-\\u2B07])\\p{Extended_Pictographic}|\\p{Extended_Pictographic}(?=\\uFE0F))(?:\\uFE0F|\\p{Emoji_Modifier})*'
const EMOJI = new RegExp(`(?:\\p{Regional_Indicator}{2}|[#*0-9]\\uFE0F?\\u20E3|${PICTO}(?:\\u200D${PICTO})*)`, 'gu')

const bare = (emoji: string) => emoji.replace(/\uFE0F|\p{Emoji_Modifier}/gu, '')

const BY_EMOJI = new Map<string, string>()
for (const [icon, emojis] of CATALOG) for (const [e] of emojis.matchAll(EMOJI)) if (!BY_EMOJI.has(bare(e))) BY_EMOJI.set(bare(e), icon)

/** Ícono parecido a un emoji guardado, o undefined si no hay ninguno. */
export function iconForEmoji(emoji?: string | null): string | undefined {
  const first = emoji?.match(EMOJI)?.[0]
  if (!first) return undefined
  const clean = bare(first)
  return BY_EMOJI.get(clean) ?? BY_EMOJI.get(clean.split('\u200D')[0])
}

// Los que se pueden elegir para una categoría: se guarda el emoji y se ve su ícono.
export const CATEGORY_ICONS: { emoji: string; label: string }[] = [
  { emoji: '🛒', label: 'Supermercado' }, { emoji: '🍽️', label: 'Comida' }, { emoji: '🍕', label: 'Pizza' }, { emoji: '☕', label: 'Café' },
  { emoji: '🍺', label: 'Bebidas' }, { emoji: '🏠', label: 'Casa' }, { emoji: '💡', label: 'Servicios' }, { emoji: '📱', label: 'Celular' },
  { emoji: '📺', label: 'Suscripciones' }, { emoji: '🚗', label: 'Auto' }, { emoji: '⛽', label: 'Nafta' }, { emoji: '🚌', label: 'Transporte' },
  { emoji: '✈️', label: 'Viajes' }, { emoji: '💊', label: 'Salud' }, { emoji: '👕', label: 'Ropa' }, { emoji: '🎬', label: 'Cine' },
  { emoji: '🎮', label: 'Juegos' }, { emoji: '📚', label: 'Libros' }, { emoji: '🎁', label: 'Regalos' }, { emoji: '🐶', label: 'Mascotas' },
  { emoji: '💼', label: 'Trabajo' }, { emoji: '💳', label: 'Tarjeta' }, { emoji: '💰', label: 'Plata' }, { emoji: '📈', label: 'Inversiones' },
]
