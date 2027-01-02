/** All interface text in Chinese and English. */
import type { StageNo } from "./core";
import type { World } from "./species";

export type Lang = "zh" | "en";

const ZH = {
  appName: "口袋小屋",
  tag: "完成事项，陪它长大",
  hatch: {
    worldLabel: "选择世界包",
    worldTitle: "先选一只陪你",
    worldSub: "从十个世界挑一位初遇伙伴。",
    worldGroupOriginal: "原创世界",
    worldGroupGuest: "来访世界",
    worldCount: "{n} 位",
    worldOrigin: "最初的小屋",
    worldRainlamp: "雨灯町",
    worldWindloom: "晾云坡",
    worldEchoshore: "回音屿",
    worldYuzu: "柚汤谷",
    worldPokemon: "宝可世界",
    worldRoco: "洛克世界",
    worldJojo: "JOJO世界",
    worldKimetsu: "鬼灭世界",
    worldChainsaw: "电锯人世界",
    worldTagOrigin: "一把缺了盖的茶壶，第一次等人回家",
    worldTagRainlamp: "雨夜、青瓦屋和一串暖灯",
    worldTagWindloom: "山脊上晒布，六种风色",
    worldTagEchoshore: "石拱、卷浪与会答话的浅滩",
    worldTagYuzu: "初雪里，一颗柚子裂成了温泉",
    worldTagPokemon: "关都到神奥的老朋友，都在这里",
    worldTagRoco: "洛克王国的老朋友，都在这里",
    worldTagJojo: "八位 JOJO，跨过八个篇章",
    worldTagKimetsu: "炭治郎一行与九柱，相聚紫藤花下",
    worldTagChainsaw: "东京街角，霓虹下各有心思的十位邻居",
    worldShortOrigin: "溪边壶屋，第四杯留给你",
    worldShortRainlamp: "雨夜、青瓦屋和一串暖灯",
    worldShortWindloom: "山脊上晒布，六种风色",
    worldShortEchoshore: "石拱下，浅滩回应潮声",
    worldShortYuzu: "给你留着最暖的一瓣",
    worldShortPokemon: "关都到神奥的老朋友，都在这里",
    worldShortRoco: "洛克王国的老朋友，都在这里",
    worldShortJojo: "八位 JOJO，跨过八个篇章",
    worldShortKimetsu: "十三位伙伴，各有想要守护的人",
    worldShortChainsaw: "十位伙伴，难得有个平静的傍晚",
    switchLabel: "换世界",
    pickLabel: "挑一位伙伴",
    pickCount: "{n} 位初遇伙伴",
    worldAria: "当前世界：{name}，{count}。点击{action}。",
    pickAria: "挑一位伙伴，{count}：{names}",
    petAria: "选择 {name}，{kind}",
    detailAlt: "选中的伙伴：{name}",
    petFoot: "以 Lv.1 幼体回家，往后的成长，慢慢探索",
    nameLabel: "给伙伴起个名字",
    namePlaceholder: "名字",
    confirm: "迎接 {name}",
    errEmpty: "名字不能为空",
    errLong: "最多 12 个字",
    errBad: "名字里有不能用的字符",
    hatching: "孵化中…",
    stageUnlock: "Lv.{lv} 解锁"
  },
  timeLines: {
    dawn: ["早安～露水亮晶晶的，今天也一起加油吧。", "天刚亮，草尖还挂着露水呢。"],
    morning: ["上午好呀，精神满满地开始吧～", "阳光刚刚好，一起把今天的事做完吧。"],
    afternoon: ["午后暖洋洋的，陪我晒会儿太阳吧。", "午后有点犯困……不过有你在就好。"],
    dusk: ["太阳慢慢落下去了，今天辛苦啦。", "天边染成橙色了，歇一歇吧。"],
    twilight: ["天色暗下来咯，灯亮起来，歇一歇吧。", "星星要出来了，今天也快结束啦。"],
    night: ["月亮挂上来了……呼呼，我准备睡啦，晚安。", "夜深了，做个好梦……"]
  },
  home: {
    level: "Lv.{lv}",
    statusTitle: "状态",
    stageNames: ["幼体", "成长期", "完全体"],
    stageFinal: "最终形态",
    stageOnly: "初遇形态",
    done: "已完成 {n} 件事",
    hint: "再完成 {n} 件事到 Lv.{lv}",
    hintFull: "满级啦",
    exp: "经验",
    stats: { satiety: "饱食", mood: "心情", clean: "清洁" },
    words: {
      satiety: ["吃得很饱", "有点饿", "肚子咕咕叫"],
      mood: ["很开心", "还不错", "有点无聊"],
      clean: ["干干净净", "有点灰", "灰扑扑的"]
    },
    care: {
      feed: { label: "喂食", ready: "饱食 +30", full: "今天吃饱啦", effect: "饱食 +30 · 经验 +5" },
      play: { label: "玩耍", ready: "心情 +25", full: "今天玩够啦", effect: "心情 +25 · 经验 +5" },
      clean: { label: "清洁", ready: "清洁 +40", full: "今天洗香啦", effect: "清洁 +40 · 经验 +5" }
    },
    cooldownSec: "冷却 {n}秒",
    cooldownMin: "冷却 {n}分",
    cooldownHour: "冷却 {h}时{m}分",
    cooldownHourOnly: "冷却 {h}小时",
    evolving: "演出中…",
    archive: "档案",
    archiveTitle: "成长档案",
    back: "返回",
    stageNow: "当前",
    days: "陪伴天数",
    dayUnit: "{n} 天",
    totalDone: "陪伴完成事项",
    totalCare: "累计照料次数",
    evolved: "进化时刻",
    evolvedTag: "进化于 {d}",
    evolvedNone: "尚未进化",
    dex: "成长形态",
    codex: "图鉴 · {n}/{total}",
    unknownName: "？？？",
    codexMet: "已点亮",
    codexGrad: "金框毕业",
    codexLocked: "未解锁",
    codexDate: "金框毕业 {d}",
    codexMetDate: "点亮 {d}",
    codexGold: "金框毕业 {n}/{total}",
    awardTitle: "{total} 种伙伴全部相遇",
    awardNote: "喜欢哪只，就再把它养到 Lv.12，为它加上金框。",
    codexOpen: "点击查看它的成长形态",
    codexClose: "关闭",
    master: "图鉴大师",
    masterDesc: "{total} 种伙伴全部相遇，图鉴集齐啦！",
    tabCurrent: "当前伙伴",
    tabDex: "图鉴",
    tabHistory: "回忆录",
    historyLabel: "回忆录 · {n} 位伙伴",
    historyHint: "图鉴记录集齐了哪些物种，回忆录记下你养过的每一只。",
    historyEmpty: "还没有毕业的伙伴。养到满级，它就会留下一条回忆。",
    historyEmptyTitle: "还没有毕业的伙伴",
    historyEmptyDesc: "陪它长到 Lv.12，就能获得金框。这段陪伴也会永久留在这里。",
    historyEmptyCta: "看看当前进度",
    journeyTitle: "成长足迹",
    journeyStart: "初遇伙伴",
    journeyStartDesc: "从{world}回家",
    journeyEvolve: "进化 · {name}",
    journeyEvolveDesc: "解锁新的成长形态",
    journeyEvolveMetDesc: "解锁新的成长形态，并点亮图鉴",
    journeyLit: "点亮图鉴",
    journeyLitDesc: "点亮图鉴的绿色边框",
    journeyFinale: "进化 · {name} · 金框毕业",
    journeyFinaleDesc: "解锁最终形态，把这段陪伴收进回忆录",
    journeyGradDesc: "把这段陪伴收进回忆录",
    historyTasks: "完成事项",
    historyDays: "陪伴天数",
    historyCare: "照料次数",
    historyGrad: "毕业 {d}",
    historyWorld: "来自{name}",
    historyDetail: "伙伴档案",
    newPal: "养一只新伙伴",
    newPalHint: "图鉴按物种永久保留；Lv.12 金框毕业会存入回忆录，未毕业的不留档。",
    confirm: {
      title: "养一只新伙伴？",
      desc: "换伙伴前，先了解现在的养成与图鉴规则：",
      items: [
        "图鉴按物种永久保留：Lv.5 点亮，Lv.12 再镶金框，换伙伴也不会清空。",
        "Lv.12 金框毕业的这一位会单独存入回忆录，随时可以回看。",
        "还没到 Lv.12 的伙伴不会留档；想留住它，就先陪它毕业。",
        "确认后去孵化页挑新伙伴；迎接它时才会换下这一位，没迎接就回来，它还在。新伙伴从 Lv.1 开始。"
      ],
      ack: "我已了解，去选新伙伴",
      cancel: "再陪陪它",
      go: "去选新伙伴"
    },
    notYet: "还没有伙伴",
    xpFloat: "+{n} 经验",
    xpFloatStat: "{k} +{n}",
    levelUp: "升级啦！Lv.{lv}",
    heard: "听说你完成了 {n} 件事！",
    statFull: "{name} 满啦",
    statLabel: { satiety: "饱食", mood: "心情", clean: "清洁" }
  },
  grad: {
    title: "{name} 金框毕业啦！",
    desc: "{name} 已陪你走到 Lv.12，图鉴为它镶上金框。",
    badge: "金框毕业",
    lit: "已点亮",
    gold: "金框",
    unmet: "未相遇",
    progress: "图鉴 {n}/{total}",
    next: "养下一只",
    stay: "继续陪它"
  },
  settings: {
    title: "设置",
    reminder: {
      label: "每天提醒一次",
      desc: "打开后每天最多一条，只在你当天没来过时说「在等你回来看看它」。",
      time: "提醒时间",
      unsupported: "此设备不支持通知",
      saved: "提醒设置已保存"
    },
    sound: { label: "音效", desc: "点击、进食、升级与进化的 8-bit 短音。" },
    data: { label: "养成数据", desc: "名字、等级、形态与照料记录保存在 NextTodo 的插件数据中，随你的账号同步。" },
    privacy: "本插件只读取事项与完成记录，不联网，不修改你的事项，也不做任何统计上报。"
  },
  cards: {
    archiveTitle: "成长图鉴",
    shortStats: { satiety: "饱食", mood: "心情", clean: "清洁" },
    next: "还差 {n} 经验升级",
    max: "已经满级",
    litOne: "已点亮 {n} 位伙伴，",
    litMany: "已点亮 {n} 位伙伴，",
    goldOne: "金框毕业 {n} 只",
    goldMany: "金框毕业 {n} 只"
  },
  panel: {
    open: "口袋小屋",
    pat: "摸摸",
    patDone: "摸到啦",
    feed: "喂食",
    play: "玩耍",
    clean: "清洁",
    detail: "完成这件事，{name} +10 经验 · 距 Lv.{lv} 还差 {n} 件",
    detailFull: "完成这件事，{name} +10 经验 · 已经满级",
    detailGraduate: "完成这件事，{name} +10 经验 · 就能满级啦！",
    notYet: "先去口袋小屋领一只伙伴吧"
  },
  notice: {
    title: "口袋小屋",
    body: "{name}在等你回来看看它",
    stateCorrupt: "有一部分养成数据损坏了，已尽量恢复",
    petCorrupt: "伙伴档案读不出来了，请重新选一只",
    saveFailed: "没保存上，再试一次"
  },
  storage: {
    title: "暂时读不到小屋的存档",
    body: "数据还在，只是现在没读上来。为了不误写，喂养、玩耍、清洁和换伙伴都先停下了，恢复后再继续。",
    panel: "存档暂时读不到，稍后再试",
    agent: "口袋小屋暂时读不到存档，请稍后再试；这次没有改动任何数据。",
    retry: "再试一次",
    retrying: "正在重试…"
  },
  legal: {
    notice: "第三方世界包素材版权归原权利人所有，仅作像素画技术学习与个人娱乐。非官方产品。"
  }
};

