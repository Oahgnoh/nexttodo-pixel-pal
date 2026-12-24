// Settings page: daily reminder, sound, data note.
// World choice and starting a new companion now live on the main page's hatch screen.
import "./settings.css";
import "./cartridge.css";
import {
  normalizeTime,
  readSettings,
  saveSettings,
  type Settings
} from "./core";
import { ui, type Lang } from "./i18n";
import { syncReminders } from "./reminders";
import { playSound, setSoundEnabled, unlockAudio } from "./sound";

type SwitchEl = HTMLElement & { checked: boolean };
type TimeEl = HTMLElement & { value: string };
const $ = <T extends HTMLElement>(sel: string): T => document.querySelector<T>(sel)!;
const lang = (): Lang => nt.context.language;
const T = () => ui(lang());

const remindLabel = $("#remindLabel");
const remindDesc = $("#remindDesc");
const remindSwitch = $<SwitchEl>("#remindSwitch");
const remindTimeLabel = $("#remindTimeLabel");
const remindTime = $<TimeEl>("#remindTime");
const timeRow = $("#timeRow");
const remindNote = $("#remindNote");
const soundLabel = $("#soundLabel");
const soundDesc = $("#soundDesc");
const soundSwitch = $<SwitchEl>("#soundSwitch");
const dataLabel = $("#dataLabel");
const dataDesc = $("#dataDesc");
const privacy = $("#privacy");
const setBrandName = $("#setBrandName");
const setBrandTag = $("#setBrandTag");
const setMain = $<HTMLElement>(".set");
const storageNotice = $("#storageNotice");
const storageTitle = $("#storageTitle");
const storageBody = $("#storageBody");
const storageRetry = $<HTMLElement & { textContent: string | null }>("#storageRetry");

const FALLBACK: Settings = { reminderOn: false, reminderTime: "20:00", soundOn: true, world: "origin" };
let settings: Settings = { ...FALLBACK };
/** Last state confirmed by a successful write, used to roll the controls back on failure. */
let lastSaved: Settings | null = null;
/** Pending writes run one after another so fast taps can't land out of order. */
let saveChain: Promise<void> = Promise.resolve();
let writesInFlight = 0;
/** True while the save can't be read: controls are frozen and the notice offers a retry. */
let unavailable = false;
let retrying = false;

function getSwitch(el: SwitchEl): boolean {
  if (typeof (el as { checked?: unknown }).checked === "boolean") return !!(el as { checked?: boolean }).checked;
  return el.hasAttribute("checked");
}

function setSwitch(el: SwitchEl, on: boolean) {
  el.checked = on;
}

function toTitle() {
  const t = T();
  document.documentElement.lang = lang();
  document.title = `${t.appName} · ${t.settings.title}`;
  setBrandName.textContent = t.appName;
  setBrandTag.textContent = t.settings.title;
  remindLabel.textContent = t.settings.reminder.label;
  remindDesc.textContent = t.settings.reminder.desc;
  remindTimeLabel.textContent = t.settings.reminder.time;
  remindTime.setAttribute("aria-label", t.settings.reminder.time);
  remindNote.textContent = t.settings.reminder.unsupported;
  remindSwitch.setAttribute("aria-label", t.settings.reminder.label);
  soundSwitch.setAttribute("aria-label", t.settings.sound.label);
  soundLabel.textContent = t.settings.sound.label;
  soundDesc.textContent = t.settings.sound.desc;
  dataLabel.textContent = t.settings.data.label;
  dataDesc.textContent = t.settings.data.desc;
  privacy.textContent = t.settings.privacy;
  storageTitle.textContent = t.storage.title;
  storageBody.textContent = t.storage.body;
}

function render() {
  toTitle();
  const canNotify = !!nt.context.can?.notify;
  setSwitch(remindSwitch, settings.reminderOn);
  remindSwitch.hidden = !canNotify;
  remindDesc.hidden = !canNotify;
  remindNote.hidden = canNotify;
  timeRow.hidden = !canNotify || !settings.reminderOn;
  if (remindTime.value !== settings.reminderTime) remindTime.value = settings.reminderTime;
  setSwitch(soundSwitch, settings.soundOn);
  setSoundEnabled(settings.soundOn);
  storageNotice.hidden = !unavailable;
  setMain.classList.toggle("is-offline", unavailable);
  storageRetry.toggleAttribute("disabled", retrying);
  storageRetry.textContent = retrying ? T().storage.retrying : T().storage.retry;
}

async function load() {
  // Our own write echoes back as a `data` event; don't pull a value out from under a
  // tap that is still being saved.
  if (writesInFlight > 0) return;
  try {
    const read = await readSettings();
    if (read.unavailable) {
      unavailable = true;
      render();
      return;
    }
    unavailable = false;
    settings = read.settings;
    lastSaved = settings;
  } catch {
    unavailable = true;
  }
  render();
}

/* -------------------------------------------------------------- persistence */

function persistSettings(patch: Partial<Settings>) {
  if (unavailable) {
    render();
    return;
  }
  const reminderChanged = "reminderOn" in patch || "reminderTime" in patch;
  settings = { ...settings, ...patch };
  render();
  const wanted = settings;
  writesInFlight += 1;
  saveChain = saveChain
    .then(async () => {
      try {
        await saveSettings(wanted);
        lastSaved = wanted;
      } catch {
        void Promise.resolve(nt.ui.toast(T().notice.saveFailed)).catch(() => undefined);
        // Roll back only if no newer tap has already replaced this wish.
        if (settings === wanted) {
          let base = lastSaved;
          if (!base) {
            try {
              const read = await readSettings();
              base = read.unavailable ? null : read.settings;
            } catch {
              base = null;
            }
          }
          if (base) {
            settings = base;
          } else {
            unavailable = true;
          }
          render();
        }
      }
      if (reminderChanged) void syncReminders(Date.now(), lang());
    })
    .finally(() => {
      writesInFlight -= 1;
    });
}

remindSwitch.addEventListener("change", () => {
  persistSettings({ reminderOn: getSwitch(remindSwitch) });
});
remindTime.addEventListener("change", () => {
  persistSettings({ reminderTime: normalizeTime(remindTime.value, settings.reminderTime) });
});
soundSwitch.addEventListener("change", () => {
  const on = getSwitch(soundSwitch);
  setSoundEnabled(on);
  if (on) {
    unlockAudio();
    playSound("tap");
  }
  persistSettings({ soundOn: on });
});
storageRetry.addEventListener("click", () => {
  if (retrying || writesInFlight > 0) return;
  retrying = true;
  render();
  void load().finally(() => {
    retrying = false;
    render();
  });
});

nt.on("data", () => void load());
nt.on("context", () => {
  // A language change must refresh the visible labels even while a save is in flight;
  // reloading settings then would be skipped, so redraw what we already have.
  if (writesInFlight > 0) render();
  else void load();
});
void load();