const EN: typeof ZH = {
  appName: "Pocket Den",
  tag: "Finish tasks, help it grow",
  hatch: {
    worldLabel: "Choose a world pack",
    worldTitle: "Pick one to stay with you",
    worldSub: "Choose a first friend from ten worlds.",
    worldGroupOriginal: "Originals",
    worldGroupGuest: "Guest worlds",
    worldCount: "{n} pals",
    worldOrigin: "The First Home",
    worldRainlamp: "Rainlamp",
    worldWindloom: "Windloom",
    worldEchoshore: "Echoshore",
    worldYuzu: "Yuzu Vale",
    worldPokemon: "Poke World",
    worldRoco: "Roco World",
    worldJojo: "JOJO World",
    worldKimetsu: "Demon Slayer World",
    worldChainsaw: "Chainsaw Man World",
    worldTagOrigin: "A lidless kettle becomes a home by the creek",
    worldTagRainlamp: "Rainy night, tiled roofs and a string of warm lamps",
    worldTagWindloom: "Cloth on a ridge, six colours of wind",
    worldTagEchoshore: "A sea arch, curling surf and a shore that answers",
    worldTagYuzu: "A hot spring inside a snow-dusted yuzu",
    worldTagPokemon: "Old friends from Kanto to Sinnoh, all here",
    worldTagRoco: "Old friends from Roco Kingdom, all here",
    worldTagJojo: "Eight JoJos, from Phantom Blood to JoJolion",
    worldTagKimetsu: "Tanjiro and friends meet the nine Hashira under the wisteria",
    worldTagChainsaw: "Ten Tokyo neighbours, each with something on their mind",
    worldShortOrigin: "The fourth cup is yours",
    worldShortRainlamp: "Lanterns in the rain",
    worldShortWindloom: "Cloth in six winds",
    worldShortEchoshore: "Echoes in the surf",
    worldShortYuzu: "A warm slice for you",
    worldShortPokemon: "Friends, old and new",
    worldShortRoco: "Friends from Roco Kingdom",
    worldShortJojo: "Eight JoJos, eight sagas",
    worldShortKimetsu: "Thirteen hearts, one promise",
    worldShortChainsaw: "Ten pals on a rare quiet evening",
    switchLabel: "Switch",
    pickLabel: "Pick a partner",
    pickCount: "{n} first friends",
    worldAria: "Current world: {name}, {count}. Activate to {action}.",
    pickAria: "Pick a partner. {count}: {names}.",
    petAria: "Choose {name}, {kind}",
    detailAlt: "Selected partner: {name}",
    petFoot: "Coming home as a Lv.1 hatchling; the rest of its journey is yours to discover.",
    nameLabel: "Name your partner",
    namePlaceholder: "Name",
    confirm: "Welcome {name}",
    errEmpty: "The name can't be empty",
    errLong: "At most 12 characters",
    errBad: "The name has characters that can't be used",
    hatching: "Hatching…",
    stageUnlock: "Unlocks at Lv.{lv}"
  },
  timeLines: {
    dawn: ["Good morning! The dew is sparkling. Let's do our best today.", "The sky is just lightening, and there's dew on the grass."],
    morning: ["Morning! Let's start the day full of energy.", "The sunshine is just right. Let's finish today's tasks together."],
    afternoon: ["Warm afternoon... bask in the sun with me a while.", "A little sleepy this afternoon... glad you're here."],
    dusk: ["The sun is going down. You did well today.", "The sky's turning orange. Time to take a break."],
    twilight: ["It's getting dark; the lights are on. Let's rest a while.", "The stars are coming out. Almost done for today."],
    night: ["The moon is up... yawn, I'm going to sleep. Good night.", "It's late. Sweet dreams..."]
  },
  home: {
    level: "Lv.{lv}",
    statusTitle: "Status",
    stageNames: ["Hatchling", "Growing", "Fully grown"],
    stageFinal: "Final form",
    stageOnly: "First form",
    done: "{n} tasks done",
    hint: "{n} more tasks to Lv.{lv}",
    hintFull: "Max level",
    exp: "XP",
    stats: { satiety: "Satiety", mood: "Mood", clean: "Clean" },
    words: {
      satiety: ["Well fed", "A bit hungry", "Tummy rumbling"],
      mood: ["Very happy", "Doing fine", "A bit bored"],
      clean: ["Squeaky clean", "A bit dusty", "All dusty"]
    },
    care: {
      feed: { label: "Feed", ready: "Satiety +30", full: "Full today", effect: "Satiety +30 · XP +5" },
      play: { label: "Play", ready: "Mood +25", full: "Played today", effect: "Mood +25 · XP +5" },
      clean: { label: "Clean", ready: "Clean +40", full: "Fresh today", effect: "Clean +40 · XP +5" }
    },
    cooldownSec: "Wait {n}s",
    cooldownMin: "Wait {n}m",
    cooldownHour: "Wait {h}h {m}m",
    cooldownHourOnly: "Wait {h}h",
    evolving: "Evolving…",
    archive: "Archive",
    archiveTitle: "Growth file",
    back: "Back",
    stageNow: "Now",
    days: "Days together",
    dayUnit: "{n} days",
    totalDone: "Tasks together",
    totalCare: "Care actions",
    evolved: "Evolved on",
    evolvedTag: "Evolved {d}",
    evolvedNone: "Not evolved yet",
    dex: "Growth stages",
    codex: "Dex · {n}/{total}",
    unknownName: "???",
    codexMet: "Lit",
    codexGrad: "Gold graduate",
    codexLocked: "Locked",
    codexDate: "Gold grad. {d}",
    codexMetDate: "Lit {d}",
    codexGold: "Gold grads {n}/{total}",
    awardTitle: "All {total} companions met",
    awardNote: "Raise any favourite to Lv.12 to add its gold frame.",
    codexOpen: "View its growth forms",
    codexClose: "Close",
    master: "Dex Master",
    masterDesc: "All {total} companions met. Dex complete!",
    tabCurrent: "Current",
    tabDex: "Dex",
    tabHistory: "Memories",
    historyLabel: "Memories · {n} companions",
    historyHint: "The dex tracks which species you've collected; Memories keeps every pal you've raised.",
    historyEmpty: "No graduates yet. Reach max level and a memory is kept here.",
    historyEmptyTitle: "No graduates yet",
    historyEmptyDesc: "Raise a pal to Lv.12 to earn its gold frame. Your story together stays here forever.",
    historyEmptyCta: "See current progress",
    journeyTitle: "Growth journey",
    journeyStart: "First meeting",
    journeyStartDesc: "Home from {world}",
    journeyEvolve: "Evolve · {name}",
    journeyEvolveDesc: "A new form is unlocked",
    journeyEvolveMetDesc: "Unlock a new form and light the Dex",
    journeyLit: "Light the Dex",
    journeyLitDesc: "Light its green frame in the Dex",
    journeyFinale: "Evolve · {name} · Gold graduate",
    journeyFinaleDesc: "Unlock the final form and keep this story in Memories",
    journeyGradDesc: "Keep this story in Memories",
    historyTasks: "Tasks done",
    historyDays: "Days together",
    historyCare: "Care actions",
    historyGrad: "Grad. {d}",
    historyWorld: "From {name}",
    historyDetail: "Companion file",
    newPal: "Raise a new pal",
    newPalHint: "The dex keeps every species. Only Lv.12 gold graduates get a page in Memories.",
    confirm: {
      title: "Raise a new pal?",
      desc: "How growing up and the dex work before you say goodbye:",
      items: [
        "The dex tracks species and is forever: Lv.5 lights an entry, Lv.12 adds its gold frame. A new pal never clears it.",
        "A pal who graduates at Lv.12 gets a page of its own in Memories to revisit anytime.",
        "Pals below Lv.12 aren't saved to Memories. Want to keep this one? Stay together until graduation.",
        "Confirming opens the hatchery to pick a new pal. Nothing changes until you welcome it; come back first and this one is still here. The newcomer starts at Lv.1."
      ],
      ack: "Got it — choose a new pal",
      cancel: "Stay with this one",
      go: "Choose a pal"
    },
    notYet: "No companion yet",
    xpFloat: "+{n} XP",
    xpFloatStat: "{k} +{n}",
    levelUp: "Level up! Lv.{lv}",
    heard: "Heard you finished {n} tasks!",
    statFull: "{name} is full",
    statLabel: { satiety: "Satiety", mood: "Mood", clean: "Clean" }
  },
  grad: {
    title: "{name} · Gold graduation!",
    desc: "{name} reached Lv.12. The dex has added its gold frame.",
    badge: "Gold graduate",
    lit: "Lit",
    gold: "Gold",
    unmet: "Unmet",
    progress: "Dex {n}/{total}",
    next: "Next pal",
    stay: "Keep it company"
  },
  settings: {
    title: "Settings",
    reminder: {
      label: "A daily reminder",
      desc: "At most one a day, only on days you haven't visited, saying it's waiting to see you.",
      time: "Remind at",
      unsupported: "This device doesn't support notifications",
      saved: "Reminder saved"
    },
    sound: { label: "Sound", desc: "Short 8-bit sounds for taps, eating, level-ups and evolving." },
    data: { label: "Your data", desc: "The name, level, form and care records are kept in NextTodo's plugin data and synced with your account." },
    privacy: "This plugin only reads your tasks and completion records. It never goes online, changes your tasks, or collects any analytics."
  },
  cards: {
    archiveTitle: "Growth Archive",
    shortStats: { satiety: "Food", mood: "Mood", clean: "Clean" },
    next: "{n} XP to Lv.{lv}",
    max: "Max level",
    litOne: "{n} partner lit,",
    litMany: "{n} partners lit,",
    goldOne: "{n} gold graduate",
    goldMany: "{n} gold graduates"
  },
  panel: {
    open: "Pocket Den",
    pat: "Pat",
    patDone: "Petted",
    feed: "Feed",
    play: "Play",
    clean: "Clean",
    detail: "Finish this, and {name} gets +10 XP · {n} more to Lv.{lv}",
    detailFull: "Finish this, and {name} gets +10 XP · already max level",
    detailGraduate: "Finish this, and {name} earns +10 XP and reaches max level!",
    notYet: "Hatch a pal in Pocket Den first"
  },
  notice: {
    title: "Pocket Den",
    body: "{name} is waiting for you to come see it",
    stateCorrupt: "Some growth data was damaged and has been restored as best it can be",
    petCorrupt: "Your pal's file couldn't be read. Please pick one again",
    saveFailed: "Couldn't save. Try again"
  },
  storage: {
    title: "Can't read Pocket Den's save right now",
    body: "Your data is still there; it just can't be read at the moment. Feeding, playing, cleaning and switching pals are paused so nothing gets overwritten, and will continue once it's back.",
    panel: "Can't read the save right now. Try again shortly",
    agent: "Pocket Den can't read its save right now. Try again shortly; nothing was changed.",
    retry: "Try again",
    retrying: "Retrying…"
  },
  legal: {
    notice: "Third-party world pack artwork belongs to its respective rights holders. For pixel-art study and personal, non-commercial use only. Unofficial product."
  }
};

export type Ui = typeof ZH;

export function worldName(w: World, t: Ui["hatch"]): string {
  if (w === "origin") return t.worldOrigin;
  if (w === "rainlamp") return t.worldRainlamp;
  if (w === "windloom") return t.worldWindloom;
  if (w === "echoshore") return t.worldEchoshore;
  if (w === "yuzu") return t.worldYuzu;
  if (w === "kimetsu") return t.worldKimetsu;
  if (w === "roco") return t.worldRoco;
  if (w === "jojo") return t.worldJojo;
  if (w === "chainsaw") return t.worldChainsaw;
  return t.worldPokemon;
}

export function ui(lang: Lang): Ui {
  return lang === "en" ? EN : ZH;
}

/** Labels only the forms a species actually has: a Lv.12 level-up is not always an evolution. */
export function stageLabel(t: Ui, forms: StageNo, stage: StageNo): string {
  if (forms === 3) return t.home.stageNames[stage - 1] ?? t.home.stageNames[0];
  if (forms === 2) return stage >= 2 ? t.home.stageFinal : t.home.stageNames[0];
  return t.home.stageOnly;
}

/** Replaces `{key}` placeholders. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all));
}
