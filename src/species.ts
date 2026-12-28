/** Every species: the First Home trio, the original world packs, and the Pokémon/Roco families in their worlds. */
import { POKEMON_FAMILIES } from "./pokemon-sprites";
import { POKEMON2_FAMILIES } from "./pokemon2-sprites";
import { POKEMON3_FAMILIES } from "./pokemon3-sprites";
import { POKEMON4_FAMILIES } from "./pokemon4-sprites";
import { ROCO_FAMILIES } from "./roco-sprites";
import { RAINLAMP_FAMILIES } from "./rainlamp-sprites";
import { WINDLOOM_FAMILIES } from "./windloom-sprites";
import { ECHOSHORE_FAMILIES } from "./echoshore-sprites";
import { YUZU_FAMILIES } from "./yuzu-sprites";
import { JOJO_FAMILIES } from "./jojo-sprites";
import { KIMETSU_FAMILIES } from "./kimetsu-sprites";
import type { DayPart } from "./core";

/** A world is the set of companions that share one hatch pool; picked in the settings page. */
/** Hatch worlds. The four Poke families share one world since v2.21.0; older saves map through normalizeWorld(). */
export type World = "origin" | "rainlamp" | "windloom" | "echoshore" | "yuzu" | "pokemon" | "roco" | "jojo" | "kimetsu";
export type PokeId = (typeof POKEMON_FAMILIES)[number] | (typeof POKEMON2_FAMILIES)[number] | (typeof POKEMON3_FAMILIES)[number] | (typeof POKEMON4_FAMILIES)[number];
export type RocoId = (typeof ROCO_FAMILIES)[number];
export type JojoId = (typeof JOJO_FAMILIES)[number];
export type RainId = (typeof RAINLAMP_FAMILIES)[number];
export type WindloomId = (typeof WINDLOOM_FAMILIES)[number];
export type EchoshoreId = (typeof ECHOSHORE_FAMILIES)[number];
export type YuzuId = (typeof YUZU_FAMILIES)[number];
export type KimetsuId = (typeof KIMETSU_FAMILIES)[number];
export type OriginId = "sprout" | "ember" | "aqua";
export type EmbeddedId = OriginId | PokeId | RocoId | JojoId | RainId | WindloomId | EchoshoreId | YuzuId | KimetsuId;
export type Species = OriginId | EmbeddedId;
export type Lang = "zh" | "en";

export interface SpeciesLines {
  greet: string[];
  pat: string[];
  dream: string[];
  lift: string[];
  drop: string[];
  eat: string[];
  play: string[];
  clean: string[];
  hungry: string[];
  bored: string[];
  dirty: string[];
  evolve: string[];
  level: string[];
  dizzy: string[];
  ok: string[];
  max: string[];
  /** Optional per-day-part lines; when a part is omitted the shared `timeLines` in i18n are used. */
  time?: Partial<Record<DayPart, string[]>>;
}

export interface SpeciesInfo {
  id: Species;
  world: World;
  color: string;
  tag: Record<Lang, string>;
  names: Record<Lang, [string, string, string]>;
  /** Levels that change the visible form; omitted keeps the original two evolutions at Lv.5 and Lv.12. */
  evolvesAt?: readonly [] | readonly [number] | readonly [number, number];
  intro: Record<Lang, string>;
  lines: Record<Lang, SpeciesLines>;
}

// Original world packs always come before third-party packs.
export const WORLDS: World[] = ["origin", "rainlamp", "windloom", "echoshore", "yuzu", "pokemon", "roco", "jojo", "kimetsu"];
export const ORIGIN_IDS: OriginId[] = ["sprout", "ember", "aqua"];
export const SPECIES_IDS: Species[] = [...ORIGIN_IDS, ...RAINLAMP_FAMILIES, ...WINDLOOM_FAMILIES, ...ECHOSHORE_FAMILIES, ...YUZU_FAMILIES, ...POKEMON_FAMILIES, ...POKEMON2_FAMILIES, ...POKEMON3_FAMILIES, ...POKEMON4_FAMILIES, ...ROCO_FAMILIES, ...JOJO_FAMILIES, ...KIMETSU_FAMILIES];
export const SPECIES_IDS_BY_WORLD: Record<World, Species[]> = {
  origin: [...ORIGIN_IDS],
  rainlamp: [...RAINLAMP_FAMILIES],
  windloom: [...WINDLOOM_FAMILIES],
  echoshore: [...ECHOSHORE_FAMILIES],
  yuzu: [...YUZU_FAMILIES],
  pokemon: [...POKEMON_FAMILIES, ...POKEMON2_FAMILIES, ...POKEMON3_FAMILIES, ...POKEMON4_FAMILIES],
  roco: [...ROCO_FAMILIES],
  jojo: [...JOJO_FAMILIES],
  kimetsu: [...KIMETSU_FAMILIES]
};

/** The three first-meeting silhouettes shown on a world's cover and in the world picker.
 *  Later evolutions are deliberately left for the player to discover in the dex. */
export const WORLD_COVERS: Record<World, Species[]> = {
  origin: [...ORIGIN_IDS],
  rainlamp: [...RAINLAMP_FAMILIES],
  windloom: [...WINDLOOM_FAMILIES],
  echoshore: [...ECHOSHORE_FAMILIES],
  yuzu: [...YUZU_FAMILIES],
  pokemon: ["bulba", "char", "squirtle"],
  roco: ["miao", "spark", "bubbl"],
  jojo: ["jonathan", "joseph", "jotaro"],
  kimetsu: ["giyu", "tanjiro", "nezuko"]
};

/** True for species backed by embedded sprite frames (all worlds, including the original home since v2.11.0). */
export function hasSpriteFrames(sp: Species): sp is EmbeddedId {
  return (
    (ORIGIN_IDS as readonly string[]).includes(sp) ||
    (POKEMON_FAMILIES as readonly string[]).includes(sp) ||
    (POKEMON2_FAMILIES as readonly string[]).includes(sp) ||
    (POKEMON3_FAMILIES as readonly string[]).includes(sp) ||
    (POKEMON4_FAMILIES as readonly string[]).includes(sp) ||
    (ROCO_FAMILIES as readonly string[]).includes(sp) ||
    (JOJO_FAMILIES as readonly string[]).includes(sp) ||
    (RAINLAMP_FAMILIES as readonly string[]).includes(sp) ||
    (WINDLOOM_FAMILIES as readonly string[]).includes(sp) ||
    (ECHOSHORE_FAMILIES as readonly string[]).includes(sp) ||
    (YUZU_FAMILIES as readonly string[]).includes(sp) ||
    (KIMETSU_FAMILIES as readonly string[]).includes(sp)
  );
}

export function isWorld(v: unknown): v is World {
  return v === "origin" || v === "rainlamp" || v === "windloom" || v === "echoshore" || v === "yuzu" || v === "pokemon" || v === "roco" || v === "jojo" || v === "kimetsu";
}

/** v2.20 and earlier stored four separate Poke worlds. All map to the merged Poke World on read. */
export function normalizeWorld(v: unknown): World | null {
  if (v === "pokemon2" || v === "pokemon3" || v === "pokemon4") return "pokemon";
  return isWorld(v) ? v : null;
}

export function speciesIdsForWorld(world: World): Species[] {
  return SPECIES_IDS_BY_WORLD[world] || SPECIES_IDS_BY_WORLD.origin;
}

// The chooser leads with the main four; keep the existing dex and world cover order.
const KIMETSU_HATCH_ORDER: readonly KimetsuId[] = [
  "tanjiro", "nezuko", "zenitsu", "inosuke", "giyu", "shinobu", "rengoku",
  "tengen", "mitsuri", "obanai", "muichiro", "sanemi", "gyomei"
];

export function speciesIdsForHatch(world: World): readonly Species[] {
  return world === "kimetsu" ? KIMETSU_HATCH_ORDER : speciesIdsForWorld(world);
}

export const SPECIES: Record<Species, SpeciesInfo> = {
  sprout: {
    id: "sprout",
    world: "origin",
    color: "#4C9A51",
    tag: { zh: "草", en: "Grass" },
    names: { zh: ["芽团", "叶角兽", "森冠兽"], en: ["Sprout", "Leafhorn", "Forestcrown"] },
    intro: { zh: "慢悠悠的，喜欢晒太阳", en: "Easygoing, loves basking in the sun" },
    lines: {
      zh: {
        greet: ["请多关照，我会慢慢长大的。", "你好呀，以后就拜托你啦。"],
        pat: ["唔……再晒一会儿太阳。", "（眯起眼睛）舒服。", "你回来啦，我一直在这儿。", "慢慢来，不着急。"],
        dream: ["唔……梦见一片草地……", "（翻身）再睡五分钟……", "太阳……暖……"],
        lift: ["哇——放我下来。", "这里的风好大……", "……高处的太阳更好晒。"],
        drop: ["呼，落地了。", "还是垫子最舒服。", "稳稳的。"],
        eat: ["青苔团子，慢慢嚼……", "唔，是青草的味道。", "一口一口，吃得饱饱的。"],
        play: ["风来了——", "叶子都在晃，好好玩。", "再滚一圈！"],
        clean: ["雨水冲一冲，亮晶晶。", "叶子干净了。", "像刚下过雨一样清爽。"],
        hungry: ["叶子……有点蔫了。", "肚子咕咕叫……"],
        bored: ["有点无聊……陪我坐一会儿吧。", "今天还没一起玩呢。"],
        dirty: ["身上沾了泥巴……", "叶子灰扑扑的。"],
        evolve: ["叶子变多了，能替你遮太阳啦。", "我好像……长大了！"],
        level: ["又长大了一点！", "感觉根扎得更深了。"],
        dizzy: ["唔……有点晕……", "眼前全是小星星……"],
        ok: ["晒着太阳，状态很好。", "叶子精神着呢。"],
        max: ["满级啦！谢谢你一直陪着我。", "我已经长成最大的样子啦。"]
      },
      en: {
        greet: ["Nice to meet you. I'll grow up slowly.", "Hello there. I'm in your care now."],
        pat: ["Mm... a little more sun.", "(squints) That's nice.", "You're back. I've been right here.", "Take your time."],
        dream: ["Mm... dreaming of a meadow...", "(rolls over) Five more minutes...", "Sun... so warm..."],
        lift: ["Whoa, put me down!", "It's windy up here...", "...the sun is better from up high."],
        drop: ["Phew, back down.", "The mat is the comfiest.", "Nice and steady."],
        eat: ["Moss dumpling, chew slowly...", "Mm, tastes like fresh grass.", "One bite at a time."],
        play: ["Here comes the breeze!", "The leaves are all swaying, fun!", "One more roll!"],
        clean: ["A rinse in the rain, all sparkly.", "My leaves are clean.", "Fresh as just after rain."],
        hungry: ["My leaves... are a bit droopy.", "My tummy is rumbling..."],
        bored: ["A little bored... sit with me a while.", "We haven't played yet today."],
        dirty: ["I got mud on me...", "My leaves look dusty."],
        evolve: ["More leaves! I can shade you now.", "I think... I've grown up!"],
        level: ["A little bigger!", "My roots feel deeper."],
        dizzy: ["Ugh... a bit dizzy...", "I see little stars everywhere..."],
        ok: ["Basking in the sun, feeling fine.", "My leaves are perky."],
        max: ["Maxed out! Thanks for staying with me.", "I've grown as big as I can get."]
      }
    }
  },
  ember: {
    id: "ember",
    world: "origin",
    color: "#D96A2B",
    tag: { zh: "火", en: "Fire" },
    names: { zh: ["炭团", "焰尾兽", "炎冠兽"], en: ["Cinder", "Flametail", "Blazecrest"] },
    intro: { zh: "有点吵，但暖乎乎的", en: "A bit noisy, but warm as can be" },
    lines: {
      zh: {
        greet: ["请多关照！我会很吵的！", "来啦来啦！以后一起玩！"],
        pat: ["再摸一下！就一下！", "嘿嘿，我可暖了！", "你来啦！今天也要元气满满！", "抱紧一点也没关系！"],
        dream: ["呼……梦到在晒太阳……", "（尾巴一抖）火星别乱飞……", "嗯……再睡一回合……"],
        lift: ["哇——要飞起来啦！", "放我下来！我自己能蹦！", "这里……风景还不错？"],
        drop: ["呼，落地了！", "看我的落地姿势！", "嘿嘿，稳得很。"],
        eat: ["烤栗子！咔嚓咔嚓！", "烫烫烫——好吃！", "再来一口！"],
        play: ["接球！接球！", "再抛高一点！", "这次一定接住！"],
        clean: ["冲一冲，火星更旺了！", "凉快！再来点水！", "洗完毛更亮了。"],
        hungry: ["火苗……快灭了……", "饿得冒不出火星了……"],
        bored: ["好想蹦一蹦啊——", "陪我玩一会儿嘛！", "再不玩我就要着火了。"],
        dirty: ["尾巴灰扑扑的……", "身上都是灰……"],
        evolve: ["呼——尾巴要烧起来啦！", "我好像……长大了！"],
        level: ["又变强了一点！", "看我的新火苗！"],
        dizzy: ["唔……火苗在转圈……", "脑袋里噼里啪啦……"],
        ok: ["精神满满，状态很好！", "尾巴烧得旺着呢！"],
        max: ["满级啦！谢谢你不嫌我吵！", "我要一直暖着你！"]
      },
      en: {
        greet: ["Nice to meet you! I'm going to be noisy!", "Hey hey! Let's play from now on!"],
        pat: ["One more! Just one!", "Hehe, I'm nice and warm!", "You're here! Let's have a great day!", "You can hug tighter!"],
        dream: ["Zzz... dreaming of sunbathing...", "(tail twitches) Don't let the sparks fly...", "Mm... one more sleep round..."],
        lift: ["Whoa, I'm flying!", "Put me down! I can hop myself!", "The view... isn't bad up here?"],
        drop: ["Phew, landed!", "Watch my landing pose!", "Hehe, rock solid."],
        eat: ["Roasted chestnut! Crunch crunch!", "Hot hot hot, so good!", "One more bite!"],
        play: ["Throw it! Throw it!", "Higher this time!", "I'll catch it for sure!"],
        clean: ["A rinse makes my flame burn brighter!", "Cool! More water!", "My fur shines after a wash."],
        hungry: ["My flame... is almost out...", "Too hungry to spark..."],
        bored: ["I really want to bounce!", "Come play with me a little!", "Another minute and I'll catch fire."],
        dirty: ["My tail is all grey...", "I'm covered in ash..."],
        evolve: ["Hoo, my tail is going to blaze!", "I think... I've grown up!"],
        level: ["A bit stronger!", "Look at my new flame!"],
        dizzy: ["Ugh... my flame is spinning...", "Crackle crackle in my head..."],
        ok: ["Full of energy, feeling great!", "My tail is burning bright!"],
        max: ["Maxed out! Thanks for putting up with my noise!", "I'll keep you warm forever!"]
      }
    }
  },
  aqua: {
    id: "aqua",
    world: "origin",
    color: "#3C86C6",
    tag: { zh: "水", en: "Water" },
    names: { zh: ["泡团", "浪鳍兽", "澜冠兽"], en: ["Dewdrop", "Wavefin", "Tidecrest"] },
    intro: { zh: "黏人的，喜欢冒泡泡", en: "Clingy, loves blowing bubbles" },
    lines: {
      zh: {
        greet: ["请多关照……我会很黏人的。", "咕嘟。以后，就一起吧……"],
        pat: ["咕嘟……你的手好暖。", "蹭蹭。", "不要走嘛……", "再摸一会儿嘛……"],
        dream: ["咕嘟……梦里也有你……", "（冒了个泡）别走远……", "嗯……水好暖……"],
        lift: ["诶诶诶——离地了……", "慢一点，我会晃出来……", "上面……有点凉。"],
        drop: ["呼……落地了。", "还是这里安心。", "没洒出来！"],
        eat: ["海盐果冻！咕嘟咕嘟~", "滑滑的，好入口。", "再来一个……"],
        play: ["球……球滚走了！", "慢一点，我追不上……", "咕嘟！碰到了！"],
        clean: ["泡泡浴最舒服了。", "亮晶晶的……喜欢。", "水泡又亮起来了。"],
        hungry: ["肚子咕噜咕噜……", "水泡都瘪了一点……"],
        bored: ["不要走嘛……", "有点无聊……陪我嘛。", "咕嘟……好安静。"],
        dirty: ["水泡都不亮了……", "身上黏黏的……"],
        evolve: ["我长大了，还是想黏着你。", "我好像……长大了！"],
        level: ["好像又长大了一点点。", "水泡更大了。"],
        dizzy: ["咕嘟……冒了好多泡泡……", "转得我眼睛都花了……"],
        ok: ["咕嘟咕嘟，状态很好。", "水泡亮晶晶的。"],
        max: ["满级啦……谢谢你没嫌我黏人。", "长长的一生，都想跟着你。"]
      },
      en: {
        greet: ["Nice to meet you... I'll be clingy.", "Blub. From now on... let's be together."],
        pat: ["Blub... your hand is so warm.", "Nuzzle.", "Don't go yet...", "A little longer..."],
        dream: ["Blub... you're in my dream too...", "(blows a bubble) Don't wander off...", "Mm... the water is warm..."],
        lift: ["Whoa, off the ground...", "Slowly, I'll slosh out...", "It's... a bit chilly up here."],
        drop: ["Phew... back down.", "This is where I feel safe.", "Didn't spill!"],
        eat: ["Sea-salt jelly! Blub blub.", "Slippery, easy to eat.", "One more..."],
        play: ["Ball... the ball rolled away!", "Slower, I can't keep up...", "Blub! Got it!"],
        clean: ["Bubble baths are the best.", "All sparkly... I like it.", "My bubble shines again."],
        hungry: ["My tummy is gurgling...", "My bubble is a little flat..."],
        bored: ["Don't go...", "A little bored... stay with me.", "Blub... so quiet."],
        dirty: ["My bubble looks dull...", "I feel sticky..."],
        evolve: ["I've grown, but I still want to stay close.", "I think... I've grown up!"],
        level: ["A tiny bit bigger.", "My bubble got bigger."],
        dizzy: ["Blub... so many bubbles...", "Everything is spinning..."],
        ok: ["Blub blub, feeling fine.", "My bubble is sparkly."],
        max: ["Maxed out... thanks for never minding my clinging.", "I want to stay with you my whole long life."]
      }
    }
  },
  bulba: {
    id: "bulba",
    world: "pokemon",
    color: "#429484",
    tag: { zh: "草", en: "Grass" },
    names: { zh: ["妙蛙种子", "妙蛙草", "妙蛙花"], en: ["Bulbasaur", "Ivysaur", "Venusaur"] },
    intro: { zh: "背上的种子会慢慢长大开花", en: "The seed on its back slowly grows into a flower" },
    lines: {
      zh: {
        greet: ["妙蛙妙蛙！以后请多关照。", "种子……正在发芽呢，你好呀。"],
        pat: ["妙蛙～晒着太阳真舒服。", "（眯起眼）再摸摸吧。", "叶子和种子都暖洋洋的。"],
        dream: ["唔……梦见一大片阳光……", "（翻了个身）种子……再长大一点……"],
        lift: ["哇、哇——种子要滑下去了！", "上面的风好大……"],
        drop: ["咚，落地了。", "还是草地最舒服。"],
        eat: ["营养土团子，嚼嚼……", "唔，今天的味道不错。", "慢慢吃，才长得大。"],
        play: ["种子在晃，好好玩！", "滚一圈，再滚一圈！"],
        clean: ["雨水冲一冲，叶子亮亮的。", "种子也洗干净了。"],
        hungry: ["种子……有点蔫了。", "肚子咕咕叫……"],
        bored: ["陪我晒会儿太阳吧。", "有点无聊……你在忙什么？"],
        dirty: ["叶子上沾了泥……", "种子灰扑扑的……"],
        evolve: ["花苞鼓起来了，我长大了！", "背上的种子……要开花了！"],
        level: ["又长大了一点！", "叶子更有力气了。"],
        dizzy: ["妙蛙……眼前在转圈……", "种子晃得我头晕……"],
        ok: ["晒够太阳，状态很好。", "种子精神着呢。"],
        max: ["满级啦！开出了最大的花，谢谢你。", "我已经长成最壮的样子啦。"]
      },
      en: {
        greet: ["Bulba-bulba! I'm in your care.", "The seed is sprouting... hello there."],
        pat: ["Bulba~ basking feels so nice.", "(squints) A little more, please.", "My leaves and seed feel warm."],
        dream: ["Mm... dreaming of a wide sunny field...", "(rolls over) Seed... grow a little more..."],
        lift: ["W-whoa, my seed is sliding off!", "It's so windy up here..."],
        drop: ["Thud, back down.", "Grass is the comfiest."],
        eat: ["Nutrient soil ball, chew chew...", "Mm, today's tastes good.", "Eat slowly to grow big."],
        play: ["My seed is wobbling, fun!", "One roll, and another!"],
        clean: ["A rinse in the rain, leaves shining.", "The seed is clean too."],
        hungry: ["My seed... is drooping a bit.", "My tummy is rumbling..."],
        bored: ["Sit in the sun with me a while.", "A little bored... what are you doing?"],
        dirty: ["There's mud on my leaves...", "My seed looks dusty..."],
        evolve: ["My bud is swelling. I've grown!", "The seed on my back... is about to bloom!"],
        level: ["A little bigger!", "My leaves feel stronger."],
        dizzy: ["Bulba... everything is spinning...", "My seed is swaying and I'm dizzy..."],
        ok: ["Plenty of sun, feeling great.", "My seed is perky."],
        max: ["Maxed out! My flower is fully open, thank you.", "I've grown as big as I can!"]
      }
    }
  },
  char: {
    id: "char",
    world: "pokemon",
    color: "#D66342",
    tag: { zh: "火", en: "Fire" },
    names: { zh: ["小火龙", "火恐龙", "喷火龙"], en: ["Charmander", "Charmeleon", "Charizard"] },
    intro: { zh: "尾巴上的火苗会跟着心情跳", en: "The flame on its tail flickers with its mood" },
    lines: {
      zh: {
        greet: ["小火！以后我来守护你。", "嘿，我叫小火龙，请多指教！"],
        pat: ["尾巴的火旺了一点！", "唔……再摸摸头顶。", "有你在，火苗都暖和。"],
        dream: ["呼……梦里在烤火……", "（尾巴轻轻摆）好暖和……"],
        lift: ["哇！小心我的尾巴！", "放我下来，火花要掉了！"],
        drop: ["稳稳落地！", "呼，火苗没灭。"],
        eat: ["烤果子最香了！", "啊呜一口，好吃！", "再加一点，火会更旺。"],
        play: ["接住火球！", "再扔高一点！"],
        clean: ["尾巴上的火不会被浇灭的。", "洗干净了，鳞片亮亮的。"],
        hungry: ["火苗变小了……", "肚子饿，尾巴都快烧不动了……"],
        bored: ["陪我玩会儿火吧？", "有点无聊，尾巴都懒得动了。"],
        dirty: ["身上全是灰……", "灰尘呛得火苗直咳嗽。"],
        evolve: ["我长出角了！火也更旺了！", "看，我的火苗比以前大吧！"],
        level: ["火苗又蹿高了一截！", "力量上来了！"],
        dizzy: ["糟了……脑袋和火苗一起转……", "眼前全是火星……"],
        ok: ["尾巴烧得正旺！", "状态超好！"],
        max: ["满级！我的火能把夜空照亮！", "现在的我，谁都不怕！"]
      },
      en: {
        greet: ["Char! I'll look out for you.", "Hey, I'm Charmander. Nice to meet you!"],
        pat: ["My tail flame just got brighter!", "Mm... pat my head again.", "With you here, my flame feels warm."],
        dream: ["Zzz... roasting by a fire in my dream...", "(tail sways) So warm..."],
        lift: ["Whoa! Watch my tail!", "Put me down, sparks are falling!"],
        drop: ["Landed cleanly!", "Phew, my flame didn't go out."],
        eat: ["Roasted berries are the best!", "Chomp, delicious!", "A little more will stoke my fire."],
        play: ["Catch my fireball!", "Throw it higher!"],
        clean: ["My tail flame won't be put out.", "All clean, my scales are shiny."],
        hungry: ["My flame is getting small...", "So hungry my tail is flickering..."],
        bored: ["Play with my flame a while?", "Bored... even my tail is lazy."],
        dirty: ["I'm covered in dust...", "The dust is making my flame sputter."],
        evolve: ["I have a horn now! And a bigger flame!", "Look, my flame is bigger than before!"],
        level: ["My flame shot up a notch!", "I feel stronger!"],
        dizzy: ["Uh oh... my head and flame are spinning...", "Sparks everywhere..."],
        ok: ["My tail is burning bright!", "Feeling really good!"],
        max: ["Maxed out! My fire can light up the night!", "Nothing scares me now!"]
      }
    }
  },
  squirtle: {
    id: "squirtle",
    world: "pokemon",
    color: "#3C86C6",
    tag: { zh: "水", en: "Water" },
    names: { zh: ["杰尼龟", "卡咪龟", "水箭龟"], en: ["Squirtle", "Wartortle", "Blastoise"] },
    intro: { zh: "龟壳结结实实，最爱玩水", en: "A sturdy shell and a love for water" },
    lines: {
      zh: {
        greet: ["杰尼杰尼！以后一起玩水吧。", "你好！我叫杰尼龟。"],
        pat: ["嘿嘿，壳上凉凉的。", "再拍拍背吧。", "杰尼～舒服。"],
        dream: ["咕噜……在水里游来游去……", "（缩进壳里）再睡一会儿……"],
        lift: ["诶！壳要滑下去了！", "放我下来，我恐高！"],
        drop: ["稳稳落地，壳没磕到。", "呼，还是地上踏实。"],
        eat: ["海鲜团子，一口一个！", "嚼嚼……水分很足。"],
        play: ["水球来啦！", "泡泡别破呀……"],
        clean: ["泡水最开心了！", "壳刷得亮亮的。"],
        hungry: ["肚子扁扁的……", "没力气吐泡泡了……"],
        bored: ["来打水仗吧！", "有点无聊……想玩水。"],
        dirty: ["壳上黏黏的……", "泡泡都变浑了……"],
        evolve: ["我的尾巴卷起来了！", "我长高了，壳也更硬了！"],
        level: ["又结实了一点！", "喷水的力气变大了。"],
        dizzy: ["咕噜咕噜……转得我想吐泡泡……", "天旋地转的……"],
        ok: ["壳亮亮的，状态很好。", "水里泡过，神清气爽。"],
        max: ["满级！背上的水炮超有威力！", "现在的我，能保护你了。"]
      },
      en: {
        greet: ["Squirtle-squirtle! Let's play in the water.", "Hi! I'm Squirtle."],
        pat: ["Hehe, my shell is cool to the touch.", "Pat my shell again.", "Squirtle~ that's nice."],
        dream: ["Blub... swimming around in my dream...", "(tucks into shell) Five more minutes..."],
        lift: ["Hey! My shell is slipping!", "Put me down, I'm scared of heights!"],
        drop: ["Landed safely, shell intact.", "Phew, the ground is better."],
        eat: ["Sea-dumplings, one bite each!", "Chew chew... so juicy."],
        play: ["Water ball incoming!", "Don't pop the bubble..."],
        clean: ["Soaking is the best!", "My shell is scrubbed shiny."],
        hungry: ["My tummy is flat...", "I'm too weak to blow bubbles..."],
        bored: ["Let's have a water fight!", "Bored... I want to play in water."],
        dirty: ["My shell feels sticky...", "My bubbles are cloudy..."],
        evolve: ["My tail curled up!", "I'm taller, and my shell is harder!"],
        level: ["A bit tougher!", "My water jet is stronger."],
        dizzy: ["Blub blub... spinning makes me want to blow bubbles...", "The whole world is spinning..."],
        ok: ["Shell shining, feeling great.", "A dip in the water refreshes me."],
        max: ["Maxed out! My cannons are powerful!", "Now I can protect you too."]
      }
    }
  },
  pika: {
    id: "pika",
    world: "pokemon",
    color: "#C9A227",
    tag: { zh: "电", en: "Electric" },
    names: { zh: ["皮丘", "皮卡丘", "雷丘"], en: ["Pichu", "Pikachu", "Raichu"] },
    intro: { zh: "脸颊的电气袋会噼啪作响", en: "The electric sacs in its cheeks crackle" },
    lines: {
      zh: {
        greet: ["皮卡皮卡！请多关照！", "皮丘！以后一起玩吧。"],
        pat: ["皮卡～毛都竖起来了。", "再摸一下！", "嘿嘿，最喜欢你了。"],
        dream: ["皮卡……梦见好多苹果……", "（耳朵抖了抖）唔……再睡一下……"],
        lift: ["皮？！要飞起来了！", "放我下来，我有点怕高……"],
        drop: ["啪嗒，落地！", "呼，尾巴没着地。"],
        eat: ["番茄酱味的果子！", "啊呜，好吃得尾巴都翘起来了。"],
        play: ["接住我的电球！", "蹦蹦跳跳最开心！"],
        clean: ["洗得毛茸茸的！", "电一下子精神了。"],
        hungry: ["脸颊……不噼啪了……", "肚子饿了，没电了……"],
        bored: ["皮卡……陪我玩嘛。", "尾巴都垂下来了。"],
        dirty: ["毛上都是灰……", "灰扑扑的，电都弱了。"],
        evolve: ["皮卡！我变强啦！", "看，我的耳朵更长了！"],
        level: ["脸颊的电更足了！", "又变强一点！"],
        dizzy: ["皮……眼前好多小星星……", "被自己电晕了……"],
        ok: ["皮卡皮卡！状态超好！", "全身都是电！"],
        max: ["满级！我的十万伏特超厉害！", "谢谢你一直陪着我，皮卡！"]
      },
      en: {
        greet: ["Pika-pika! Nice to meet you!", "Pichu! Let's play together."],
        pat: ["Pika~ my fur is all tingly.", "One more pat!", "Hehe, I like you best."],
        dream: ["Pika... dreaming of lots of apples...", "(ears twitch) Mm... a little longer..."],
        lift: ["Pika?! I'm flying!", "Put me down, I'm a bit scared of heights..."],
        drop: ["Pat, back on the ground!", "Phew, my tail didn't touch down."],
        eat: ["Ketchup-flavored berries!", "Chomp, so good my tail sticks up."],
        play: ["Catch my spark ball!", "Hopping around is the best!"],
        clean: ["All fluffy and clean!", "I feel all charged up."],
        hungry: ["My cheeks... stopped crackling...", "I'm hungry and out of charge..."],
        bored: ["Pika... play with me.", "My tail is drooping."],
        dirty: ["My fur is all dusty...", "So dusty my sparks are weak."],
        evolve: ["Pika! I got stronger!", "Look, my ears are longer!"],
        level: ["More zap in my cheeks!", "A little stronger!"],
        dizzy: ["Pika... little stars everywhere...", "I zapped myself dizzy..."],
        ok: ["Pika-pika! Feeling great!", "I'm full of charge!"],
        max: ["Maxed out! My Thunderbolt is amazing!", "Thanks for always being with me, Pika!"]
      }
    }
  },
  chiko: {
    id: "chiko",
    world: "pokemon",
    color: "#5FAE5C",
    tag: { zh: "草", en: "Grass" },
    names: { zh: ["菊草叶", "月桂叶", "大菊花"], en: ["Chikorita", "Bayleef", "Meganium"] },
    intro: { zh: "头顶的叶子会跟着心情轻轻摆动", en: "The leaf on its head sways with its mood" },
    lines: {
      zh: {
        greet: ["菊草叶！以后请多关照。", "你好呀，我头上的叶子在跟你打招呼呢。"],
        pat: ["唔……叶子被摸得痒痒的。", "再摸摸头顶吧，很舒服。", "太阳晒得叶子暖暖的。"],
        dream: ["唔……梦见一片软软的草地……", "（叶子轻轻晃）再睡一会儿……"],
        lift: ["哇——叶子要被风吹跑了！", "放我下来，我有点怕高……"],
        drop: ["啪嗒，稳稳落地。", "呼，叶子没摔疼。"],
        eat: ["嫩叶子团子，嚼嚼……", "唔，青草的味道真香。", "再来一口，叶子会更绿。"],
        play: ["叶子转圈圈！", "再跑一圈，我追得上！"],
        clean: ["冲一冲，叶子亮亮的。", "叶子洗干净了，好清爽。"],
        hungry: ["叶子有点垂下来了……", "肚子咕咕叫……"],
        bored: ["叶子都懒得晃了……", "陪我玩一会儿吧。"],
        dirty: ["叶子上沾了泥……", "身上灰扑扑的。"],
        evolve: ["叶子变香了，我长大了！", "看，我的叶子更大了！"],
        level: ["叶子又长了一点！", "又长大了一点。"],
        dizzy: ["唔……叶子在眼前打转……", "头好晕……"],
        ok: ["晒着太阳，状态很好。", "叶子绿油油的。"],
        max: ["满级啦！谢谢你一直陪着我。", "我长成最精神的样子啦！"]
      },
      en: {
        greet: ["Chikorita! Nice to meet you.", "Hello! The leaf on my head is waving at you."],
        pat: ["Mm... my leaf tickles when you pet it.", "Pat the top of my head again, it's nice.", "The sun makes my leaf feel warm."],
        dream: ["Mm... dreaming of a soft meadow...", "(leaf sways) Just a little longer..."],
        lift: ["Whoa, my leaf is going to blow off!", "Put me down, I'm a bit scared of heights..."],
        drop: ["Pat, landed safely.", "Phew, my leaf isn't hurt."],
        eat: ["Tender leaf dumpling, chew chew...", "Mm, the fresh grass smell is lovely.", "One more bite and my leaf will be greener."],
        play: ["Leaf spinning!", "One more lap, I can keep up!"],
        clean: ["A rinse and my leaf shines.", "My leaf is clean, so fresh."],
        hungry: ["My leaf is drooping a little...", "My tummy is rumbling..."],
        bored: ["Even my leaf doesn't want to sway...", "Play with me for a bit."],
        dirty: ["There's mud on my leaf...", "I'm all dusty."],
        evolve: ["My leaf smells sweet. I've grown!", "Look, my leaf is bigger!"],
        level: ["My leaf grew a little!", "A little bigger!"],
        dizzy: ["Ugh... my leaf is spinning in front of me...", "My head is spinning..."],
        ok: ["Basking in the sun, feeling fine.", "My leaf is lush and green."],
        max: ["Maxed out! Thanks for staying with me.", "I've grown into my brightest self!"]
      }
    }
  },
  cynda: {
    id: "cynda",
    world: "pokemon",
    color: "#D97B3F",
    tag: { zh: "火", en: "Fire" },
    names: { zh: ["火球鼠", "火岩鼠", "火暴兽"], en: ["Cyndaquil", "Quilava", "Typhlosion"] },
    intro: { zh: "紧张时背上的火苗会突然蹿起来", en: "The flames on its back flare up when it's nervous" },
    lines: {
      zh: {
        greet: ["火……火球鼠，请多关照……", "你好……我会努力不紧张的。"],
        pat: ["唔……被摸的时候，火苗会变小。", "再摸一下……我好像不那么紧张了。", "你的手暖暖的。"],
        dream: ["呼……梦见在火山口晒太阳……", "（背上的火苗轻轻跳）唔……"],
        lift: ["哇！火苗要被吓出来了！", "放、放我下来，我怕高……"],
        drop: ["呼……落地了。", "呼，火苗没乱蹿。"],
        eat: ["烤栗子！咔嚓咔嚓！", "唔，热乎乎的，好吃。", "吃多一点，火苗会更旺。"],
        play: ["我、我可以跑快一点！", "再追我一次！"],
        clean: ["冲一冲，背上的火苗更亮了。", "洗洗干净，身上不灰了。"],
        hungry: ["背上的火……快灭了……", "肚子饿得没力气了……"],
        bored: ["那个……能陪我一会儿吗？", "有点无聊，火苗都趴下去了。"],
        dirty: ["背上全是灰……", "灰扑扑的，火苗都弱了。"],
        evolve: ["火苗蹿得更高了，我长大了！", "看，背上的火更旺了！"],
        level: ["火苗又旺了一点！", "我变强了一点！"],
        dizzy: ["唔……火苗在眼前转圈……", "头好晕……"],
        ok: ["火苗稳稳的，状态很好。", "今天不紧张，状态不错。"],
        max: ["满级啦！谢谢你总陪着我。", "我的火苗现在能照亮整间屋子！"]
      },
      en: {
        greet: ["Cy... Cyndaquil. Nice to meet you...", "Hello... I'll try not to be nervous."],
        pat: ["Mm... my flames shrink when you pet me.", "One more... I think I'm calming down.", "Your hand is warm."],
        dream: ["Fwoosh... dreaming of sunbathing on a volcano...", "(back flames flicker) Mm..."],
        lift: ["Whoa! My flames are going to flare up!", "P-put me down, I'm scared of heights..."],
        drop: ["Phew... back on the ground.", "Phew, my flames didn't jump."],
        eat: ["Roasted chestnut! Crunch crunch!", "Mm, hot and tasty.", "A little more and my flames will burn brighter."],
        play: ["I-I can run a bit faster!", "Chase me again!"],
        clean: ["A rinse makes the flames on my back shine.", "All clean, no more ash."],
        hungry: ["The fire on my back... is going out...", "Too hungry to move..."],
        bored: ["Um... could you stay with me a while?", "A bit bored, even my flames are lying flat."],
        dirty: ["My back is covered in ash...", "So dusty my flames are weak."],
        evolve: ["My flames shot up higher. I've grown!", "Look, the fire on my back is burning brighter!"],
        level: ["My flames are a bit stronger!", "A little stronger!"],
        dizzy: ["Ugh... my flames are circling in front of me...", "My head is spinning..."],
        ok: ["My flames are steady, feeling good.", "Not nervous today, doing fine."],
        max: ["Maxed out! Thanks for always staying with me.", "My flames can light up the whole room now!"]
      }
    }
  },
  toto: {
    id: "toto",
    world: "pokemon",
    color: "#4A8FC7",
    tag: { zh: "水", en: "Water" },
    names: { zh: ["小锯鳄", "蓝鳄", "大力鳄"], en: ["Totodile", "Croconaw", "Feraligatr"] },
    intro: { zh: "精力旺盛，看到什么都想咬一口", en: "Full of energy, it wants to bite everything it sees" },
    lines: {
      zh: {
        greet: ["小锯鳄！以后一起玩吧！", "你好你好！我来啦！"],
        pat: ["嘿嘿，再摸摸！", "唔……你的手好好玩。", "摸完要陪我玩哦！"],
        dream: ["啊呜……梦到在河里游泳……", "（嘴巴动了动）唔……咬住了……"],
        lift: ["哇！举高高！", "放我下来，我要去咬那个！"],
        drop: ["啪嗒！落地！", "嘿嘿，稳稳的。"],
        eat: ["大口大口！啊呜！", "好吃！再来一份！"],
        play: ["接住！我咬！", "再扔远一点！"],
        clean: ["哗啦哗啦，好舒服！", "牙也刷干净了！"],
        hungry: ["肚子瘪了，没力气闹了……", "好饿，什么都想咬……"],
        bored: ["好无聊！陪我玩！", "牙齿痒痒的，想咬东西……"],
        dirty: ["身上黏黏的……", "灰扑扑的，不想动了。"],
        evolve: ["你看！我变大了！", "我的牙齿更厉害了！"],
        level: ["我又变强了一点！", "力气更大了！"],
        dizzy: ["唔……天旋地转的……", "眼前在转圈……"],
        ok: ["精力满满，状态超好！", "今天也很精神！"],
        max: ["满级啦！谢谢你陪我玩！", "现在的我，什么都能咬住！"]
      },
      en: {
        greet: ["Totodile! Let's play together!", "Hi hi! I'm here!"],
        pat: ["Hehe, pet me again!", "Mm... your hand is fun to nibble.", "After this, play with me!"],
        dream: ["Rawr... dreaming of swimming in a river...", "(jaw twitches) Mm... got it..."],
        lift: ["Whoa! Up so high!", "Put me down, I want to bite that thing!"],
        drop: ["Pat! Landed!", "Hehe, nice and steady."],
        eat: ["Big bites! Chomp!", "So good! Another one!"],
        play: ["Catch it! I'll bite!", "Throw it farther!"],
        clean: ["Splash splash, so nice!", "My teeth are clean too!"],
        hungry: ["My tummy is flat, too weak to make a fuss...", "So hungry I want to bite everything..."],
        bored: ["So bored! Play with me!", "My teeth itch, I want to chew something..."],
        dirty: ["I feel sticky...", "All dusty, I don't want to move."],
        evolve: ["Look! I got bigger!", "My teeth are even stronger!"],
        level: ["A bit stronger again!", "More strength!"],
        dizzy: ["Ugh... the whole world is spinning...", "Everything is going in circles..."],
        ok: ["Full of energy, feeling great!", "Feeling lively today too!"],
        max: ["Maxed out! Thanks for playing with me!", "Now I can bite anything!"]
      }
    }
  },
  tree: {
    id: "tree",
    world: "pokemon",
    color: "#4E9F5A",
    tag: { zh: "草", en: "Grass" },
    names: { zh: ["木守宫", "森林蜥蜴", "蜥蜴王"], en: ["Treecko", "Grovyle", "Sceptile"] },
    intro: { zh: "脚趾有吸盘，喜欢安静地趴在墙上", en: "Its toes have suction pads; it likes clinging quietly to walls" },
    lines: {
      zh: {
        greet: ["木守宫，请多关照。我会安静地待着。", "你好。我会在墙上看着你忙。"],
        pat: ["……嗯，摸得还挺舒服。", "尾巴别捏，那是我的平衡器。", "你今天有点累吧？我爬上墙陪你。"],
        dream: ["……梦见高高的树梢……", "（脚趾抓了抓）……再睡一会儿……"],
        lift: ["哇——脚滑了一下！", "放我下来，我自己能爬。"],
        drop: ["嗒，落地。", "稳稳的，脚趾有吸盘。"],
        eat: ["小虫子？……我还是吃果子的。", "唔，青果的味道。", "慢慢吃，别呛着。"],
        play: ["看我的尾巴，甩起来！", "爬上去再跳下来——酷吧。", "来比赛爬墙！"],
        clean: ["冲冲就好，很快就会干。", "身上凉凉的，清爽。", "鳞片亮了。"],
        hungry: ["……肚子空了，连墙都爬不动。", "有吃的吗……"],
        bored: ["无聊……我去墙上趴一会儿。", "陪我看会儿外面吧。"],
        dirty: ["脚趾沾了灰……", "身上脏了，爬墙会打滑。"],
        evolve: ["我长大了——尾巴更结实了！", "看，我的尾巴像两片叶子！"],
        level: ["反应更快了。", "又利落了一点。"],
        dizzy: ["唔……墙在晃……", "眼前一花……"],
        ok: ["冷静，状态很好。", "尾巴有力，随时能爬。"],
        max: ["满级了。我会一直守在你旁边。", "已经长成最帅气的样子了。"]
      },
      en: {
        greet: ["Treecko. I'm in your care. I'll stay quiet.", "Hello. I'll watch you work from the wall."],
        pat: ["...Mm, that's actually nice.", "Don't squeeze my tail, it's my balance."],
        dream: ["...Dreaming of high treetops...", "(toes grip) ...A little longer..."],
        lift: ["Whoa, my feet slipped!", "Put me down, I can climb by myself."],
        drop: ["Tap, landed.", "Nice and steady, my toes have suction pads."],
        eat: ["Bugs? ...I'd rather have fruit.", "Mm, tastes like green fruit.", "Eat slowly, don't choke."],
        play: ["Watch my tail swing!", "Climb up and jump down — cool, right?", "Race you up the wall!"],
        clean: ["Just a rinse, I dry fast.", "Cool and fresh.", "My scales are shining."],
        hungry: ["...I'm empty, I can't even climb the wall.", "Got anything to eat..."],
        bored: ["Bored... I'll go lie on the wall a while.", "Watch the outside with me."],
        dirty: ["Dust on my toes...", "I'm dirty, I'll slip on the wall."],
        evolve: ["I've grown — my tail is sturdier!", "Look, my tail is like two leaves!"],
        level: ["My reflexes are quicker.", "A little sharper."],
        dizzy: ["Ugh... the wall is spinning...", "My vision blurs..."],
        ok: ["Calm and in great shape.", "My tail is strong, ready to climb."],
        max: ["Maxed out. I'll always keep watch beside you.", "I've grown into my coolest self."]
      }
    }
  },
  torc: {
    id: "torc",
    world: "pokemon",
    color: "#E07A3C",
    tag: { zh: "火", en: "Fire" },
    names: { zh: ["火稚鸡", "力壮鸡", "火焰鸡"], en: ["Torchic", "Combusken", "Blaziken"] },
    intro: { zh: "毛茸茸的小鸡，跑起来像一团小火苗", en: "A fluffy chick that runs like a little flame" },
    lines: {
      zh: {
        greet: ["火稚鸡！请多关照！", "你好你好！以后一起跑！"],
        pat: ["绒毛软吧？", "啾——别揉太久啦。", "你回来了！我一直等你呢。"],
        dream: ["啾……梦见暖烘烘的稻草……", "（翅膀拍拍）……再睡五分钟……"],
        lift: ["啾？！好高！", "放我下来，我自己能跑！"],
        drop: ["嗒嗒，落地！", "稳稳的，一点没晃。"],
        eat: ["种子和浆果！", "唔，热乎乎的真好吃。", "再给一颗嘛！"],
        play: ["来比谁跑得快！", "追得上我吗？", "再跑一圈！"],
        clean: ["洗洗绒毛，蓬蓬的。", "凉快！精神也回来了。", "冲一冲，亮闪闪。"],
        hungry: ["肚子咕咕，跑不动了……", "饿得连啄人的力气都没了……"],
        bored: ["好想跑一跑！", "陪我冲刺一圈吧！"],
        dirty: ["绒毛脏兮兮的……", "身上沾了灰，扎手。"],
        evolve: ["看！我更强壮啦！", "腿好有力气——跑得飞快！"],
        level: ["跑得更快了！", "腿脚又灵活了一点！"],
        dizzy: ["啾……眼前转圈圈……", "转得我晕乎乎的……"],
        ok: ["精神十足，随时开跑！", "身子暖烘烘的。"],
        max: ["满级啦！我现在能一口气跑到天边！", "谢谢你一直陪我奔跑。"]
      },
      en: {
        greet: ["Torchic! Nice to meet you!", "Hi hi! Let's run together from now on!"],
        pat: ["Soft fluff, right?", "Chirp — don't ruffle too long!", "You're back! I've been waiting for you."],
        dream: ["Chirp... dreaming of warm straw...", "(flaps wings) ...Five more minutes..."],
        lift: ["Chirp?! So high!", "Put me down, I can run on my own!"],
        drop: ["Tap tap, landed!", "Steady, not a wobble."],
        eat: ["Seeds and berries!", "Mm, warm and tasty.", "Give me one more!"],
        play: ["Race you!", "Can you catch me?", "One more lap!"],
        clean: ["A wash makes my fluff fluffy.", "Cool! My energy is back.", "A rinse and I sparkle."],
        hungry: ["My tummy's rumbling, I can't run...", "Too hungry to even peck..."],
        bored: ["I really want to run!", "Sprint a lap with me!"],
        dirty: ["My fluff is grimy...", "Dusty and prickly."],
        evolve: ["Look! I'm stronger!", "My legs are so strong — I run so fast!"],
        level: ["I run faster now!", "My legs feel lighter!"],
        dizzy: ["Chirp... the world is spinning...", "So dizzy..."],
        ok: ["Full of energy, ready to run!", "Warm and toasty."],
        max: ["Maxed out! I can now run all the way to the horizon!", "Thanks for running with me all along."]
      }
    }
  },
  mudk: {
    id: "mudk",
    world: "pokemon",
    color: "#5AA8D8",
    tag: { zh: "水", en: "Water" },
    names: { zh: ["水跃鱼", "沼跃鱼", "巨沼怪"], en: ["Mudkip", "Marshtomp", "Swampert"] },
    intro: { zh: "看着温顺，其实力气大得能掀动石头", en: "Looks gentle, but strong enough to lift boulders" },
    lines: {
      zh: {
        greet: ["水跃鱼，请多关照。", "你好呀，我头顶的鳍在摇呢。"],
        pat: ["摸头可以，鳍要轻轻摸。", "唔……我力气大，但我很温柔的。", "你今天也辛苦啦。"],
        dream: ["……梦见一片大沼泽……", "（吐了个泡泡）……睡得好香……"],
        lift: ["哇——我沉，小心！", "放我下来，别闪了腰。"],
        drop: ["扑通——我没事。", "稳稳落地，我力气大。"],
        eat: ["水草团子，嚼嚼……", "咕噜咕噜，再来点水。", "吃饱才有力气搬石头。"],
        play: ["来玩掀石头！", "水花溅起来啦——再来！", "我跳得可高了。"],
        clean: ["泡泡浴，好舒服。", "冲干净了，鳍也亮了。", "身上滑溜溜的。"],
        hungry: ["肚子空空，连石头都掀不动了……", "好饿……"],
        bored: ["好无聊，想去水里游一圈。", "陪我玩会儿吧，就一会儿。"],
        dirty: ["身上全是泥……", "鳍上糊了泥，重死了。"],
        evolve: ["我变强了！看这身力气！", "又长高了，力气也更大了！"],
        level: ["力气更大了！", "又结实了一点。"],
        dizzy: ["唔……天旋地转……", "眼前冒泡泡……"],
        ok: ["浑身是劲，状态很好。", "今天也能搬得动！"],
        max: ["满级！我现在能掀翻一座山！", "谢谢你陪着我。"]
      },
      en: {
        greet: ["Mudkip. Nice to meet you.", "Hi there, my head fin is waving."],
        pat: ["You can pat my head, gently on the fin.", "Mm... I'm strong, but I'm gentle.", "You worked hard today too."],
        dream: ["...Dreaming of a big marsh...", "(blows a bubble) ...Sleeping so well..."],
        lift: ["Whoa — I'm heavy, careful!", "Put me down, don't hurt your back."],
        drop: ["Splash — I'm fine.", "Landed steady, I'm strong."],
        eat: ["Waterweed dumpling, chew chew...", "Glug glug, a little more water.", "Eat well to lift boulders."],
        play: ["Let's flip some rocks!", "Water splashes — again!", "I can jump really high."],
        clean: ["Bubble bath, so nice.", "All clean and my fin shines.", "Slippery and smooth."],
        hungry: ["Empty tummy, I can't lift a rock...", "So hungry..."],
        bored: ["Bored... I want to swim a lap.", "Play with me, just for a bit."],
        dirty: ["I'm covered in mud...", "Mud on my fin, so heavy."],
        evolve: ["I've gotten stronger! Look at this strength!", "Taller, and even stronger!"],
        level: ["More strength!", "A little sturdier."],
        dizzy: ["Ugh... everything is spinning...", "Bubbles in front of my eyes..."],
        ok: ["Full of strength, feeling great.", "I can lift anything today!"],
        max: ["Maxed out! I can flip a mountain now!", "Thank you for staying with me."]
      }
    }
  },
  turt: {
    id: "turt",
    world: "pokemon",
    color: "#62A85C",
    tag: { zh: "草", en: "Grass" },
    names: { zh: ["草苗龟", "树林龟", "土台龟"], en: ["Turtwig", "Grotle", "Torterra"] },
    intro: { zh: "背上的小树苗会跟着你一起长大", en: "The little sprout on its back grows along with you" },
    lines: {
      zh: {
        greet: ["草苗龟，请多指教……我先晒会儿太阳。", "你好，背上的小芽也在跟你点头。"],
        pat: ["唔……被摸得暖洋洋的。", "轻一点，小树苗还嫩着呢。", "你来了，今天的阳光刚刚好。"],
        dream: ["呼……梦见一片大森林……", "（背上的小芽晃了晃）再长高一点……"],
        lift: ["哇，土要掉下来了……", "放我下来吧，背上的树苗会怕高。"],
        drop: ["咚，稳稳落地。", "呼……根扎回土里了。"],
        eat: ["嫩草团子，慢慢嚼……", "唔，养分都送到树苗去了。", "吃饱了，小树苗又长高了一点。"],
        play: ["绕着树荫跑一圈！", "慢一点……我还在发芽呢。", "嘿咻，滚一圈！"],
        clean: ["雨露淋一淋，叶子更绿了。", "洗干净了，背上的土也松松。"],
        hungry: ["背上的小芽耷拉下来了……", "肚子空空的，养分不够啦。"],
        bored: ["树荫下太安静了……来陪我嘛。", "小芽都等得打蔫了。"],
        dirty: ["背上积灰了，树苗喘不过气……", "沾了一身泥点子。"],
        evolve: ["背上的树苗长成小树了，我长大了！", "看，我的壳上长出了嫩叶！"],
        level: ["根又扎深了一点。", "小树苗又长高了一截。"],
        dizzy: ["唔……背上的叶子在转圈……", "眼前冒出了一片小星星……"],
        ok: ["晒着太阳，叶子绿得发亮。", "根扎得稳稳的，状态不错。"],
        max: ["满级啦！小树苗已经长成大树了。", "谢谢你一直陪着我，树荫都够大了！"]
      },
      en: {
        greet: ["Turtwig, nice to meet you... let me bask first.", "Hello, the sprout on my back is nodding at you."],
        pat: ["Mm... warm and cozy.", "Easy now, my sprout is still tender.", "You're here, and the sun feels just right."],
        dream: ["Zzz... dreaming of a great forest...", "(sprout sways) Grow a little taller..."],
        lift: ["Whoa, the soil is falling off...", "Put me down, my sprout is scared of heights."],
        drop: ["Thud, landed safely.", "Phew... my roots are back in the soil."],
        eat: ["Tender grass dumpling, chew slowly...", "Mm, the nutrients go to my sprout.", "Full now, my little sprout grew again."],
        play: ["One lap around the shade!", "Slow down... I'm still sprouting.", "Heave-ho, one more roll!"],
        clean: ["A rinse of dew makes the leaves greener.", "All clean, and the soil on my back is loose."],
        hungry: ["The sprout on my back is drooping...", "Empty tummy, not enough nutrients..."],
        bored: ["Too quiet in the shade... come keep me company.", "My sprout wilts waiting for you."],
        dirty: ["Dust on my back, my sprout can't breathe...", "Muddy spots everywhere."],
        evolve: ["The sprout grew into a little tree. I've grown up!", "Look, fresh leaves sprouted on my shell!"],
        level: ["Roots dug a bit deeper.", "My sprout grew a notch taller."],
        dizzy: ["Ugh... the leaves on my back are spinning...", "Little stars are popping out..."],
        ok: ["Basking in the sun, leaves shining green.", "Roots steady, doing well."],
        max: ["Maxed out! My sprout has become a great tree.", "Thanks for staying with me, my shade is wide now!"]
      }
    }
  },
  chimp: {
    id: "chimp",
    world: "pokemon",
    color: "#E27E3F",
    tag: { zh: "火", en: "Fire" },
    names: { zh: ["小火焰猴", "猛火猴", "烈焰猴"], en: ["Chimchar", "Monferno", "Infernape"] },
    intro: { zh: "精力充沛，尾巴上的小火苗从不熄灭", en: "Full of energy, the flame on its tail never goes out" },
    lines: {
      zh: {
        greet: ["小火焰猴来啦！今天也要蹦蹦跳跳！", "你好你好！看我尾巴上的火苗！"],
        pat: ["嘿嘿，摸头最舒服了！", "再摸一下，我尾巴会摇得更起劲！", "你手一碰，火苗就跳起舞来。"],
        dream: ["唔……梦到在树上荡秋千……", "（尾巴一甩）火苗别烧到被子……"],
        lift: ["哇！举高高咯！", "放我下来，我要翻个跟头！"],
        drop: ["啪！稳稳站住！", "嘿，落地姿势满分！"],
        eat: ["烤香蕉！好烫好香！", "唔姆唔姆，火苗更旺了！", "多吃点，才有力气翻跟头。"],
        play: ["来追我呀！", "爬树咯，看谁先到顶！", "火苗甩起来，转圈圈！"],
        clean: ["冲个凉，尾巴的火苗滋一声……", "洗香香，毛蓬蓬的！", "擦干以后火苗又烧起来啦。"],
        hungry: ["肚子咕噜咕噜，火苗都变小了……", "饿得翻不动跟头了……"],
        bored: ["好无聊，陪我翻跟头嘛！", "尾巴都甩不动了……"],
        dirty: ["毛上全是灰，火苗都没精神了……", "脏兮兮的，不想动了。"],
        evolve: ["我变高了！能跳得更高啦！", "看我的尾巴，火苗蹿得老高！"],
        level: ["又灵活了一点！", "力气变大，能爬更高的树！"],
        dizzy: ["唔……尾巴在眼前转圈圈……", "天旋地转，站不稳啦……"],
        ok: ["蹦蹦跳跳，状态满分！", "尾巴的火苗烧得正旺！"],
        max: ["满级啦！我现在能一口气翻十个跟头！", "谢谢你陪我玩，尾巴上的火一直烧着！"]
      },
      en: {
        greet: ["Chimchar's here! Let's bounce around today!", "Hi hi! Look at the flame on my tail!"],
        pat: ["Hehe, head scratches are the best!", "One more and my tail will wag harder!", "Your hand makes my flame dance."],
        dream: ["Mm... dreaming of swinging in a tree...", "(tail flicks) Don't burn the blanket..."],
        lift: ["Whoa! Up high!", "Put me down, I want to do a flip!"],
        drop: ["Pat! Landed on my feet!", "Hey, perfect landing!"],
        eat: ["Roasted banana! Hot and tasty!", "Munch munch, my flame is burning brighter!", "Eat up, gotta have energy for flips."],
        play: ["Catch me if you can!", "Tree climbing, race you to the top!", "Swing my flame, spin around!"],
        clean: ["Cool rinse, my tail flame goes psssh...", "All clean and fluffy!", "Once dry, my flame burns again!"],
        hungry: ["Tummy rumbling, my flame is shrinking...", "Too hungry to do flips..."],
        bored: ["So bored, do flips with me!", "Even my tail won't wag..."],
        dirty: ["Fur full of dust, my flame has no spirit...", "All dirty, I don't want to move."],
        evolve: ["I got taller! I can jump higher now!", "Look at my tail, the flame shot up high!"],
        level: ["A bit more nimble!", "Stronger now, I can climb higher trees!"],
        dizzy: ["Ugh... my tail is spinning in front of me...", "Everything's spinning, I can't stand straight..."],
        ok: ["Bouncing around, tip-top shape!", "The flame on my tail is burning bright!"],
        max: ["Maxed out! I can do ten flips in a row now!", "Thanks for playing with me, my tail flame never goes out!"]
      }
    }
  },
  pipl: {
    id: "pipl",
    world: "pokemon",
    color: "#3E88C9",
    tag: { zh: "水", en: "Water" },
    names: { zh: ["波加曼", "波皇子", "帝王拿波"], en: ["Piplup", "Prinplup", "Empoleon"] },
    intro: { zh: "自尊心很强，就算冻得发抖也要抬头挺胸", en: "Proud and dignified, it keeps its chest out even when shivering" },
    lines: {
      zh: {
        greet: ["哼，波加曼在此。请多关照！", "你好，我可不是一般的企鹅哦。"],
        pat: ["……勉强允许你摸一下。", "嗯，这样还算得体。", "别、别摸太久，会失态的。"],
        dream: ["唔……梦里我也是最神气的……", "（昂着头）再睡一会儿，姿势不能乱……"],
        lift: ["放我下去！这样有失体面！", "哇——不要太用力，羽毛会乱！"],
        drop: ["稳稳落地，仪态完美。", "哼，这种高度不值一提。"],
        eat: ["小鱼干？还算合我胃口。", "唔，吃相要优雅。", "再来一点，保持体力要紧。"],
        play: ["看我的滑步！", "比赛？我可不会输。", "哼，这种程度的游戏难不倒我。"],
        clean: ["羽毛要一根一根梳整齐。", "干干净净才配得上我。", "嗯，光泽回来了。"],
        hungry: ["肚子……有点不争气地叫了。", "营养不够，胸挺不起来了……"],
        bored: ["无事可做，实在有损威严。", "陪我走走，权当巡视。"],
        dirty: ["羽毛乱了！这简直不可原谅！", "灰扑扑的，有失体面……"],
        evolve: ["看清楚，我的姿态更挺拔了！", "哼，这才配得上我的身份！"],
        level: ["又精进了一些。", "实力与仪态同步提升。"],
        dizzy: ["唔……我的威严在打转……", "失、失态了……眼前全是星星……"],
        ok: ["仪态端正，状态绝佳。", "精神抖擞，随时可以巡视。"],
        max: ["满级！现在的我，堪称典范。", "谢谢你一直见证我的成长。"]
      },
      en: {
        greet: ["Hmph, Piplup is here. I'm in your care!", "Hello. I'm no ordinary penguin, you know."],
        pat: ["...I'll allow you to pet me once.", "Hmm, that's still quite dignified.", "D-don't pet too long, I'll lose my composure."],
        dream: ["Mm... even in dreams I'm the grandest...", "(head held high) A bit longer, posture must stay neat..."],
        lift: ["Put me down! This is undignified!", "Whoa, not so hard, my feathers will mess up!"],
        drop: ["Landed steadily, perfect form.", "Hmph, that height is nothing."],
        eat: ["Dried fish? Acceptable.", "Mm, one must eat with grace.", "A little more, stamina matters."],
        play: ["Watch my slide!", "A contest? I never lose.", "Hmph, a game like this is no challenge."],
        clean: ["Every feather must be combed straight.", "Only spotless suits me.", "Mm, the shine is back."],
        hungry: ["My stomach... is making an undignified sound.", "Not enough nutrition, I can't puff my chest..."],
        bored: ["Nothing to do, it really hurts my dignity.", "Walk with me, we'll call it an inspection."],
        dirty: ["My feathers are ruffled! Unforgivable!", "All dusty, so undignified..."],
        evolve: ["Look closely, my posture is even straighter!", "Hmph, this finally suits my status!"],
        level: ["A bit more refined.", "Strength and poise advanced together."],
        dizzy: ["Ugh... my dignity is spinning...", "L-losing my composure... stars everywhere..."],
        ok: ["Posture straight, in excellent shape.", "Bright and sharp, ready for inspection."],
        max: ["Maxed out! I am now the very model of grace.", "Thank you for witnessing my growth all along."]
      }
    }
  },
  miao: {
    id: "miao",
    world: "roco",
    color: "#6B9E2F",
    tag: { zh: "草", en: "Grass" },
    names: { zh: ["喵喵", "喵呜", "魔力猫"], en: ["Miao", "Miaowu", "Magicat"] },
    intro: { zh: "活泼机灵的小猫，总爱蹭着人撒娇", en: "A lively little cat that loves rubbing against you for attention" },
    lines: {
      zh: {
        greet: ["喵～请多关照！", "你好呀，以后我会一直蹭着你。"],
        pat: ["喵呜～再摸摸头嘛。", "舒服……尾巴也要顺一顺。", "你回来啦！我等你半天了。"],
        dream: ["喵……梦见一团毛线……", "（蜷成一团）再睡五分钟……"],
        lift: ["喵？！好高！", "轻点轻点，我怕摔。"],
        drop: ["喵，稳稳落地。", "落地姿势满分！"],
        eat: ["小鱼干！……啊，我是吃果子的。", "唔，嫩叶嚼起来香香的。", "再来一口嘛。"],
        play: ["追毛线球！", "来挠挠我的下巴～", "看我一扑！"],
        clean: ["舔舔毛，干干净净。", "洗好啦，毛蓬蓬的。", "香香的，舒服。"],
        hungry: ["喵……肚子瘪了。", "饿得连尾巴都翘不起来了……"],
        bored: ["好无聊，陪我玩一会儿嘛。", "喵呜……我要捣蛋了哦。"],
        dirty: ["毛打结了……", "脏兮兮的，舔都舔不干净。"],
        evolve: ["喵！我变厉害了！", "看我的尾巴，是不是更长啦！"],
        level: ["反应更快了！", "又机灵了一点。"],
        dizzy: ["喵……眼前转圈圈……", "晕乎乎……地板在晃……"],
        ok: ["精神满满，随时能扑！", "毛顺爪利，状态超好。"],
        max: ["满级啦！我会用魔力一直守护你。", "谢谢你把我养得这么好，喵～"]
      },
      en: {
        greet: ["Meow~ I'm in your care!", "Hi there, I'll be rubbing against you from now on."],
        pat: ["Meow~ scratch my head a little more.", "So nice... stroke my tail too.", "You're back! I waited forever."],
        dream: ["Meow... dreaming of a ball of yarn...", "(curls up) Five more minutes..."],
        lift: ["Meow?! So high!", "Easy, I don't want to fall."],
        drop: ["Meow, landed steady.", "Perfect landing, ten out of ten!"],
        eat: ["Dried fish! ...Oh, I eat fruit.", "Mm, tender leaves are tasty.", "One more bite, please."],
        play: ["Chase the yarn ball!", "Scratch my chin~", "Watch me pounce!"],
        clean: ["Lick, lick, all clean.", "All washed, fluffy and soft.", "Smells nice, feels good."],
        hungry: ["Meow... my tummy is flat.", "Too hungry to even lift my tail..."],
        bored: ["So bored, play with me a little.", "Meow... I'm going to cause trouble."],
        dirty: ["My fur is tangled...", "So dirty I can't lick it clean."],
        evolve: ["Meow! I got stronger!", "Look at my tail, isn't it longer?"],
        level: ["Quicker reflexes!", "A little smarter now."],
        dizzy: ["Meow... everything is spinning...", "Dizzy... the floor is swaying..."],
        ok: ["Full of energy, ready to pounce!", "Sleek fur, sharp claws, great shape."],
        max: ["Maxed out! I'll guard you with my magic forever.", "Thank you for raising me so well, meow~"]
      }
    }
  },
  spark: {
    id: "spark",
    world: "roco",
    color: "#E0662E",
    tag: { zh: "火", en: "Fire" },
    names: { zh: ["火花", "焰火", "火神"], en: ["Spark", "Blaze", "Inferno"] },
    intro: { zh: "热情好动，走到哪儿都像带着一团火", en: "Warm and energetic, carrying a little flame wherever it goes" },
    lines: {
      zh: {
        greet: ["火花，请多关照！我会很努力的！", "你好！以后一起燃烧吧！"],
        pat: ["唔，暖暖的吧？", "小心点，我身上有点烫。", "你回来啦！我等你等得火都旺了。"],
        dream: ["呼……梦里全是跳动的火苗……", "（火星噼啪）……再睡一会儿……"],
        lift: ["哇！我、我有点烫别松手！", "举高一点！我不怕高！"],
        drop: ["嘿，落地！", "稳稳的，火苗都没晃。"],
        eat: ["辣的！我喜欢！", "唔，热乎乎的真香。", "多吃点，火力才足！"],
        play: ["来比谁跑得快！", "看我的火球！……开玩笑的，不会烧到你。", "再玩一会儿嘛！"],
        clean: ["冲个凉，嘶——好舒服。", "洗掉灰，火苗更亮了！", "凉快！精神百倍！"],
        hungry: ["肚子饿得火都小了……", "没吃的，我连火苗都打不起来……"],
        bored: ["闲得发慌，我要乱蹦了！", "陪我动一动吧！"],
        dirty: ["身上灰扑扑的，火都暗了。", "脏死了，快帮我洗洗。"],
        evolve: ["看！我的火烧得更旺了！", "我变强了，以后能保护你！"],
        level: ["火力又提高了一点！", "反应更快了！"],
        dizzy: ["唔……眼前全是火星……", "转得我火苗都歪了……"],
        ok: ["浑身是劲，火力全开！", "精神旺得很，随时出发！"],
        max: ["满级！我已经能像火神一样守护你了！", "谢谢你一直给我添柴，我会一直燃烧下去！"]
      },
      en: {
        greet: ["Spark, nice to meet you! I'll do my best!", "Hi! Let's burn bright together from now on!"],
        pat: ["Mm, warm, isn't it?", "Careful, I'm a little hot.", "You're back! I got so fired up waiting."],
        dream: ["Whoosh... dreaming of dancing flames...", "(crackling sparks) ...A little longer..."],
        lift: ["Whoa! I-I'm kind of hot, don't drop me!", "Higher! I'm not afraid of heights!"],
        drop: ["Hey, landed!", "Steady, not even my flame wobbled."],
        eat: ["Spicy! I love it!", "Mm, hot and tasty.", "Eat more, my fire needs fuel!"],
        play: ["Race you!", "Watch my fireball! ...Just kidding, I won't burn you.", "Let's play a bit longer!"],
        clean: ["A cool rinse — hiss — feels great.", "Wash off the dust, my flame shines brighter!", "Cool and refreshed, full of energy!"],
        hungry: ["I'm so hungry my flame is shrinking...", "No food, I can't even spark..."],
        bored: ["So restless, I'm about to bounce off the walls!", "Move around with me!"],
        dirty: ["All dusty, my fire is dimming.", "So dirty, please wash me."],
        evolve: ["Look! My fire burns brighter!", "I'm stronger now, I can protect you!"],
        level: ["My firepower went up a notch!", "Quicker reflexes!"],
        dizzy: ["Ugh... sparks everywhere in my eyes...", "So dizzy my flame is crooked..."],
        ok: ["Brimming with energy, full firepower!", "Fired up and ready to go!"],
        max: ["Maxed out! I can now guard you like a fire god!", "Thanks for always feeding the fire. I'll keep burning!"]
      }
    }
  },
  bubbl: {
    id: "bubbl",
    world: "roco",
    color: "#4A94D1",
    tag: { zh: "水", en: "Water" },
    names: { zh: ["水蓝蓝", "波波拉", "水灵"], en: ["Bubble", "Bubblo", "Aquaria"] },
    intro: { zh: "软乎乎的水团子，心情像水面一样亮晶晶", en: "A soft water blob whose mood sparkles like the water surface" },
    lines: {
      zh: {
        greet: ["水蓝蓝，请多关照～", "你好呀，我头上的水珠在晃呢。"],
        pat: ["软软的，对吧？", "轻轻摸，泡泡会破的。", "你回来啦，我等你很久了。"],
        dream: ["……梦见一片蓝蓝的湖……", "（吐了个小泡泡）……睡得真香……"],
        lift: ["哇——我滑溜溜的，抓紧点！", "放我下来吧，我有点怕高。"],
        drop: ["噗通，我没事～", "软软地落地啦。"],
        eat: ["水草团子，咕噜咕噜。", "唔，凉丝丝的真好吃。", "再来一点，我还想喝。"],
        play: ["来玩吹泡泡！", "水花溅起来啦～", "我游得可快了！"],
        clean: ["泡在水里最舒服了。", "冲干净啦，亮晶晶的。", "滑溜溜，香喷喷。"],
        hungry: ["肚子空空的，连泡泡都吹不动了……", "好饿呀……"],
        bored: ["好安静呀，陪我说说话吧。", "想在水里多待一会儿……"],
        dirty: ["身上脏脏的，好难受……", "灰扑扑的，水珠都不亮了。"],
        evolve: ["我长大啦，水珠更清澈了！", "感觉身体里充满了水灵灵的力量！"],
        level: ["又厉害了一点点。", "身体更轻盈了。"],
        dizzy: ["唔……眼前在转圈圈……", "泡泡……到处都是泡泡……"],
        ok: ["清清爽爽，状态很好。", "心里平静，像一面湖水。"],
        max: ["满级啦！我会用温柔的水守护你。", "谢谢你一直陪在我身边～"]
      },
      en: {
        greet: ["Bubble, nice to meet you~", "Hello, the droplet on my head is wobbling."],
        pat: ["Soft, right?", "Pat gently, my bubbles might pop.", "You're back, I waited so long."],
        dream: ["...Dreaming of a big blue lake...", "(blows a little bubble) ...Sleeping so soundly..."],
        lift: ["Whoa — I'm slippery, hold tight!", "Put me down, I'm a little scared of heights."],
        drop: ["Splash, I'm fine~", "A soft landing."],
        eat: ["Waterweed dumpling, glug glug.", "Mm, cool and tasty.", "A little more, I want a drink."],
        play: ["Let's blow bubbles!", "Water splashes~", "I swim really fast!"],
        clean: ["Soaking in water is the best.", "All rinsed, sparkling clean.", "Slippery and sweet-smelling."],
        hungry: ["My tummy is empty, I can't even blow a bubble...", "So hungry..."],
        bored: ["So quiet, talk with me for a while.", "I want to stay in the water longer..."],
        dirty: ["I'm dirty, it feels awful...", "All dusty, my droplets lost their shine."],
        evolve: ["I've grown, my droplets are clearer!", "I feel water-spirit power filling me!"],
        level: ["A little stronger.", "Lighter on my feet."],
        dizzy: ["Ugh... the world is spinning...", "Bubbles... bubbles everywhere..."],
        ok: ["Fresh and clear, feeling great.", "Calm inside, like a still lake."],
        max: ["Maxed out! I'll protect you with gentle water.", "Thank you for always staying by my side~"]
      }
    }
  },
  dew: {
    id: "dew",
    world: "rainlamp",
    color: "#45A99E",
    tag: { zh: "雨", en: "Rain" },
    names: { zh: ["露滴", "雨铃蛙", "虹桥蛙"], en: ["Rainlet", "Rainbell", "Rainbowback"] },
    intro: {
      zh: "把每一滴雨都当成朋友。长大以后，它会背起一座小小的彩虹桥。",
      en: "A friend to every raindrop; grown ones carry a little rainbow bridge."
    },
    lines: {
      zh: {
        greet: ["滴答、滴答……我是露滴，以后就麻烦你啦。", "雨刚刚停，我正等着你来呢。"],
        pat: ["唔，摸得我像刚晒过太阳的雨滴一样暖。", "再摸一下嘛，我会跳得更高一点。", "你回来啦，檐下的小铃铛刚刚响过。"],
        dream: ["呼……梦见自己跳进了一朵软绵绵的云。", "（翻了个身）再睡一滴雨的时间……"],
        lift: ["哇——离彩虹更近了吗？", "轻一点轻一点，我的小铃铛要响啦。"],
        drop: ["扑通，稳稳落在垫子上！", "嘿，雨滴落地，满分！"],
        eat: ["青苔团子！唔……是雨后的味道。", "小口小口嚼，才长得高。", "这个好吃，能再来一颗吗？"],
        play: ["接住我，我要跳过来啦！", "叮铃叮铃——你听，我跳一下它就响一下！", "再跳一次，这次我要跳得更高！"],
        clean: ["冲一冲，身上的雨珠都亮晶晶的。", "擦干啦，现在连小铃铛都在发光。", "清清爽爽，像刚下过一场好雨。"],
        hungry: ["雨都喝完了……肚子还在咕咕叫。", "饿得连小铃铛都摇不响了……"],
        bored: ["雨声好安静呀，陪我玩一会儿嘛。", "荷叶都数了三遍了……你在忙什么呀？"],
        dirty: ["身上沾了泥，小铃铛都闷闷的。", "灰扑扑的……我还是不是亮晶晶的小雨滴了？"],
        evolve: ["叮铃——我好像跳得更高了！", "看，我的小铃铛能接住雨声啦！"],
        level: ["又长大一滴雨那么多！", "感觉自己跳得更稳了。"],
        dizzy: ["哎呀……眼前有一圈一圈的小雨滴……", "转呀转……小铃铛也跟着转……"],
        ok: ["雨声刚刚好，我也刚刚好。", "精神满满，随时可以跳上荷叶！"],
        max: ["满级啦！等雨停了，我背你到彩虹那头去。", "谢谢你陪我听了这么多场雨。以后，我替你把彩虹背回来。"],
        time: {
          dawn: ["早呀，屋檐还在滴水，今天也要蹦蹦跳跳的！", "天蒙蒙亮，瓦上的雨珠像一颗颗小铃铛。"],
          morning: ["上午好！趁雨小一点，我们去跳几个水洼吧。", "叮铃，上午的雨声听起来最有精神啦。"],
          afternoon: ["午后的雨懒洋洋的，我也有点想打盹……", "听，雨点落在荷叶上，像在敲小鼓。"],
          dusk: ["屋檐下的灯亮起来了，今天也辛苦啦。", "黄昏的雨是暖色的，你看见了吗？"],
          twilight: ["天快黑了，小铃铛在替我们数回家的脚步。", "雨还没停呢，不过灯火都亮起来了。"],
          night: ["夜深了，雨声是最好听的摇篮曲……晚安。", "小铃铛也睡了……呼……"]
        }
      },
      en: {
        greet: ["Drip, drop... I'm Rainlet. I'm in your care now.", "The rain just stopped. I was waiting for you!"],
        pat: ["Mm, that's as warm as a raindrop that just caught the sun.", "One more, and I'll jump even higher!", "You're back! I thought I heard your footsteps by the eaves."],
        dream: ["Zzz... I dreamed I hopped into a fluffy cloud.", "(rolls over) Just one more raindrop's worth of sleep..."],
        lift: ["Whoa! Am I closer to the rainbow now?", "Easy, easy! My little bell is going to ring!"],
        drop: ["Splash! Right on the mat, steady as can be.", "Hey, a perfect raindrop landing!"],
        eat: ["Moss dumpling! Mm... tastes like rain on fresh leaves.", "Small bites, or I won't grow tall.", "That was tasty. Could I have one more?"],
        play: ["Catch me, here I hop!", "Jingle, jingle! Every hop makes my bell sing.", "One more jump, and this time I'll go even higher!"],
        clean: ["Whoosh! Every little raindrop on me is sparkling now.", "All dry, and even my bell is shining.", "Squeaky clean, like after a lovely rain."],
        hungry: ["I've finished all my rain... but my tummy is still rumbling.", "Too hungry to even jingle my bell..."],
        bored: ["The rain sounds so quiet. Play with me a little?", "I've counted the lily pads three times... What are you up to?"],
        dirty: ["I've got mud on me, and my little bell feels stuffy.", "All dusty... am I not a sparkling raindrop anymore?"],
        evolve: ["Jingle! I think I can hop even higher now!", "Look! My little bell can catch the sound of the rain!"],
        level: ["I grew by a whole raindrop!", "I feel steadier on my feet."],
        dizzy: ["Whoa... little raindrops are spinning in circles...", "Round and round... even my bell is spinning..."],
        ok: ["The rain sounds just right, and so do I.", "Full of energy, ready to hop onto a lily pad!"],
        max: ["Max level! When the rain stops, I'll carry you over to the other side of the rainbow.", "Thank you for listening to so many rainy days with me. From now on, I'll bring the rainbow back for you."],
        time: {
          dawn: ["Morning! The eaves are still dripping. Let's hop into the day!", "The sky is just waking, and the drops on the tiles look like tiny bells."],
          morning: ["Good morning! While the rain is light, shall we go jump in some puddles?", "Jingle! Morning rain sounds the most lively."],
          afternoon: ["The afternoon rain is lazy... I'm getting a little sleepy too.", "Listen, the drops on the lily pads are playing a tiny drum."],
          dusk: ["The lanterns under the eaves are coming on. You did well today.", "The rain at dusk is warm in color. Can you see it?"],
          twilight: ["It's almost dark. My bell is counting our steps home.", "The rain hasn't stopped, but all the little lights are on."],
          night: ["It's late. Rain makes the sweetest lullaby... good night.", "My little bell is asleep too... Zzz..."]
        }
      }
    }
  },
  lamp: {
    id: "lamp",
    world: "rainlamp",
    color: "#DEA13B",
    tag: { zh: "灯", en: "Light" },
    names: { zh: ["灯芯", "檐灯萤", "长明灯"], en: ["Wickling", "Eavelight", "Everglow"] },
    intro: {
      zh: "雨夜里最先亮起来的小灯。长大以后，它会为整条街守夜。",
      en: "The first little light on a rainy night; grown ones keep watch over the whole street."
    },
    lines: {
      zh: {
        greet: ["晚上好……啊不对，白天也好！我是灯芯，请多关照。", "灯亮啦，我在这儿等你呢。"],
        pat: ["唔……你的手比我的小灯还暖。", "轻一点摸，火苗会晃的——嘿嘿。", "你回来啦，我把灯给你留着呢。"],
        dream: ["呼……梦里的雨夜，每扇窗都亮着灯。", "（火苗一抖一抖）再睡一小会儿……"],
        lift: ["哇，举高高！我能照到更远的地方了！", "慢点慢点，灯油要晃出来啦。"],
        drop: ["稳稳落地，灯还亮着呢！", "呼，差点把火苗吓歪。"],
        eat: ["灯油小饼干，咔嚓咔嚓，暖呼呼的。", "吃饱了，灯芯都精神了。", "再来一块吧，今天的火光好像更亮了一点。"],
        play: ["追着我的光跑吧，我飞慢一点！", "转圈圈——啊，光也转起来了。", "你看，我能把雨滴照成金色的！"],
        clean: ["擦擦灯罩，光一下子就透亮了。", "洗好啦，像新糊的纸灯一样。", "干干净净的灯火，才配得上这条街的夜。"],
        hungry: ["油快烧完啦……火苗都变小了。", "肚子空空，灯也暗了一点点……"],
        bored: ["没人来屋檐下坐一会儿吗？我的灯都要打瞌睡了。", "好安静呀……你忙完了吗？"],
        dirty: ["灯罩蒙了灰，光都闷闷的……", "灰扑扑的，照不亮你的路了。"],
        evolve: ["啪——灯芯长成小翅膀啦！", "看！我能飞过屋檐，把雨滴照成金色了！"],
        level: ["光又亮了一点点。", "灯芯又长高了一截！"],
        dizzy: ["唔……火苗在打转，眼前全是光圈……", "别晃了别晃了，灯要歪啦……"],
        ok: ["灯火正好，暖烘烘的。", "亮着呢，我瞅着就安心。"],
        max: ["满级啦！从今晚起，我替整条街守夜，也替你守着这盏灯。", "谢谢你一直给这盏小灯添油。以后不管多晚，我都会亮着等你。"],
        time: {
          dawn: ["天快亮了，这盏灯再陪你一小会儿。", "晨雾里远远的，好像已经有人起身了。"],
          morning: ["早呀，白天我也亮着，不然你会不会找不到我？", "轻轻的雨声里，灯笼像还在打哈欠。"],
          afternoon: ["午后的雨蒙蒙的，我的光看起来软乎乎的。", "把灯挂在檐下，雨落下来的样子都变温柔了。"],
          dusk: ["灯亮起来啦！黄昏的屋檐是不是最好看？", "天色一暗，就轮到我值班咯。"],
          twilight: ["你回来啦，我已经把整条街的灯都点上了。", "天边还剩一点亮，市集那边的灯笼已经全亮啦。"],
          night: ["夜安。灯还亮着，雨也还在下，你安心睡吧。", "呼……守夜守到打瞌睡了……不过灯不会灭的。"]
        }
      },
      en: {
        greet: ["Good evening—oh, good day too! I'm Wickling. Nice to meet you.", "My light's on! I've been waiting for you."],
        pat: ["Mm... your hand is even warmer than my little flame.", "Easy, the flame wobbles—hehe.", "You're back! I kept the light on for you."],
        dream: ["Zzz... a rainy night, with every window glowing...", "(the flame bobs) Just a little longer..."],
        lift: ["Whoa, up high! I can shine even farther!", "Slowly, slowly—the lamp oil will slosh out!"],
        drop: ["Landed safely, and the light's still on!", "Phew, I nearly scared my flame crooked."],
        eat: ["Lamp-oil biscuits! Crunch, crunch, nice and warm.", "All fueled up. Even my wick feels lively.", "One more, please? I think my glow got a little brighter."],
        play: ["Chase my light! I'll fly slowly.", "Spin around—ah, the light is spinning too!", "Look! I can turn raindrops into gold!"],
        clean: ["Wipe the shade, and the light comes right through.", "All washed, like a freshly papered lantern.", "A clean little light is just what this street's night deserves."],
        hungry: ["Running low on oil... my flame has gone small.", "My tummy's empty, and my light is dimming a little..."],
        bored: ["Won't somebody come sit under the eaves? My light is starting to doze.", "So quiet... Are you done with your tasks yet?"],
        dirty: ["Dust on my shade is smothering the glow...", "All dusty. I can't light your way like this."],
        evolve: ["Pop—my wick has grown little wings!", "Look! I can fly past the eaves and turn raindrops to gold!"],
        level: ["My light is a tiny bit brighter.", "My wick grew a little taller!"],
        dizzy: ["Ugh... the flame is going in circles, and I see rings of light...", "Stop spinning, stop spinning—I'm tilting over..."],
        ok: ["The light's just right, warm and cozy.", "I'm lit up and feeling fine!"],
        max: ["Max level! From tonight on, I'll keep watch over the whole street, and keep this little light burning for you.", "Thank you for always topping up this little lamp. No matter how late it gets, I'll be here, glowing."],
        time: {
          dawn: ["It's almost morning. This lamp will stay with you just a little longer.", "In the morning mist, it feels like someone far away is already up."],
          morning: ["Morning! I'm still glowing in daytime—otherwise, would you be able to find me?", "In the soft rain, the lanterns still look like they're yawning."],
          afternoon: ["The afternoon rain is misty. My glow looks all soft and fluffy.", "Hang me under the eaves, and even the rain looks gentler."],
          dusk: ["The lights are coming on! Aren't the eaves at dusk the prettiest?", "As soon as the sky darkens, it's my turn on duty."],
          twilight: ["You're back! I've already lit every lantern on the street.", "There's still a little light on the horizon, but the market lanterns are all on."],
          night: ["Good night. The light is on, the rain is still falling, so rest easy.", "Yawn... I'm nodding off on watch... but the light won't go out."]
        }
      }
    }
  },
  parasol: {
    id: "parasol",
    world: "rainlamp",
    color: "#E08590",
    tag: { zh: "伞", en: "Umbrella" },
    names: { zh: ["伞芽", "纸伞灵", "祈晴伞"], en: ["Paperbud", "Parasol", "Sunwish"] },
    intro: {
      zh: "被落在檐下的小纸伞，听见雨声就会慢慢张开。",
      en: "A little paper umbrella left under the eaves; it opens when it hears the rain."
    },
    lines: {
      zh: {
        greet: ["你好，我是伞芽。雨要是来了，我可以先帮你挡一点点。", "滴答、滴答……听见雨声，我就醒啦。"],
        pat: ["唔，伞面被摸得沙沙响……有点痒。", "再摸一下，我就为你多张开一瓣。", "你回来啦，我一直在檐下等你。"],
        dream: ["呼……梦见自己撑开成一片会走的花。", "（轻轻晃了晃）雨别停，我还没醒……"],
        lift: ["哇——我在半空中开成一朵花了！", "轻拿轻放呀，竹柄会晃的。"],
        drop: ["嗒，落地了，纸面一点都没皱。", "稳稳站好，雨滴都落在该落的地方。"],
        eat: ["纸面喝饱了露水，润润的。", "像咬了一口刚出炉的云朵……", "我得吃得饱饱的，才有力气替人挡雨呀。"],
        play: ["转一圈，纸伞就开花啦！", "接住这些小水珠，别让它们打湿你的衣角。", "我们来踩水洼吧，我替你数溅起的花！"],
        clean: ["雨水冲一冲，纸面又香又干净。", "擦得亮亮的，连金边都会反光。", "洗过的小纸伞，有一股太阳的味道。"],
        hungry: ["纸面有点干了……露水还没喝呢。", "饿得连伞瓣都软塌塌的……"],
        bored: ["一直在檐下站着，好想出去走一走呀。", "雨声都听了一百遍啦……陪我说说话吧。"],
        dirty: ["纸面沾了泥点，像被雨写花的信。", "灰扑扑的，都不好意思替你挡雨了。"],
        evolve: ["沙啦——我张开啦！现在可以替你挡雨了。", "看，金边和小手套都长出来了！"],
        level: ["我又多了一点点挡雨的本事。", "伞面好像更结实了。"],
        dizzy: ["转呀转……纸面上的雨点都在绕圈……", "唔……伞柄晃得我眼晕。"],
        ok: ["干干净净的，正好出门听雨。", "伞面精神着呢，今天的雨也不怕。"],
        max: ["满级啦！我都想好愿望了——明天一定要是晴天。", "谢谢你等我把伞撑开。以后不管晴天雨天，我都陪你走。"],
        time: {
          dawn: ["早呀，檐下还有露水。我把伞张一点点，替你接住晨光。", "天刚亮，瓦上的雨声变得轻轻的。"],
          morning: ["上午好，雨还不大，我们慢一点走。", "晨雨落在伞面上，像在敲一首小曲子。"],
          afternoon: ["下午的雨细细的，把整条街洗得发亮。", "我把伞举高一点，你就能看清路啦。"],
          dusk: ["黄昏了，雨里的灯一盏一盏亮起来了。", "收摊的伞都回家了，我们也该歇歇啦。"],
          twilight: ["天色暗啦，小心脚下的水洼，我替你看着。", "雨声慢下来了，屋檐下的灯却越来越暖。"],
          night: ["夜雨落在伞面上，像有人轻轻说晚安。", "我把伞替你撑着，今晚就安心睡吧。"]
        }
      },
      en: {
        greet: ["Hello, I'm Paperbud. If the rain comes, I can keep a little of it off you.", "Drip, drop... I wake up when I hear the rain."],
        pat: ["Mm, my paper rustles when you pat me... it tickles.", "One more pat, and I'll open another petal for you.", "You're back! I've been waiting under the eaves."],
        dream: ["Zzz... I dreamed of opening into a walking flower.", "(sways a little) Don't stop the rain yet—I'm still asleep..."],
        lift: ["Whoa—I opened like a flower in midair!", "Hold me gently, the bamboo handle wobbles!"],
        drop: ["Tap, I'm down! Not a wrinkle on my paper.", "Standing steady. Every raindrop landed right where it should."],
        eat: ["My paper drank its fill of dew—so fresh.", "Like biting into a cloud fresh from the oven...", "I need a full tummy to have the strength to shelter someone."],
        play: ["Spin around, and the paper umbrella blooms!", "Catch these little drops before they get your sleeve wet.", "Let's stomp in the puddles—I'll count the splashes!"],
        clean: ["Rinse off in the rain, and my paper smells new again.", "All polished—even the gold trim catches the light.", "A washed little paper umbrella smells like sunshine."],
        hungry: ["My paper is feeling dry... I haven't had my dew yet.", "So hungry I can't even hold my petals up..."],
        bored: ["Standing under the eaves all day... I'd love to go for a walk.", "I've listened to the rain a hundred times... talk to me?"],
        dirty: ["There are mud spots on my paper, like rain wrote all over a letter.", "All dusty. I'm too embarrassed to shelter you from the rain."],
        evolve: ["Rustle—I'm opening! Now I can keep the rain off you.", "Look! My gold trim and little gloves have grown in!"],
        level: ["I'm a tiny bit better at keeping the rain off.", "My paper feels sturdier."],
        dizzy: ["Round and round... the raindrops on my paper are circling...", "Ugh... the handle is swaying, and I feel dizzy."],
        ok: ["Clean and bright—perfect weather for listening to the rain.", "My paper is feeling lively. Today's rain is nothing to fear."],
        max: ["Max level! I've made my wish—tomorrow is sure to be sunny.", "Thank you for waiting for me to open. Rain or shine, I'll walk beside you."],
        time: {
          dawn: ["Morning. There's still dew under the eaves. I'll open just a little to catch the dawn light.", "The sky is just lightening, and the rain on the tiles has gone soft."],
          morning: ["Good morning. The rain isn't heavy—let's take the long way.", "Morning rain taps on my paper like a little tune."],
          afternoon: ["The afternoon rain is fine and misty, washing the whole street bright.", "I'll hold my canopy a bit higher so you can see the road."],
          dusk: ["It's dusk. The lanterns are coming on one by one in the rain.", "The market umbrellas have all gone home. Time for us to rest too."],
          twilight: ["It's getting dark—mind the puddles. I'll keep an eye out for you.", "The rain is slowing, but the lights under the eaves are growing warmer."],
          night: ["Night rain taps on my paper like someone softly saying good night.", "I'll keep my canopy over you. Sleep well tonight."]
        }
      }
    }
  },
  // >>> Windloom residents (generated by windloom/integrate_species.py)
  thread: {
    id: "thread",
    world: "windloom",
    color: "#5678B8",
    tag: { zh: "风", en: "Wind" },
    names: { zh: ["线芽", "绢尾鼬", "织风貂"], en: ["Threadbud", "Silktail", "Windweaver"] },
    intro: { zh: "灵感来自晾布时被风抽走的长线头。它们的绢尾不是围巾，而是从头到尾长成的一条会呼吸的尾巴；跑起来的时候，尾巴总比身体慢半拍。", en: "Born from loose threads teased out by the wind while cloth dries. Their silk tail is not a scarf but a breathing extension of themselves; when they run, it always follows half a beat behind." },
    lines: {
      zh: {
        greet: [
            "呼——你好，我是被风牵过来的。",
            "嘘……听见了吗？风正在布缝里打转呢。"
          ],
        pat: [
            "尾巴自己会跟着你的手走，像围巾一样暖吧？",
            "轻轻摸就好……线头会散的。",
            "嗯……风停了，你的手还停在头上。"
          ],
        dream: [
            "呼……梦见一整条晾满布的巷子。",
            "尾巴在梦里追着风跑，追着追着就绕成了一个结。",
            "唔……蓝布还没干，先别收……"
          ],
        lift: [
            "哇——尾巴先飘起来了！",
            "喂、喂，我的尾巴还在下面呢。",
            "上面的风……好大，舒服。"
          ],
        drop: [
            "呼，落地了。尾巴还在半空飘着呢。",
            "软垫接住啦，线头一根都没乱。",
            "稳稳的，就是尾巴慢了一拍。"
          ],
        eat: [
            "布丁一样的软糕，呼——慢慢吃。",
            "蓝莓味的？尾巴闻到了，先替我先尝一口。",
            "线头也精神起来了。"
          ],
        play: [
            "转圈！尾巴会跟着我画一个大大的圆。",
            "追我的尾巴？它可比我灵活多了！",
            "再快一点——呼，尾巴都飘成一条长绸了。"
          ],
        clean: [
            "清水冲一冲，蓝布和尾巴都亮亮的。",
            "甩一甩水珠，尾巴要晾一会儿才干。",
            "像刚染好的靛蓝一样清爽。"
          ],
        hungry: [
            "肚子空空的……尾巴也垂下来了。",
            "线头蔫了，风一吹都打不起精神。"
          ],
        bored: [
            "风都停了……我们找个有风的地方吧。",
            "尾巴在门口绕了第三圈啦，你还没忙完吗？"
          ],
        dirty: [
            "沾了一点泥……蓝布要变灰布了。",
            "尾巴尖灰扑扑的，都不像晚霞了。"
          ],
        evolve: [
            "尾巴又长了一截！现在能替你围住整个凉风了。",
            "看，我的尾巴把整条风都编进来了！"
          ],
        level: [
            "线头结实了一点，打结都更顺手了。",
            "好像又多听懂了一点风的话。"
          ],
        dizzy: [
            "天旋地转……尾巴都绕成毛线球了。",
            "呼……布片和云一起在眼前打转。"
          ],
        ok: [
            "今天的风刚刚好，尾巴飘得很舒服。",
            "晾架上的布在拍手，我也精神满满的。"
          ],
        max: [
            "满级啦！我的尾巴长成了一条真正的长绸，谢谢你一直耐心等它飘过来。",
            "风走过的每条路，我都替你记在尾巴的花纹里了。"
          ],
        time: {
          dawn: [
              "清晨的雾还没散，尾巴上先挂了一层湿湿的露水。",
              "第一缕风从坡下吹来啦，呼——早呀。"
            ],
          morning: [
              "早上的风带着青草味，最适合把尾巴晾得蓬蓬的。",
              "听，晾架上的布开始拍手了，风醒啦。"
            ],
          afternoon: [
              "午后的风暖洋洋的，尾巴一摇一摇，像在打扇子。",
              "萤金线被太阳照得亮亮的，呼，要跟着风跑一圈吗？"
            ],
          dusk: [
              "黄昏的风把布染成橘红，我的耳尖也是。",
              "快看，我的尾巴接住了一片晚霞！"
            ],
          twilight: [
              "天色一点点沉下来，尾巴收拢在你身边，像一条柔软的围巾。",
              "黄昏的风慢悠悠的，我们也不着急，好吗？"
            ],
          night: [
              "夜里风小，尾巴轻轻晃着，像在哼摇篮曲。",
              "呼……把尾巴盖在你手边，暖和的。晚安。"
            ],
        }
      },
      en: {
        greet: [
            "Whoosh—hello! The wind tugged me over your way.",
            "Shh… listen. The breeze is chasing around the seams of the cloth."
          ],
        pat: [
            "My tail still follows your hand all on its own—warm as a scarf, right?",
            "Gently, please… loose threads can unravel.",
            "Mm… the wind stopped, but your hand is still on my head."
          ],
        dream: [
            "Whoosh… I dream of a whole lane hung with drying cloth.",
            "My tail chases the wind in my sleep, until it loops itself into a knot.",
            "Mm… the indigo cloth isn't dry yet, don't take it in…"
          ],
        lift: [
            "Whoa—my tail floated up first!",
            "Hey, hey, my tail's still down there!",
            "The wind up here… is strong. I like it."
          ],
        drop: [
            "Phew, landed. My tail is still drifting a little above me.",
            "The cushion caught us—not a single thread out of place.",
            "Steady. My tail's just half a beat behind."
          ],
        eat: [
            "A little pudding-soft cake, whoosh—slow bites.",
            "Blueberry flavor? My tail smelled it and wants the first taste.",
            "Even my threads feel perkier now."
          ],
        play: [
            "Spin! My tail traces a big, wide circle behind me.",
            "Chase my tail? It's much quicker than I am!",
            "A little faster—whoosh, my tail's a long ribbon already!"
          ],
        clean: [
            "A rinse of fresh water makes my indigo and my tail shine.",
            "Shake off the drops; my tail needs a moment to dry.",
            "Crisp as freshly dyed indigo."
          ],
        hungry: [
            "My tummy's empty… my tail is drooping too.",
            "My threads are wilting—they can't even catch a breeze."
          ],
        bored: [
            "The wind has stopped… let's find a place where it still blows.",
            "My tail has circled the door three times. Are you not done yet?"
          ],
        dirty: [
            "A splatter of mud… my indigo is turning gray.",
            "My tail tip is all dusty, not a bit like an evening sky."
          ],
        evolve: [
            "My tail grew another length! I can wrap it around you against the whole chill now.",
            "Look—I've woven a whole current of wind into my tail!"
          ],
        level: [
            "My threads feel a little sturdier, knots and all.",
            "I think I understand the wind a little better now."
          ],
        dizzy: [
            "The world's spinning… my tail's wound into a yarn ball.",
            "Whoosh… scraps of cloth and clouds are circling before my eyes."
          ],
        ok: [
            "The breeze is just right today—my tail is floating so comfortably.",
            "The drying cloth is flapping applause, and I feel lively too."
          ],
        max: [
            "Max level! My tail has become a true long silk, and thank you for waiting patiently for it to drift your way.",
            "Every road the wind ever walked is kept for you in the patterns of my tail."
          ],
        time: {
          dawn: [
              "The morning mist hasn't lifted; a layer of damp dew clings to my tail first.",
              "The first breeze comes up from below the slope—whoosh—good morning."
            ],
          morning: [
              "The morning wind smells of grass—best time to air out my tail until it's fluffy.",
              "Listen, the cloth on the rack has started to clap. The wind's awake!"
            ],
          afternoon: [
              "The afternoon breeze is warm and lazy; my tail sways like a hand fan.",
              "The golden thread catches the sun. Whoosh—want to race a lap with the wind?"
            ],
          dusk: [
              "At dusk the wind dyes every cloth persimmon-red—and my ear tips too.",
              "Look, look! My tail just caught a piece of the sunset."
            ],
          twilight: [
              "The sky is settling down; my tail curls in close beside you like a soft scarf.",
              "The evening wind is slow and easy. We don't have to hurry, okay?"
            ],
          night: [
              "The wind's quiet at night, and my tail sways gently, humming a lullaby.",
              "Whoosh… let my tail rest by your hand, all warm. Good night."
            ],
        }
      }
    }
  },
  kite: {
    id: "kite",
    world: "windloom",
    color: "#E8B650",
    tag: { zh: "风", en: "Wind" },
    names: { zh: ["绒雀", "剪尾燕", "风鸢燕"], en: ["Flufflet", "Sheartail", "Skykite"] },
    intro: { zh: "把纸鸢的骨架和燕子的剪尾合在一起。翅膀上的茜红、姜黄与靛蓝取自晾架上的布；风越大，它们越兴奋，成体的双翼展开就是一只停在风里的彩色风筝。", en: "A kite's frame joined to a swallow's forked tail. The madder red, turmeric gold and indigo on their wings come from the cloth on the drying racks; the stronger the wind, the happier they get, and a grown one spreads its wings like a colorful kite in the breeze." },
    lines: {
      zh: {
        greet: [
            "呼啦——你好呀！我是追着风筝跑来的！",
            "欢迎欢迎！今天也要一起飞得高高的！"
          ],
        pat: [
            "再摸一下嘛！我头顶的绒羽会蓬成一个新风筝！",
            "嘿嘿，痒痒的——就像风挠过翅膀！",
            "你的手好稳，像系风筝的那根线。"
          ],
        dream: [
            "呼噜……翅膀张开了，我在云里打滚……",
            "梦里的线好长好长，一直通到太阳那边。",
            "唔……风别停，再飞一圈……"
          ],
        lift: [
            "起飞喽——！我是高高的风鸢燕！",
            "哇哇，这里视野真好！",
            "线在你手里，飞得再高我也不怕。"
          ],
        drop: [
            "呼啦，落地！我的尾巴先着地，翅膀还没收好！",
            "降落得稳稳当当！",
            "轻飘飘的，像落回一张晒暖的布上。"
          ],
        eat: [
            "烤栗子！咔嚓咔嚓，像在咬小线轴！",
            "唔——甜甜的，吃完翅膀都有力气啦。",
            "再来一颗！风大要多补一点能量！"
          ],
        play: [
            "接住这根线头！再抛高一点，我能飞过去！",
            "追我呀追我呀——呼啦，我先拐弯啦！",
            "风来了！起飞起飞！"
          ],
        clean: [
            "冲冲冲——羽毛和翅膀都亮起来了！",
            "洗完晒一晒，我就是最鲜亮的红黄蓝风筝！",
            "水滴甩掉甩掉，尾巴重新飘逸！"
          ],
        hungry: [
            "肚子咕噜噜……快拉不住风筝线了……",
            "饿得翅膀都抬不起来，飞不动啦……"
          ],
        bored: [
            "好想飞——去有风的地方好不好？",
            "我们已经绕着屋子转了三圈啦，出去玩嘛！"
          ],
        dirty: [
            "嘶——羽毛上沾灰了，颜色都灰蒙蒙的。",
            "尾巴尖沾了泥，飞起来都不利索了。"
          ],
        evolve: [
            "呼啦——我的剪尾分叉啦！现在可以在风里稳稳停住！",
            "看我的翅膀！今天起，我能在风里翻跟头！"
          ],
        level: [
            "翅膀又长硬了一点！",
            "我现在能飞得更远啦！"
          ],
        dizzy: [
            "天转地转……风筝线都绕成球了……",
            "啊呀，翅膀在眼前转圈圈……"
          ],
        ok: [
            "风刚刚好！翅膀痒痒的，随时可以起飞！",
            "阳光晒得绒羽暖烘烘的，今天精神满分！"
          ],
        max: [
            "满级！我已经长成一只有着彩色长翼的大风筝啦！谢谢你一直把线握得这么稳。",
            "以后不管风往哪边吹，我都会顺着你这边飞回来！"
          ],
        time: {
          dawn: [
              "清晨的风软软的，像刚解开的风筝线。",
              "天边亮起来啦！趁太阳还没爬高，我们先飞一圈？"
            ],
          morning: [
              "早晨的风清清爽爽！翅膀一扇，整条山脊都在下面。",
              "看，晾架上的布在向风招手，我也要起飞啦！"
            ],
          afternoon: [
              "下午的风最有劲！张开翅膀就能把自己晒成一幅画。",
              "金色的太阳就在我翅膀上——呼啦，你要不要追上来？"
            ],
          dusk: [
              "黄昏的风是橘红色的，把我也染成一只晚霞风筝吧！",
              "太阳要下山啦，线还牵在你手里，我就一点也不怕。"
            ],
          twilight: [
              "傍晚的风变轻了，我把翅膀收一收，停在你的肩头。",
              "天快黑了，夜里的风有点凉，我们靠在一起吧。"
            ],
          night: [
              "嘘——月亮升起来了，今晚的夜空像一块深蓝的布。",
              "把翅膀当被子盖好，等明早的第一阵风再起飞。晚安！"
            ],
        }
      },
      en: {
        greet: [
            "Whoosh—hello! I ran here chasing a kite!",
            "Welcome, welcome! Let's fly high together today!"
          ],
        pat: [
            "One more pat! My tuft turns into a brand-new kite when it fluffs up!",
            "Hehe, ticklish—like the wind brushing my wings!",
            "Your hand's so steady—like the string that holds a kite."
          ],
        dream: [
            "Zzz… wings out wide, rolling around in the clouds…",
            "In my dream the string is so long it reaches all the way past the sun.",
            "Mm… don't let the wind stop. One more lap…"
          ],
        lift: [
            "Takeoff—! I'm a high-flying sky kite!",
            "Whoa, whoa, what a view up here!",
            "With the string in your hand, I'm not afraid how high I fly."
          ],
        drop: [
            "Whoosh—landed! My tail touched down first; my wings haven't folded yet!",
            "A nice, neat landing!",
            "Light as a feather, as if I landed back on sun-warmed cloth."
          ],
        eat: [
            "Toasted chestnuts! Crunch crunch—like nibbling tiny spools of thread!",
            "Mm—sweet! My wings are full of energy now!",
            "One more! Big wind needs big fuel!"
          ],
        play: [
            "Catch this loose thread! Toss it higher—I can fly to it!",
            "Catch me if you can—whoosh, I turned first!",
            "Wind's here! Up, up, takeoff!"
          ],
        clean: [
            "Splash, splash—feathers and wings are shining again!",
            "Wash and air-dry me; I'm the brightest red, yellow and blue kite around!",
            "Shake off the drops—my tail's flowing again!"
          ],
        hungry: [
            "My tummy's rumbling… I can barely hold the kite string…",
            "Too hungry to lift my wings. Can't fly like this…"
          ],
        bored: [
            "I want to fly—let's go somewhere windy, okay?",
            "We've walked three laps around the room already. Let's go out and play!"
          ],
        dirty: [
            "Hiss—dust on my feathers; all my colors look gray.",
            "My tail tip has mud on it. It's hard to fly smoothly."
          ],
        evolve: [
            "Whoosh—my forked tail is here! I can now hover steadily in the wind!",
            "Look at my wings! From today on, I can somersault on the breeze!"
          ],
        level: [
            "My wings feel a little stronger!",
            "I can fly farther now!"
          ],
        dizzy: [
            "Everything's spinning… the kite string is wound into a ball…",
            "Whoa—wings are going round and round before my eyes…"
          ],
        ok: [
            "The wind's just right! My wings are itching to take off!",
            "The sun's warm on my feathers—top spirits today!"
          ],
        max: [
            "Max level! I've grown into a grand kite with long, colorful wings! Thanks for always holding the string so steady.",
            "No matter which way the wind blows, I'll always fly back to your side!"
          ],
        time: {
          dawn: [
              "The morning wind is soft, like a kite string just being let out.",
              "The horizon is brightening! Before the sun gets high, shall we fly a lap?"
            ],
          morning: [
              "The morning breeze is crisp! One flap and the whole ridge is below us.",
              "Look, the drying cloth is waving at the wind. I'm taking off!"
            ],
          afternoon: [
              "The afternoon wind is at its strongest! Spread my wings and I'm a painting hung in the sky.",
              "The golden sun is right on my wings—whoosh, want to chase me up here?"
            ],
          dusk: [
              "Dusk wind is persimmon-red. Dye me into an evening-sky kite too!",
              "The sun's going down behind the slope. With the string still in your hand, I'm not scared at all."
            ],
          twilight: [
              "The evening wind has softened. I'll fold my wings and perch on your shoulder.",
              "It's getting dark, and the night wind's a bit chilly. Let's stay close."
            ],
          night: [
              "Shh—the moon is up. Tonight the sky is a bolt of deep indigo cloth.",
              "Fold my wings over you like a blanket. We'll take off again with the first breeze in the morning. Good night!"
            ],
        }
      }
    }
  },
  fleece: {
    id: "fleece",
    world: "windloom",
    color: "#62B39C",
    tag: { zh: "风", en: "Wind" },
    names: { zh: ["棉苞", "绒角羊", "云绵兽"], en: ["Cottonbud", "Fleecehorn", "Cloudfleece"] },
    intro: { zh: "原型是刚晒过的云和打卷的毛线。两只金角是它们最骄傲的地方，上面的螺旋像风走过的纹路；它们走过的地方，会留下一股太阳晒过棉布的味道。", en: "Part sun-warmed cloud, part curled-up yarn. Their two golden horns are their greatest pride, each spiral tracing the path the wind has walked; wherever they go, they leave the warm scent of sun-dried cotton behind." },
    lines: {
      zh: {
        greet: [
            "咩……你好，太阳晒过的棉布味，我很喜欢。",
            "嗨……我是从刚晒暖的云里滚下来的。"
          ],
        pat: [
            "咩——像在揉一团刚晒过的棉花，舒服。",
            "再摸一会儿……我快要睡着了。",
            "你的手心好暖和，像枕头。"
          ],
        dream: [
            "呼……云朵枕头，软软的……",
            "咩……梦到毛线团从山坡上滚下去，然后发起了芽……",
            "唔……再晒一小会儿太阳……就一小会儿……"
          ],
        lift: [
            "咩！轻、轻点，我的羊毛要散了！",
            "原来……风是从这个高度吹来的。",
            "云里雾里的……我是不是飘起来了？"
          ],
        drop: [
            "咩……稳稳地落在垫子上，像掉进一床棉被里。",
            "呼——刚刚好像变成了一朵降落的云。",
            "脚重新踩到地上了，安心。"
          ],
        eat: [
            "咩……香喷喷的草饼，慢慢嚼。",
            "是晒过太阳的棉花糖味吗？不对，是青草！",
            "好吃……尾巴的毛都暖起来了。"
          ],
        play: [
            "滚呀滚……嘿咻，毛线团一样滚下山坡。",
            "抓我呀……我跑得不快，但我的羊毛很软！",
            "风把羊毛吹得像一片云，咩——"
          ],
        clean: [
            "凉凉的清水冲过羊毛，蓬松起来了。",
            "甩一甩……咩，水珠都变成小星星了。",
            "晒干以后，又是一朵干净的云。"
          ],
        hungry: [
            "咩……肚子扁扁的，像没晒鼓的棉花。",
            "好饿……连打卷的羊毛都没力气了……"
          ],
        bored: [
            "咩……羊毛都趴在身上了，陪我晒会儿太阳吧。",
            "你忙完了吗？我在这里数云，已经数到第三十三朵了。"
          ],
        dirty: [
            "羊毛上沾了泥巴，蓬蓬的云变沉了。",
            "咩……身上灰灰的，像下了雨的棉被。"
          ],
        evolve: [
            "咩！两只金角都探出来啦，太阳照在上面亮闪闪的！",
            "角上的卷纹，又多绕了一圈风的味道。"
          ],
        level: [
            "羊毛厚了一点点，靠着更暖了。",
            "金角上多了一点亮光，咩。"
          ],
        dizzy: [
            "咩……金角上的圈圈全在眼前转……",
            "天和地像毛线团一样缠在一起了……"
          ],
        ok: [
            "咩，羊毛晒得暖暖的，正是最舒服的温度。",
            "身上都是太阳的味道，今天心情也软绵绵的。"
          ],
        max: [
            "满级啦，咩……金角长成了最漂亮的两道螺旋，谢谢你把最暖的阳光留给我。",
            "以后你累了，就来靠一靠我的羊毛吧。"
          ],
        time: {
          dawn: [
              "清晨的草叶上还挂着露珠……我慢慢走，不着急。",
              "第一缕阳光晒到角尖啦，咩，早。"
            ],
          morning: [
              "上午的风暖起来了，羊毛被吹得蓬蓬的，好舒服……",
              "太阳晒着左半边的羊毛，右半边还想再要一点。"
            ],
          afternoon: [
              "午后的草坡像一条大被子，咩……我想在上面打个滚。",
              "晒得正好的云朵，就是这个温度。我要把羊毛晒到满分。"
            ],
          dusk: [
              "夕阳把金角晒成橘色的了，咩……好漂亮。",
              "风里有烤暖的草香，让我想起刚收的棉被。"
            ],
          twilight: [
              "天慢慢暗了，羊毛还留着白天的太阳味。",
              "傍晚的坡上有点凉，咩……可以靠近你一点吗？"
            ],
          night: [
              "月亮好圆，像一只软软的枕头。咩……困了。",
              "把脸埋进蓬松的羊毛里，听着风，我要睡啦。晚安……"
            ],
        }
      },
      en: {
        greet: [
            "Baa… hello. I love the smell of sun-dried cotton.",
            "Hi… I rolled down here from a sun-warmed cloud."
          ],
        pat: [
            "Baa—like kneading a puff of freshly sun-dried cotton. So cozy.",
            "A little longer… I'm about to fall asleep.",
            "Your palm is so warm, like a pillow."
          ],
        dream: [
            "Zzz… cloud pillows, all soft and fluffy…",
            "Baa… I dreamed a ball of yarn rolled down the hill and sprouted…",
            "Mm… just one more minute of sun… just one…"
          ],
        lift: [
            "Baa! G-gently—my fleece is coming loose!",
            "So… so this is where the wind comes from.",
            "Clouds in my eyes… am I floating?"
          ],
        drop: [
            "Baa… a soft landing on the mat, like falling into a cotton quilt.",
            "Phew—I think I was a little cloud coming down to land.",
            "My feet are on the ground again. That's reassuring."
          ],
        eat: [
            "Baa… a fragrant grass cake. Chewing slowly.",
            "Is that sun-dried cotton candy? No—fresh grass!",
            "Yummy… the wool on my tail feels warm."
          ],
        play: [
            "Roll, roll… heave-ho, down the slope like a ball of yarn.",
            "Catch me… I'm not fast, but my fleece is soft!",
            "The wind fluffs my wool into a cloud. Baa—"
          ],
        clean: [
            "Cool fresh water rinses through my wool, and I fluff right up.",
            "Shake, shake… baa, every drop turned into a little star.",
            "Once I dry, I'll be a clean little cloud again."
          ],
        hungry: [
            "Baa… my tummy feels flat, like cotton that hasn't puffed up yet.",
            "So hungry… even my curly wool has no bounce left…"
          ],
        bored: [
            "Baa… my fleece is lying flat. Will you sit in the sun with me?",
            "Are you done yet? I'm counting clouds—I'm already on my thirty-third."
          ],
        dirty: [
            "There's mud on my wool; this fluffy cloud feels heavy.",
            "Baa… I'm all gray, like a quilt that got caught in the rain."
          ],
        evolve: [
            "Baa! Both golden horns have come out, shining in the sun!",
            "The spiral on my horns has one more turn—it smells like the wind."
          ],
        level: [
            "My fleece is a little thicker. Lean on me—so warm.",
            "A little more shine on my golden horns. Baa."
          ],
        dizzy: [
            "Baa… the spirals on my horns are spinning in front of my eyes…",
            "Sky and ground are tangled up like a ball of yarn…"
          ],
        ok: [
            "Baa, the wool is perfectly sun-warmed—the coziest temperature.",
            "I smell like sunshine all over. My heart feels soft and fluffy today."
          ],
        max: [
            "Max level, baa… My golden horns have grown into two lovely spirals. Thank you for saving the warmest sunlight for me.",
            "Whenever you're tired, come lean on my wool for a while."
          ],
        time: {
          dawn: [
              "Dew still hangs from every blade of grass… I'll walk slowly, no hurry.",
              "The first ray of sun just touched my horn tips. Baa, morning."
            ],
          morning: [
              "The morning breeze is warming up; it fluffs my wool so nicely…",
              "The sun's warming my left half. My right half would like some more, please."
            ],
          afternoon: [
              "The afternoon slope is like a big blanket. Baa… I want to roll on it.",
              "This is just the right warmth for a well-dried cloud. I'm going to bake my wool to perfection."
            ],
          dusk: [
              "The setting sun turns my golden horns orange. Baa… so pretty.",
              "The wind smells of warm grass—it reminds me of a freshly gathered quilt."
            ],
          twilight: [
              "The sky's dimming, but my wool still holds the day's sunlight.",
              "The evening slope is getting chilly. Baa… may I come a little closer to you?"
            ],
          night: [
              "The moon is so round, like a soft pillow. Baa… sleepy.",
              "I'll bury my face in my fluffy wool and listen to the wind. I'm going to sleep now. Good night…"
            ],
        }
      }
    }
  },
  // <<< Windloom residents

  // >>> Echoshore residents
  tidelilt: {
    id: "tidelilt",
    world: "echoshore",
    color: "#208F98",
    tag: { zh: "听", en: "Listener" },
    names: { zh: ["听听", "浪耳兔", "回潮兔"], en: ["Pipkin", "Surflop", "Tidelilt"] },
    intro: { zh: "它把左耳贴在沙上，右耳留给你。听到熟悉的脚步，卷起的尾巴就会悄悄松一圈。", en: "One ear on the sand, one for you. When it hears a familiar step, its tail unwinds a little." },
    lines: {
      zh: {
        greet: ["听到啦。是你鞋底那颗小石子。"],
        pat: ["这边耳朵也要，轻轻的。"],
        dream: ["沙子在说梦话……嘘……"],
        lift: ["咦，海怎么一下子远了？"],
        drop: ["落地了。让我听听地底下。"],
        eat: ["嚼一口，耳朵就抖一下。"],
        play: ["你走几步，我闭上眼猜猜。"],
        clean: ["耳尖的盐都洗掉啦，好轻！"],
        hungry: ["咕噜……这回不是浪。"],
        bored: ["我听到好远的船了。想听近一点的你。"],
        dirty: ["沙粒钻进耳朵，走一步响一下。"],
        evolve: ["尾巴卷起来啦！你听，里面藏着一阵潮。", "耳朵长长了，听得见拱门那一边啦。"],
        level: ["又认出一种脚步声！"],
        dizzy: ["左耳、右耳……哪边是岸？"],
        ok: ["我在听呢。慢慢说。"],
        max: ["整座岛的声音我都认得了。还是最喜欢你回来的那几步。"],
        time: {
          dawn: ["第一波潮刚退，脚印还很浅。"],
          morning: ["风从左边来。靠我右边坐吧。"],
          afternoon: ["耳朵晒得暖烘烘的，借你靠一会儿。"],
          dusk: ["夕阳落下去的时候，浪声也变轻了。"],
          twilight: ["石拱那头还有人走路，听见没？"],
          night: ["留一只耳朵醒着，等你说晚安。"]
        }
      },
      en: {
        greet: ["There it is. That little pebble in your shoe."],
        pat: ["The other ear too, please. Softly."],
        dream: ["The sand is talking in its sleep… shh…"],
        lift: ["Oh! How did the sea get so far away?"],
        drop: ["Back on the ground. Listen underneath."],
        eat: ["One twitch of the ears with every bite."],
        play: ["Take a few steps. I’ll guess with my eyes shut."],
        clean: ["The salt is off my ears. They feel so light!"],
        hungry: ["Rumble… that one wasn’t the sea."],
        bored: ["I can hear the faraway boats. I’d rather hear you up close."],
        dirty: ["There’s a grain of sand ticking in my ear."],
        evolve: ["My tail curled! There’s a whole tide in it.", "My ears can hear the far side of the arch now."],
        level: ["Another footstep I know by heart!"],
        dizzy: ["Left ear, right ear… which way is shore?"],
        ok: ["I’m listening. Take your time."],
        max: ["I know every sound on the island. My favourite is still those last few steps home."],
        time: {
          dawn: ["The first tide just went out. The tracks are barely there."],
          morning: ["Wind from the left. Sit on my right."],
          afternoon: ["My ears are sun-warm. Lean on one for a while."],
          dusk: ["The waves soften as the sun goes down."],
          twilight: ["Someone’s walking beyond the arch. Hear that?"],
          night: ["I’ll keep one ear awake for your goodnight."]
        }
      }
    }
  },
  conchord: {
    id: "conchord",
    world: "echoshore",
    color: "#E76647",
    tag: { zh: "叩", en: "Drummer" },
    names: { zh: ["叩叩", "旋壳蟹", "鸣螺蟹"], en: ["Knokki", "Whorlkin", "Conchord"] },
    intro: { zh: "总是慢半拍，原来是在等你先敲。它把两个人的节奏藏在螺纹最深的地方。", en: "It waits half a beat for you to go first. Your shared rhythm lives deep in the spiral of its shell." },
    lines: {
      zh: {
        greet: ["叩、叩。第三下轮到你。"],
        pat: ["壳顶这儿，声音最圆。"],
        dream: ["一、二……空一拍……"],
        lift: ["等一下，我得把小螯收好！"],
        drop: ["咚！这一下真齐。"],
        eat: ["咔嚓。脆的最合拍。"],
        play: ["你敲一下，我回两下，来！"],
        clean: ["壳口擦亮了，试个音。叮！"],
        hungry: ["肚子先敲起来了……"],
        bored: ["独奏太久了，来合一小段？"],
        dirty: ["壳缝卡着沙，声音哑了。"],
        evolve: ["螺纹多了一圈，敲起来更响了！", "这只螯举起来，整个浅滩都听得见。"],
        level: ["又稳稳接住一拍。"],
        dizzy: ["拍子转反啦！等一等我。"],
        ok: ["今天的节奏，你定。"],
        max: ["整首都会敲啦。最后空一拍，留给你。"],
        time: {
          dawn: ["轻点敲，小石头还在睡。"],
          morning: ["我捡了两片贝壳，试试哪片更响。"],
          afternoon: ["热沙子烫脚，横着走快一点！"],
          dusk: ["敲三下，把晚霞叫过来。"],
          twilight: ["天暗了，跟着我的拍子走。"],
          night: ["今晚不敲了。螯给你牵着。"]
        }
      },
      en: {
        greet: ["Knock, knock. The third one is yours."],
        pat: ["Right on top. That’s the roundest sound."],
        dream: ["One, two… and a rest…"],
        lift: ["Hang on, let me tuck my claws in!"],
        drop: ["Thump! Right on the beat."],
        eat: ["Crunch. Crispy food keeps perfect time."],
        play: ["You tap once, I tap twice. Ready?"],
        clean: ["A clean shell calls for a sound check. Ting!"],
        hungry: ["My tummy started the beat without me…"],
        bored: ["That was a long solo. Duet?"],
        dirty: ["Grit in the grooves. My shell sounds hoarse."],
        evolve: ["One more turn in my shell. Hear how it rings!", "With this claw up, the whole beach can hear us."],
        level: ["Caught another beat."],
        dizzy: ["The beat’s going backwards! Wait for me."],
        ok: ["You set the tempo today."],
        max: ["I know the whole rhythm now. I left the last beat for you."],
        time: {
          dawn: ["Soft taps. The pebbles are asleep."],
          morning: ["Two shells washed up. Which one rings louder?"],
          afternoon: ["Hot sand! A little faster sideways!"],
          dusk: ["Three knocks for the evening sky."],
          twilight: ["It’s getting dark. Walk to my beat."],
          night: ["No more drumming tonight. Hold my claw."]
        }
      }
    }
  },
  cantara: {
    id: "cantara",
    world: "echoshore",
    color: "#6875CC",
    tag: { zh: "应", en: "Singer" },
    names: { zh: ["小啾", "踏汐鸟", "长歌鹭"], en: ["Peepip", "Stepwhistle", "Cantara"] },
    intro: { zh: "它沿水线量脚步，走三步就回头。要是你没跟上，它就把最后一个音唱得很长。", en: "Every third step along the tide line, it looks back. If you fall behind, it holds the last note until you catch up." },
    lines: {
      zh: {
        greet: ["啾——你也会吹口哨吗？"],
        pat: ["顺着羽毛，往风吹的方向。"],
        dream: ["再唱最后一声……呼……"],
        lift: ["这么高，已经看得见下一片沙洲了！"],
        drop: ["双脚落地，正好两个音。"],
        eat: ["先吃饱，才有气把长音唱完。"],
        play: ["追着白浪跑，谁先碰到水谁唱！"],
        clean: ["羽毛分开了，风又能穿过去了。"],
        hungry: ["有点饿，尾音飞不远了。"],
        bored: ["我回头三次了，你怎么还不来呀？"],
        dirty: ["翅尖湿沙太沉，抬不起来了。"],
        evolve: ["腿长了一截，能走到更深的水里了！", "这次不用换气，就能唱到对岸。"],
        level: ["又能多唱一小节啦！"],
        dizzy: ["两条水线……我该跟哪条？"],
        ok: ["慢点走，我跟你同一步。"],
        max: ["石拱把我的歌送了回来。这一遍，换我陪你走。"],
        time: {
          dawn: ["早呀！第一声送给你。"],
          morning: ["浅滩刚露出来，跟我去踩水吧。"],
          afternoon: ["翅膀底下有一小片阴凉，够我们俩。"],
          dusk: ["太阳快碰到水了，来得及再唱一段。"],
          twilight: ["看，我的翅尖也变成蓝紫色了。"],
          night: ["今晚用气声，别吵醒小螃蟹。"]
        }
      },
      en: {
        greet: ["Peeep! Can you whistle too?"],
        pat: ["With the feathers, the way the wind goes."],
        dream: ["Just one more note… zzz…"],
        lift: ["Up here I can see the next sandbar!"],
        drop: ["Two feet down. Two notes."],
        eat: ["A full belly helps me hold the long note."],
        play: ["Chase the foam! First one wet has to sing!"],
        clean: ["My feathers are free. The breeze slips through again."],
        hungry: ["Hungry. My last note won’t carry."],
        bored: ["I’ve looked back three times. Coming?"],
        dirty: ["Wet sand is weighing my wing down."],
        evolve: ["Longer legs! I can wade deeper now.", "All the way across the water in one breath."],
        level: ["Another phrase in one breath!"],
        dizzy: ["Two shorelines… which one do I follow?"],
        ok: ["Walk slowly. I’ll match your step."],
        max: ["The arch sent my song back. This time I’ll walk beside you."],
        time: {
          dawn: ["Morning! My first note is yours."],
          morning: ["The flats just surfaced. Come wading!"],
          afternoon: ["A little shade under my wing. Just enough for two."],
          dusk: ["The sun almost touched the water. Time for one more phrase."],
          twilight: ["Look, the tips of my wings match the violet sky."],
          night: ["A whisper tonight. Let the little crab sleep."]
        }
      }
    }
  },
  // <<< Echoshore residents

  // >>> Yuzu Vale residents
  pipnut: {
    id: "pipnut",
    world: "yuzu",
    color: "#D97729",
    tag: { zh: "柚", en: "Yuzu" },
    names: { zh: ["籽栗", "卷柚鼠", "冬藏栗鼠"], en: ["Pipnut", "Zestcurl", "Winterkeep"] },
    intro: {
      zh: "两爪里藏着一粒柚籽。你一走近，它就悄悄松开一点。",
      en: "Come close. Two tiny paws part to show you a yuzu seed."
    },
    lines: {
      zh: {
        greet: ["给你看一下，不能咬哦。", "你也来藏过冬的柚子吗？我知道好地方！"],
        pat: ["轻点，尾巴里有秘密。", "手这么凉？放到我尾巴底下。", "嘿，这下你也有柚子味了。"],
        dream: ["一瓣给你……两瓣给你……", "嘘，籽要发芽了……"],
        lift: ["高一点！够着那颗黄的就好！", "先说好，别抖我的尾巴！"],
        drop: ["一、二、三，籽都在！", "这块雪松松的，正好藏东西。"],
        eat: ["咔嚓！里面还藏着一颗脆的！", "我吃小半边，剩下的包好。", "酸得耳朵都竖起来了！"],
        play: ["猜猜看，籽在哪只爪里？", "咱俩一人捏一头，别把皮拉断啦！"],
        clean: ["指缝里的果汁也洗掉啦！", "尾巴甩三下，蓬！又卷回来了。"],
        hungry: ["我藏了好多吃的……藏哪儿了呢？", "空着肚子，闻什么都像烤栗子。"],
        bored: ["能帮我在雪里踩几串假脚印吗？", "只有我猜的话，每次都是左爪。"],
        dirty: ["哎呀，果酱粘住尾巴了。", "再不洗爪子，籽都拿不下来了。"],
        evolve: ["这次没断！你看，从这头到这头。", "尾巴又卷了一圈，能多藏一瓣了！"],
        level: ["今天能多捧一粒了！", "瞧，我踮脚能碰到那根树枝了！"],
        dizzy: ["谁把谷里也卷起来了？", "左爪……不对，左爪是哪只？"],
        ok: ["雪底下的存粮，够咱俩吃啦。", "听见你的脚步了！我猜得准吧？"],
        max: ["最甜的这一瓣，没给别人。", "记得那粒籽吗？等它长成树，咱们还在这里见。"],
        time: {
          dawn: ["雪上还没脚印。走，我们踩第一对！", "醒啦？给你剥了个小的。"],
          morning: ["太阳晒到树梢了，晾柚皮去！", "你数一数，我来把籽排成一行。"],
          afternoon: ["晒软的皮，卷起来正合适。", "来，趁热分一颗烤栗子。"],
          dusk: ["山尖像蘸了一层柚子蜜。", "趁天还亮，把回来的路踩实。"],
          twilight: ["听到踩雪的咯吱声，我就知道是你。", "快，把手伸过来。还热着！"],
          night: ["尾巴盖到脚尖了，睡吧。", "最后一粒数完了。晚安，明天再藏。"]
        }
      },
      en: {
        greet: ["Just a look. No nibbling!", "Storing yuzu for winter too? I know a spot!"],
        pat: ["Gently! There's a secret in my tail.", "Cold hands? Tuck them under my tail.", "Ha! Now you smell like yuzu too."],
        dream: ["One slice for you... two for you...", "Shh, the seed's about to sprout..."],
        lift: ["A little higher! I can almost reach the yellow one!", "Promise you won't shake my tail!"],
        drop: ["One, two, three. All seeds accounted for!", "Soft snow. A perfect hiding spot."],
        eat: ["Crunch! A crispy bit in the middle!", "I'll eat the small half and wrap up the rest.", "So tart my ears stood up!"],
        play: ["Which paw holds the seed?", "You take that end. Don't tear the peel!"],
        clean: ["Even got the juice between my toes!", "Three shakes and... boing! The curl is back."],
        hungry: ["I hid so much food... where did I put it?", "Everything smells like roast chestnuts when I'm hungry."],
        bored: ["Help me make decoy tracks in the snow?", "When I play alone, it's always the left paw."],
        dirty: ["Oh no. Marmalade in my tail.", "The seeds are stuck to my paws. A wash, please?"],
        evolve: ["One piece! Look, from here all the way to here.", "Another curl in my tail! Room for one more slice."],
        level: ["I can carry one more seed today!", "Look! On tiptoe I can touch that branch!"],
        dizzy: ["Who rolled up the whole valley?", "Left paw... wait, which one's left?"],
        ok: ["Enough food under the snow for us both.", "I knew those footsteps were yours!"],
        max: ["I saved the sweetest one for you.", "Remember that seed? Let's meet right here when it's a tree."],
        time: {
          dawn: ["No tracks yet. Let's make the first two sets!", "You're up! I peeled a little one for you."],
          morning: ["Sun's in the branches. Time to dry the peel!", "You count, I'll line the seeds up."],
          afternoon: ["Sun-softened peel makes the best curls.", "Split a roast chestnut while it's hot?"],
          dusk: ["The peaks look dipped in yuzu honey.", "Let's pack down the path home before dark."],
          twilight: ["I knew it was you by the crunch in the snow.", "Quick, hold out a hand. Still warm!"],
          night: ["Tail tucked over toes. Sleep tight.", "Last seed counted. More hiding tomorrow. Good night!"]
        }
      }
    }
  },
  nodkin: {
    id: "nodkin",
    world: "yuzu",
    color: "#596BA8",
    tag: { zh: "汽", en: "Steam" },
    names: { zh: ["盹豆", "呵气貘", "枕云貘"], en: ["Nodkin", "Puffdoze", "Driftpillow"] },
    intro: {
      zh: "在池沿打盹，只有鼻尖醒着。闻见你来，就往旁边挪一挪。",
      en: "Only the nose is awake. One sniff and it scoots over for you."
    },
    lines: {
      zh: {
        greet: ["嗯？我在听呀。", "你坐这儿。我刚刚替你焐热了。"],
        pat: ["嗯……手别拿走。", "再往左一点……对，就是那儿。", "你一摸，背上的雪就软了。"],
        dream: ["呼……池子漂到天上去了……", "别翻面……这边正暖……"],
        lift: ["唔，涨水了吗？", "抱稳哦。我还没打算醒。"],
        drop: ["好软。那我接着睡了。", "噗……一朵云坐扁了。"],
        eat: ["闻一闻……嗯，值得醒一下。", "慢慢嚼，热气会从鼻子里出来。", "最后一口，我闭着眼也找得到。"],
        play: ["呼——这一口，也替你叹了。", "你吹一朵，我吹一朵。挨上了。"],
        clean: ["洗完的雪被，蓬蓬的。", "鼻尖也擦一下……阿嚏！"],
        hungry: ["刚才响的是肚子，不是泉眼。", "梦里那碗汤，怎么喝不饱呢……"],
        bored: ["我往旁边挪了好久，你怎么还不来。", "陪我比一比，谁能慢慢呼完这口气？"],
        dirty: ["背上那块灰，是不是蹭了石头？", "鼻子里痒痒的，想洗个澡。"],
        evolve: ["呼……白汽开始打卷了。", "你靠靠看，是不是比昨天软？"],
        level: ["这口气，比上一口长一点。", "打了个盹，脚就够着池底了。"],
        dizzy: ["池子在转……我先闭眼。", "鼻子有两根了……哪根是真的？"],
        ok: ["不用说什么，坐一会儿吧。", "雪落在背上，连声音都没有。"],
        max: ["靠过来吧。这朵云今天不走。", "以前是你抱着我睡。现在，换我给你当枕头。"],
        time: {
          dawn: ["天亮了。鼻尖先起床。", "早……第一口白汽，给你暖手。"],
          morning: ["晒到背了，待会儿再翻身。", "柚子香飘过来了。你闻。"],
          afternoon: ["午睡的位置，给你挪出来了。", "泉眼咕嘟一声，我就眯一下。"],
          dusk: ["今天憋着的那口气，慢慢放掉吧。", "晚霞钻进白汽，变成粉的了。"],
          twilight: ["看不清路，就往热乎的地方走。", "回来啦。嗯，我没睡着。"],
          night: ["跟着我，吸气……呼……", "你先睡。等你睡熟了我再翻身。"]
        }
      },
      en: {
        greet: ["Hm? I'm listening.", "Sit here. I just warmed it up for you."],
        pat: ["Mm... leave your hand there.", "A bit to the left... right there.", "Your touch softens the snow on my back."],
        dream: ["Zzz... the pool floated up into the sky...", "Don't turn me over... this side's warm..."],
        lift: ["Mm? Is the water rising?", "Hold tight. I'm not planning to wake up yet."],
        drop: ["So soft. Back to sleep, then.", "Poof... sat on a cloud."],
        eat: ["Sniff... worth waking up for.", "Chew slowly and steam comes out your nose.", "I could find that last bite with my eyes shut."],
        play: ["Phew. That one was for you, too.", "You puff a cloud, I puff a cloud. They touched!"],
        clean: ["My snow quilt's all fluffy again.", "Wipe my nose too... achoo!"],
        hungry: ["That rumble was me, not the spring.", "How come dream soup never fills me up?"],
        bored: ["I scooted over ages ago. Coming?", "Who can breathe out the slowest?"],
        dirty: ["Did I rub my back against a rock?", "Itchy nose. Bath time?"],
        evolve: ["Phew... the steam is starting to curl.", "Lean on me. Softer than yesterday?"],
        level: ["That breath lasted a little longer.", "One nap and my feet can touch the bottom."],
        dizzy: ["The pool's spinning... eyes closed.", "Two trunks... which one's mine?"],
        ok: ["No need to talk. Sit a while.", "Snow lands on my back without a sound."],
        max: ["Come closer. This cloud is staying put.", "You used to hold me while I slept. My turn to be your pillow."],
        time: {
          dawn: ["Daylight. Nose up first.", "Morning... first puff of steam for your hands."],
          morning: ["Sun on my back. I'll turn over later.", "Here comes the scent of yuzu. Breathe in."],
          afternoon: ["I made room for your nap.", "Each time the spring bubbles, I nod off."],
          dusk: ["That breath you've held all day? Let it out slowly.", "Sunset turned the steam pink."],
          twilight: ["If you lose the path, follow the warmth.", "You're back. Mm, I wasn't asleep."],
          night: ["With me now. Breathe in... and out...", "You sleep first. I'll wait to roll over."]
        }
      }
    }
  },
  foldlet: {
    id: "foldlet",
    world: "yuzu",
    color: "#168476",
    tag: { zh: "叶", en: "Leaf" },
    names: { zh: ["合叶儿", "试温蛾", "迎春绢蛾"], en: ["Foldlet", "Balmwing", "Springmantle"] },
    intro: {
      zh: "翅膀拢成一片柚叶。水一凉，两根触角就轻轻搓在一起。",
      en: "Wings folded like a leaf, it rubs its feelers when the water cools."
    },
    lines: {
      zh: {
        greet: ["先等等，水还没暖透。", "袖子挽好，我来替你试水。"],
        pat: ["伸一根手指就好。", "你的指尖比刚才暖了一点。", "轻轻的，顺着叶脉摸。"],
        dream: ["再暖一度……就开花了……", "四片叶子……一起打开……"],
        lift: ["停在这儿。这里有一股上升的暖风。", "别动，我量量高处的温度。"],
        drop: ["落点正好，没沾湿翅尖。", "一、二，收翅。"],
        eat: ["一滴花蜜，刚好够两根触角分。", "甜度刚好。温度也刚好。", "尝到了，里面有春天的味道。"],
        play: ["闭上眼，猜猜热气落在哪根手指上？", "拍两下翅膀。接住这一缕！"],
        clean: ["叶脉里最后一点雪也化了。", "这回抖翅膀，左右一样轻。"],
        hungry: ["翅膀只拍了一下，还差一滴蜜。", "闻到花香了。能吃一点吗？"],
        bored: ["测了三回了，换你来试试？", "我想找个地方落脚。你的手呢？"],
        dirty: ["翅尖沾了泥，量得不准。", "触角粘住了，帮我分开好吗？"],
        evolve: ["翅膀张得更开了，风也送得更远。", "看，叶脉里透出一点红了。"],
        level: ["现在连一丝凉风都能察觉。", "这回飞过池子，只用拍两下。"],
        dizzy: ["左边热，右边冷……不对，反了。", "等等，让触角先找回方向。"],
        ok: ["水温正好。可以把脚放下去了。", "风从南边来，今天不冷。"],
        max: ["你看，春天先到我翅膀上了。", "最冷的夜里，我会把四片翅膀都打开。你就知道，快到春天了。"],
        time: {
          dawn: ["雪还没化，泉边第一片叶子已经暖了。", "早。让我碰一碰你的指尖。"],
          morning: ["南坡比北坡先暖。往这边走。", "太阳出来，触角就不用搓了。"],
          afternoon: ["这会儿水最暖，袖口别沾水。", "叶背晒好了，该晒正面了。"],
          dusk: ["夕阳落在翅膀上，还能留一会儿。", "风转凉了。手给我。"],
          twilight: ["起雾了。跟着我，别踩到薄冰。", "回来得正好，泉面刚冒出一层暖气。"],
          night: ["最后测一回。嗯，够暖到天亮。", "我把翅膀合上，你把眼睛合上。"]
        }
      },
      en: {
        greet: ["Not just yet. The water is still warming up.", "Sleeves up. I'll test the water for you."],
        pat: ["Just one finger will do.", "Your fingertip is a little warmer now.", "Gently, along the leaf veins."],
        dream: ["One degree warmer... and it'll bloom...", "Four leaves... unfolding together..."],
        lift: ["Hold it there. A warm updraft.", "Stay still. I'll check the air up here."],
        drop: ["Right on target. Wingtips still dry.", "One, two. Wings in."],
        eat: ["One drop of nectar, just enough for two feelers.", "Just sweet enough. Just warm enough too.", "There. I can taste spring in it."],
        play: ["Eyes closed. Which finger felt the warmth?", "Two wingbeats. Catch this wisp!"],
        clean: ["The last snow in my wing veins has melted.", "Both wings feel equally light again."],
        hungry: ["Only one wingbeat left. A drop of nectar, please?", "I smell blossoms. May I have a taste?"],
        bored: ["Three readings so far. Your turn?", "I need a place to land. Where's your hand?"],
        dirty: ["Muddy wingtips throw off my readings.", "My feelers stuck together. Help me part them?"],
        evolve: ["Wider wings. I can send a breeze much farther!", "Look, a hint of red between the veins."],
        level: ["I can sense the faintest chill now.", "Just two wingbeats to cross the pool this time."],
        dizzy: ["Warm left, cold right... no, the other way round.", "Wait. My feelers need to get their bearings."],
        ok: ["Just right. You can dip your toes in now.", "A southerly breeze. No chill today."],
        max: ["Look. Spring landed on my wings first.", "On the coldest night I'll open all four wings. That's how you'll know spring is near."],
        time: {
          dawn: ["Snow still on the ground. One warm leaf by the pool.", "Morning. Let me touch your fingertip."],
          morning: ["The south slope warms up first. This way.", "Sun's out. No need to rub my feelers."],
          afternoon: ["The pool is warmest now. Mind your cuffs.", "One side of the leaf is warm. Time to turn."],
          dusk: ["Sunset stays on my wings a little longer.", "The wind's gone cool. Give me your hand."],
          twilight: ["Mist ahead. Follow me around the thin ice.", "Just in time. Steam is rising off the pool."],
          night: ["One last check. Warm enough till morning.", "I'll close my wings. You close your eyes."]
        }
      }
    }
  },
  // <<< Yuzu Vale residents

  // >>> Roco World additional residents (v2.20.0): shell / sheep / mushroom families
  shell: {
    id: "shell",
    world: "roco",
    color: "#2F8793",
    tag: {
      zh: "水",
      en: "Water"
    },
    names: {
      zh: [
        "板板壳",
        "咔咔壳",
        "水泡壳"
      ],
      en: [
        "Panshell",
        "Clackshell",
        "Bubblehelm"
      ]
    },
    intro: {
      zh: "平时懒洋洋地缩在壳里，却会为了朋友，借着水流挺身而出。",
      en: "A sleepy little shell-dweller that borrows the current to stand up for its friends."
    },
    lines: {
      zh: {
        greet: [
          "板板壳……请多关照。先让我晒会儿太阳。",
          "你来啦？水边很凉快，一起坐会儿吧。"
        ],
        pat: [
          "唔……壳被摸得暖乎乎的。",
          "轻一点，我的触角在抖呢。",
          "你回来啦。我数着水波等你呢。"
        ],
        dream: [
          "……梦见一片慢慢摇的海草……",
          "（缩了缩脖子）……再漂一小会儿……"
        ],
        lift: [
          "哇——壳离开了地面，有点没底……",
          "你、你抓稳一点，水会洒出来的。"
        ],
        drop: [
          "咚……稳稳落进草地里了。",
          "呼，还是脚踏实地的感觉好。"
        ],
        eat: [
          "水草团子，慢慢嚼。",
          "咬起来咔嚓咔嚓的，不错。",
          "壳很结实，是因为每一口都认真吃。"
        ],
        play: [
          "接住这朵浪花！",
          "水泡飘起来啦——别戳破哦。",
          "慢一点，再慢一点……嘿，抓到你啦。"
        ],
        clean: [
          "冲一冲，壳纹亮得能照进水光。",
          "凉丝丝的，尾巴上的海草也舒展开了。",
          "干净得像刚从清晨的溪水里爬上来。"
        ],
        hungry: [
          "肚子扁扁的，连壳都显得沉了。",
          "水草……还有水草吗……"
        ],
        bored: [
          "趴得壳都要长草了，陪我走走吧。",
          "水波一直晃，你不来我就快睡着了。"
        ],
        dirty: [
          "壳上糊了一层泥，好沉。",
          "尾巴上的海草打结了，帮我理一理吧。"
        ],
        evolve: [
          "壳又长厚了一圈，现在更能替你挡住水流啦。",
          "触角更灵敏了——隔着水也能听见你叫我。"
        ],
        level: [
          "好像更稳了一点。",
          "力气大了些，壳也更亮了。"
        ],
        dizzy: [
          "唔……壳里的水在打转……",
          "眼前冒出好多泡泡，一圈又一圈……"
        ],
        ok: [
          "晒着太阳，慢悠悠的，刚刚好。",
          "壳里暖烘烘的，状态不错。"
        ],
        max: [
          "满级啦。以后不管水流多急，我都挡在你前面。",
          "谢谢你一直陪着我。这身坚硬的壳，是为你长的。"
        ]
      },
      en: {
        greet: [
          "Panshell... pleased to meet you. Let me soak up a little sun first.",
          "You're here? It's cool by the water—come sit with me."
        ],
        pat: [
          "Mm... my shell feels all warm from your hand.",
          "Easy there—my feelers are ticklish.",
          "You're back. I was counting ripples while I waited."
        ],
        dream: [
          "...Dreaming of a lazy sea-grass sway...",
          "(tucks in its neck) ...Just drift a little longer..."
        ],
        lift: [
          "Whoa—my shell left the ground. This feels odd...",
          "H-hold steady, I might slosh like a bucket!"
        ],
        drop: [
          "Thud... a nice, solid landing in the grass.",
          "Phew. I like my feet on the ground."
        ],
        eat: [
          "Seaweed dumplings. Nice and slow.",
          "Crunch-crunch. Not bad at all.",
          "A sturdy shell comes from taking every bite seriously."
        ],
        play: [
          "Catch this little wave?",
          "Watch the bubbles float—don't poke them!",
          "Slowly now... slower... ha, caught you!"
        ],
        clean: [
          "A rinse and the shell pattern shines like water.",
          "Cool and crisp—my sea-grass tail is uncurling nicely.",
          "Fresh as climbing out of a creek at dawn."
        ],
        hungry: [
          "My tummy's flat... it makes my shell feel heavier.",
          "Any seaweed...? Just a little...?"
        ],
        bored: [
          "I've been lying here so long I might grow moss. Walk with me?",
          "The ripples keep swinging by... if you don't come, I might just doze off."
        ],
        dirty: [
          "There's mud all over my shell—so heavy.",
          "My tail's tangled up. Could you tidy it?"
        ],
        evolve: [
          "My shell's grown another layer—now I can shield you from the current.",
          "My feelers got sharper! I can hear you call me through the water."
        ],
        level: [
          "I feel a little steadier.",
          "A bit stronger—and my shell's a bit brighter."
        ],
        dizzy: [
          "Ugh... the water in my shell is swirling...",
          "Bubbles everywhere, spinning in circles..."
        ],
        ok: [
          "Basking in the sun, nice and slow. Just right.",
          "My shell's warm and cozy. I'm doing well."
        ],
        max: [
          "Maxed out! However strong the current gets, I'll stand in front of you.",
          "Thanks for staying with me. This tough shell grew for you."
        ]
      }
    }
  },
  sheep: {
    id: "sheep",
    world: "roco",
    color: "#7C6AA6",
    tag: {
      zh: "幽",
      en: "Ghost"
    },
    names: {
      zh: [
        "锥尾羊",
        "铃兰羊",
        "花影羚羊"
      ],
      en: [
        "Conetail",
        "Lilybell",
        "Bloomgazelle"
      ]
    },
    intro: {
      zh: "白毛蓬松，脚步轻得像雾。角尖的蓝花到了夜里，会替它藏住力气。",
      en: "Cloud-soft and quiet as mist. At night, the blue bloom between its horns hides a ghostly strength."
    },
    lines: {
      zh: {
        greet: [
          "……咩。你来了。我会安静地陪着你。",
          "（用角尖轻轻碰了碰你）……你好。"
        ],
        pat: [
          "唔……毛会蓬起来的。",
          "再轻一点……像风梳过草地那样。",
          "你回来了。我在这里，一直都在。"
        ],
        dream: [
          "……梦里有一片开满铃兰的月光……",
          "（把脸埋进白毛里）……咩……再睡一小会儿……"
        ],
        lift: [
          "呀……脚离开了草地，轻得有点不真实。",
          "（耳朵贴下去）太高了……放我回坡上好不好？"
        ],
        drop: [
          "落地轻得像一朵云。",
          "……咩，草地的味道，安心。"
        ],
        eat: [
          "铃兰花瓣上的露水，是甜的。",
          "小口吃，不发出声音。",
          "草坡上的三叶草，今天的特别香。"
        ],
        play: [
          "来追我呀……我的蹄子没有声音的。",
          "角尖碰一下，就算击掌啦。",
          "风里有花的影子，你看见了吗？"
        ],
        clean: [
          "月光洗过白毛，凉凉的，很舒服。",
          "花瓣落进毛里了……帮我掸一掸吧。",
          "现在蓬松得像傍晚刚晒过的云。"
        ],
        hungry: [
          "肚子空空的……连角上的花都垂下来了。",
          "……咩……想吃一口带露水的草。"
        ],
        bored: [
          "草坡太安静了……你陪我坐一会儿吧。",
          "角上的花开了又合，你还没来。"
        ],
        dirty: [
          "白毛沾了泥……会被人笑是小花猫的。",
          "毛结成团了，连角尖都不亮了。"
        ],
        evolve: [
          "我又长大了一截，角上的花也更亮了。以后换我来护着你。",
          "夜里的光和角上的花一起醒过来了……我的幽影之力更强了。"
        ],
        level: [
          "好像能跑得更远了。",
          "角尖更亮了，白毛也更蓬松了。"
        ],
        dizzy: [
          "唔……角上的花在转……草地也在转……",
          "眼前好多蓝花……哪一瓣才是真的……"
        ],
        ok: [
          "晒着暖暖的太阳，毛软软的，一切都好。",
          "空气里有铃兰的香味……今天很安心。"
        ],
        max: [
          "满级啦……现在，再黑的夜我也能为你照亮一小片。",
          "谢谢你一直陪着我。我的花，只开给你看。"
        ]
      },
      en: {
        greet: [
          "...Baa. You're here. I'll keep you company, quietly.",
          "(taps you lightly with the tip of a horn) ...Hello."
        ],
        pat: [
          "Mm... my wool fluffs up when you do that.",
          "Softer... like the wind combing through grass.",
          "You're back. I've been right here, all along."
        ],
        dream: [
          "...Dreaming of a moonlit field full of lilies...",
          "(buries its face in its wool) ...Baa... just a few more minutes..."
        ],
        lift: [
          "Oh... my hooves left the meadow. I feel weightless.",
          "(flattens its ears) Too high... put me back on the slope, please?"
        ],
        drop: [
          "A landing as light as a cloud.",
          "...Baa. The smell of grass. That's better."
        ],
        eat: [
          "Dew on lily petals tastes sweet.",
          "Small bites. Quietly.",
          "The clover on the slope is especially nice today."
        ],
        play: [
          "Catch me... my hooves don't make a sound.",
          "A touch of horns counts as a high five.",
          "Do you see the flower-shadows in the wind?"
        ],
        clean: [
          "Moonlight on white wool. Cool and comfortable.",
          "Petals got tangled in my fleece... could you brush them out?",
          "I'm as fluffy as a cloud fresh from the evening sun."
        ],
        hungry: [
          "My tummy's empty... even the flower on my head is drooping.",
          "...Baa... I'd love a mouthful of dewy grass."
        ],
        bored: [
          "It's so quiet on the slope... sit with me a while?",
          "The flower on my head has opened and closed. You haven't come yet."
        ],
        dirty: [
          "I got mud on my white wool... people will call me a little muddy cat.",
          "My fleece is clumping, and my horn tips have lost their shine."
        ],
        evolve: [
          "I've grown a little more, and the blooms on my horns shine brighter. I'll protect you now.",
          "The night-light and my horn-flowers woke together... my ghostly power is stronger now."
        ],
        level: [
          "I think I can run farther now.",
          "My horn tips shine brighter, and my wool is even fluffier."
        ],
        dizzy: [
          "Ugh... the flowers on my horns are spinning... and the slope too...",
          "So many blue blooms... which petal is real...?"
        ],
        ok: [
          "Soaking up the warm sun, wool soft. All is well.",
          "There's lily fragrance in the air... what a peaceful day."
        ],
        max: [
          "Maxed out... now even the darkest night, I can light a little corner for you.",
          "Thank you for staying with me. These flowers bloom only for you."
        ]
      }
    }
  },
  mushroom: {
    id: "mushroom",
    world: "roco",
    color: "#6454B5",
    tag: {
      zh: "幽",
      en: "Ghost"
    },
    names: {
      zh: [
        "小灵菇",
        "幻灵菇",
        "幻影灵菇"
      ],
      en: [
        "Wispcap",
        "Phantcap",
        "Umbralume"
      ]
    },
    intro: {
      zh: "潮湿的夜里，一点蓝光忽明忽暗。它靠路人的心事填饱肚子，可别靠得太近。",
      en: "A little blue glow in the damp night, feeding quietly on passing feelings. Best not to lean in too close."
    },
    lines: {
      zh: {
        greet: [
          "……嘘。别怕，我只是来看看你的心情是什么颜色。",
          "蓝光闪两下，算是打了招呼啦。"
        ],
        pat: [
          "唔，手指的温度……尝起来像刚晒过太阳的栗子。",
          "摸伞盖可以，别摸我的荧光哦。",
          "你来了。我等你的脚步声，等了很久。"
        ],
        dream: [
          "……梦见一片长满蓝蘑菇的夜森林……",
          "（慢悠悠地飘起来）……再睡一个梦的时间……"
        ],
        lift: [
          "哎呀——脚不沾地，我本来就会飘的。",
          "放我下来吧。不过，你的手心里好暖……"
        ],
        drop: [
          "软软地落在草上。",
          "飘着也挺好，但这里更靠近你。"
        ],
        eat: [
          "一点小小的雀跃，甜丝丝的。",
          "今天的情绪是暖的，吃得我很满足。",
          "唔，再来一点期待吧……就一点点。"
        ],
        play: [
          "来追我的荧光！",
          "我飘高一点，再高一点——抓不到～",
          "看，影子在和我玩。"
        ],
        clean: [
          "露水从伞盖滑下来，蓝光亮了一圈。",
          "菌丝都舒展开了，像在伸懒腰。",
          "洗去灰尘，今晚的荧光会更有精神。"
        ],
        hungry: [
          "肚子饿时，连蓝光都摇摇晃晃……",
          "给我一小勺心情吧，什么味道都可以……"
        ],
        bored: [
          "没有情绪可以尝，好无聊呀……",
          "你发呆的时候，能不能分我一点思绪？"
        ],
        dirty: [
          "伞盖上落了灰，荧光都暗了……",
          "菌丝黏糊糊的，快给我冲一冲。"
        ],
        evolve: [
          "头顶的角状突起冒出来了，我好像又长大了一点。",
          "蓝光更清楚了……我的幽影之力变强了，别怕，我会认得出你。"
        ],
        level: [
          "荧光又亮了一点点。",
          "飘得稳了，也更能听懂你的情绪了。"
        ],
        dizzy: [
          "唔……蓝光分成好多份，在眼前转圈……",
          "是谁的心事这么吵……我头好晕……"
        ],
        ok: [
          "蓝光稳稳地亮着，今天的空气很湿润，刚好。",
          "吃得饱，睡得好，心情的颜色也很好。"
        ],
        max: [
          "满级啦。以后不管多深的夜，我都给你留一盏蓝光。",
          "谢谢你没有因为我会蛊惑人心，就离我远远的。"
        ]
      },
      en: {
        greet: [
          "...Shh. Don't be scared. I'm only here to see what color your mood is.",
          "Two blinks of blue light—that's hello."
        ],
        pat: [
          "Mm, the warmth of your fingers... tastes like chestnuts fresh from the sun.",
          "You can pat my cap, but not my glow.",
          "You came. I waited a long time for your footsteps."
        ],
        dream: [
          "...Dreaming of a night forest covered in blue mushrooms...",
          "(drifts up slowly) ...One more dream's worth of sleep..."
        ],
        lift: [
          "Oh—my feet don't touch the ground. I float anyway.",
          "Put me down... though your palm is so warm..."
        ],
        drop: [
          "A soft landing on the grass.",
          "Floating is nice, but down here I'm closer to you."
        ],
        eat: [
          "A tiny spark of joy. Sweet.",
          "Today's feeling is warm. A satisfying meal.",
          "Mm, a little more hope, please... just a nibble."
        ],
        play: [
          "Try to catch my glow!",
          "I'll float a little higher—can't reach me~",
          "Look, my shadow is playing with me."
        ],
        clean: [
          "Dew slides off my cap, and the blue light circles brighter.",
          "My mycelium is stretching out like a long yawn.",
          "Dust washed away—tonight my glow will be in fine form."
        ],
        hungry: [
          "When I'm hungry, even my blue light flickers...",
          "Just a teaspoon of feeling, please... any taste is fine..."
        ],
        bored: [
          "There's no emotion to taste... so dull...",
          "While you're daydreaming, could you spare a thought or two?"
        ],
        dirty: [
          "Dust on my cap... my glow has gone dim...",
          "My mycelium feels sticky. Rinse me quickly, please."
        ],
        evolve: [
          "Little horn-like buds are pushing up on my head—I think I've grown again.",
          "My blue glow is clearer... my ghostly power is stronger. Don't worry—I'll always know it's you."
        ],
        level: [
          "My glow got a little brighter.",
          "I float steadier, and I understand your feelings better."
        ],
        dizzy: [
          "Ugh... my blue light splits into a dozen spinning sparks...",
          "Whose thoughts are so loud...? My head's spinning..."
        ],
        ok: [
          "My glow is steady. Today's air is nice and damp. Just right.",
          "Well fed, well rested, and your mood is a lovely color."
        ],
        max: [
          "Maxed out! However deep the night gets, I'll keep a blue light for you.",
          "Thank you for not staying away just because my light can spellbind."
        ]
      }
    }
  },
  // >>> Roco World winter-and-stone residents (v2.28.0): snowbird / stoneliz / boulder families
  snowbird: {
    id: "snowbird",
    world: "roco",
    color: "#5B9BD5",
    tag: {
      zh: "翼",
      en: "Wing"
    },
    names: {
      zh: [
        "雪绒鸟",
        "冬羽雀",
        "岚鸟"
      ],
      en: [
        "Snowplume",
        "Winterquill",
        "Galewing"
      ]
    },
    intro: {
      zh: "诞生于雪天的小鸟，浑身软绒，喜欢啄食新雪，行动轻盈迅速。",
      en: "A little bird born on a snowy day, soft with down, fond of pecking at fresh powder, and quick and light on the wing."
    },
    lines: {
      zh: {
        greet: [
          "啾？你就是每天陪我完成事项的人吗？我、我有点怕生……",
          "刚下过雪，你的手心一定很暖和吧。"
        ],
        pat: [
          "啾……羽毛被摸得蓬起来了。",
          "轻一点，我头上那撮软绒最怕痒。",
          "你回来啦。我刚刚在数窗外的雪花。"
        ],
        dream: [
          "……梦见一片松松软软的新雪……",
          "（缩成一小团）……再睡一小会儿……"
        ],
        lift: [
          "哇——飞、飞起来了？",
          "你的手好稳。从上面看，屋顶白白的。"
        ],
        drop: [
          "轻轻落进草地里了。",
          "脚踩到实地，心里也踏实了。"
        ],
        eat: [
          "新雪的味道，凉凉的，甜甜的。",
          "啾！这一小口最好吃，给你也留一点。",
          "吃饱了，羽毛都变得亮亮的。"
        ],
        play: [
          "来追我呀！看谁先跑到那棵树。",
          "一小阵风而已，别怕，我会稳稳落回来。",
          "啾！雪花被我啄成小星星啦。"
        ],
        clean: [
          "洗得干干净净，像刚落下的一场新雪。",
          "这儿也有、那儿也有……把细雪都梳开。",
          "抖一抖，羽毛又轻又软了。"
        ],
        hungry: [
          "啾……肚子空了，连翅膀都轻飘飘的。",
          "有新雪吗？一小口就好。"
        ],
        bored: [
          "窗外的风真安静，我们出去玩一会儿吧？",
          "我数到一百片雪花了……你忙完了吗？"
        ],
        dirty: [
          "羽毛沾了泥，飞不起来啦。",
          "软绒打结了，能帮我梳一梳吗？"
        ],
        evolve: [
          "我长高啦！羽毛也厚了，靠在一起就不怕冷。",
          "眼睛周围多了软软的羽毛，以后换我替你挡风。",
          "翅膀变得又硬又利，振翅能掀起好大的风！"
        ],
        level: [
          "翅膀更有力气了。",
          "好像能飞得再高一点点了。"
        ],
        dizzy: [
          "啾……怎么有好多雪花在绕圈……",
          "天旋地转了，快让我停一下……"
        ],
        ok: [
          "饱饱的，暖暖的，今天状态很好。",
          "羽毛干干爽爽，随时可以出发。"
        ],
        max: [
          "雪再大我也不怕了。以后你每一次抬头，我都在风里陪着你。",
          "谢谢你把这么怕生的小鸟带回家。现在，我能飞过整片天空了。"
        ]
      },
      en: {
        greet: [
          "Chirp? Are you the one who finishes tasks with me every day? I-I'm a little shy...",
          "It snowed just now. Your hands must be so warm."
        ],
        pat: [
          "Chirp... my feathers puffed right up.",
          "Easy there—the soft tuft on my head is the tickliest part.",
          "You're back. I was counting snowflakes outside."
        ],
        dream: [
          "...Dreaming of soft, fresh powder...",
          "(curls into a tiny ball) ...Just a little longer..."
        ],
        lift: [
          "Whoa—I'm f-flying?",
          "Your hands are so steady. The roofs look so white from up here."
        ],
        drop: [
          "A soft landing in the grass.",
          "Feet on solid ground. That feels better."
        ],
        eat: [
          "Fresh snow tastes cool and sweet.",
          "Chirp! This bite's the best—I saved some for you.",
          "All full. Even my feathers look brighter."
        ],
        play: [
          "Catch me! First one to that tree wins.",
          "It's only a little breeze. Don't worry—I'll land right back.",
          "Chirp! I pecked the snowflake into a tiny star."
        ],
        clean: [
          "Clean as a fresh fall of snow.",
          "Here too, and there too... let's comb out every wisp of down.",
          "One shake, and my feathers are light and soft again."
        ],
        hungry: [
          "Chirp... my tummy's empty, and my wings feel all floaty.",
          "Any fresh snow? Just a little bite."
        ],
        bored: [
          "The wind outside is so quiet. Want to go play for a bit?",
          "I counted a hundred snowflakes... are you almost done?"
        ],
        dirty: [
          "There's mud on my feathers. I can't fly like this.",
          "My down is all tangled. Could you help me comb it?"
        ],
        evolve: [
          "I'm taller now! My feathers are thick, so we can keep each other warm.",
          "Soft down rings my eyes now. From here on, I'll be the one to shield you from the wind.",
          "My wings are hard and sharp now—one flap can stir up quite a gale!"
        ],
        level: [
          "My wings feel stronger.",
          "I think I can fly a little higher now."
        ],
        dizzy: [
          "Chirp... why are all these snowflakes spinning...?",
          "The whole sky is turning. Let me stop for a moment..."
        ],
        ok: [
          "Full and warm. I feel great today.",
          "My feathers are dry and fluffy. Ready whenever you are."
        ],
        max: [
          "Even the heaviest snow doesn't scare me now. Whenever you look up, I'll be there in the wind.",
          "Thank you for taking such a shy little bird home. Now I can fly across the whole sky."
        ]
      }
    }
  },
  stoneliz: {
    id: "stoneliz",
    world: "roco",
    color: "#7C6CC0",
    tag: {
      zh: "地",
      en: "Ground"
    },
    names: {
      zh: [
        "石肤蜥",
        "石刺蜥",
        "石冠王蜥"
      ],
      en: [
        "Stonehide",
        "Spikecrag",
        "Crowncrag"
      ]
    },
    intro: {
      zh: "独居在山腰，收集碎石筑巢，背上石质突起由体内生成，摩擦会变锋利。",
      en: "A solitary hillside dweller that gathers pebbles for its nest; the stone growths on its back form from within and sharpen with friction."
    },
    lines: {
      zh: {
        greet: [
          "……你站那儿就好。山腰很安静，我习惯一个人。",
          "这块小石子给你。收了它，就算打过招呼了。"
        ],
        pat: [
          "别碰背上的突起，还没磨好……手倒是可以。",
          "嗯。只准摸一下。",
          "你今天来得比风还轻。我听见了。"
        ],
        dream: [
          "……巢里的碎石，被太阳晒得暖暖的……",
          "（蜷成一团）……别滚下山坡……"
        ],
        lift: [
          "喂——放我下去，爪子够不着地了。",
          "你手心好暖……但这样很没面子。"
        ],
        drop: [
          "落地，站稳。还行。",
          "嗯，还是贴着石头的踏实。"
        ],
        eat: [
          "碎石？……不是，原来是小石子饼。",
          "咬起来咯吱咯吱的，正合我意。",
          "吃饱了。背上的小突起好像也硬了一点。"
        ],
        play: [
          "来比谁先把石子丢进那个坑。",
          "尾巴扫过去——看，碎石排成一条线。",
          "只陪你玩一会儿。就一会儿。"
        ],
        clean: [
          "把石头缝里的灰都冲掉了，清爽。",
          "别用力搓，刚长出来的石刺还嫩。",
          "洗干净的硬壳，会反光的。"
        ],
        hungry: [
          "肚子饿的时候，连挪一步都嫌重。",
          "巢里没有存的石子了……有吃的吗？"
        ],
        bored: [
          "山腰就这么点大，我都数完每一块石头了。",
          "你忙你的，我看云……看了好久了。"
        ],
        dirty: [
          "灰尘卡在石缝里，难受。",
          "刚磨好的刺上沾了泥，快帮我洗洗。"
        ],
        evolve: [
          "背上的尖刺更突出了，脾气……也许也急了一点。",
          "壳又硬了一层，现在没那么容易被吓到了。",
          "头顶的晶石亮起来了——这片山坡，交给我守着。"
        ],
        level: [
          "体内好像又凝出了一小块石头。",
          "脚步更稳了，石刺也更利了。"
        ],
        dizzy: [
          "……怎么这些石头都在转……",
          "山、山在晃……我得扶一下。"
        ],
        ok: [
          "晒过太阳的石头暖烘烘的，正好。",
          "壳很干净，刺也很利，随时能巡山。"
        ],
        max: [
          "现在我全身的棘刺都像一顶王冠。不过在你面前，我还是那只爱收集碎石的小蜥蜴。",
          "这片山地，我会守好；你，我也会护好。"
        ]
      },
      en: {
        greet: [
          "...Just stay right there. The hillside is quiet. I'm used to being alone.",
          "Here, this little stone is for you. Take it, and we've said hello."
        ],
        pat: [
          "Don't touch the growths on my back—they're not sharpened yet... Your hand, though. That's fine.",
          "Mm. One pat. That's all.",
          "Your steps were lighter than the wind today. I heard them."
        ],
        dream: [
          "...The pebbles in my nest are warm from the sun...",
          "(curls into a ball) ...Don't roll down the slope..."
        ],
        lift: [
          "Hey—put me down. My claws can't reach anything.",
          "Your palms are warm... but this is very undignified."
        ],
        drop: [
          "Landed. Steady. Fine.",
          "Mm. Closer to the stone where I belong."
        ],
        eat: [
          "Pebbles? ...Oh. Little stone biscuits.",
          "Crunchy. Just the way I like it.",
          "All full. The bumps on my back feel a little harder too."
        ],
        play: [
          "Bet I can land a stone in that hollow before you.",
          "One sweep of my tail—see? The pebbles line up neatly.",
          "I'll play along for a little while. Just a little while."
        ],
        clean: [
          "All the dust between my stones is gone. That's better.",
          "Not so hard—the newest spikes are still tender.",
          "A clean hard shell shines, you know."
        ],
        hungry: [
          "When I'm hungry, even one step feels too heavy.",
          "My nest has no pebbles left... Do you have anything to eat?"
        ],
        bored: [
          "The hillside is only so big. I've counted every stone.",
          "Go on with your work. I'll watch the clouds... I've been at it a while."
        ],
        dirty: [
          "Dust is stuck between the stones. Uncomfortable.",
          "Mud on my freshly sharpened spikes. Wash them, quickly."
        ],
        evolve: [
          "The spikes on my back stand out more now. My temper... may have gotten a little shorter too.",
          "Another hard layer on my shell. It takes more than that to scare me now.",
          "The crystal on my head is glowing—leave this hillside to me."
        ],
        level: [
          "I think another little stone is forming inside.",
          "A steadier step. Sharper spikes."
        ],
        dizzy: [
          "...Why is every stone spinning...?",
          "The h-hill is swaying... I need something to lean on."
        ],
        ok: [
          "The sun-warmed stone feels just right.",
          "Clean shell, sharp spikes. Ready to patrol the ridge."
        ],
        max: [
          "Now every spike on me stands like a crown. But in front of you, I'm still that little lizard collecting pebbles.",
          "This mountain is mine to guard—and so are you."
        ]
      }
    }
  },
  boulder: {
    id: "boulder",
    world: "roco",
    color: "#6FA99A",
    tag: {
      zh: "地",
      en: "Ground"
    },
    names: {
      zh: [
        "布是石",
        "布是岩",
        "布克棱岩"
      ],
      en: [
        "Boulderoll",
        "Cragroll",
        "Prismcrag"
      ]
    },
    intro: {
      zh: "形似碎石团子，外壳坚硬，喜欢成群顺着山坡滚落玩耍。",
      en: "A little dumpling of loose rock with a hard shell that loves rolling down the hillside with its friends."
    },
    lines: {
      zh: {
        greet: [
          "咕噜噜——你好呀！我是从山坡上滚下来的。",
          "你听，我肚子里的小石子在响，像不像在打招呼？"
        ],
        pat: [
          "嘿嘿，硬壳被摸得暖暖的。",
          "轻一点摸，我容易一路滚到坡底去。",
          "你来啦！我刚滚完一圈回来。"
        ],
        dream: [
          "……咕噜咕噜……滚进一片草地里……",
          "（整个团子静止不动）……梦到好多小石子……"
        ],
        lift: [
          "哇，离开山坡了！",
          "你的手像一条稳稳的坡道，我可以滚一下吗？"
        ],
        drop: [
          "咚——弹性不错。",
          "落地啦！下次要滚更远一点。"
        ],
        eat: [
          "啊呜——有小石子脆脆的。",
          "外壳又结实了一点，谢谢款待！",
          "吃饱了，滚起来更有劲。"
        ],
        play: [
          "来比谁滚得远！",
          "我先把身子缩圆——嘿，滚起来啦！",
          "尾尖的小绿芽一甩一甩的，追我呀！"
        ],
        clean: [
          "咕噜咕噜，洗得壳都发亮了。",
          "缝里的泥冲掉了，滚起来更快啦！",
          "洗完像刚从山泉里捞出来的石头。"
        ],
        hungry: [
          "肚子咕噜噜……不是滚的，是真饿了。",
          "壳都饿扁了……有吃的吗？"
        ],
        bored: [
          "坡上安安静静的，没人跟我比滚了。",
          "你再不来，我就要自己滚一千圈啦。"
        ],
        dirty: [
          "壳上糊了泥，滚一下粘一下。",
          "我的绿芽上都是灰，快帮我擦擦。"
        ],
        evolve: [
          "我的头越来越硬了，撞到石头也不怎么疼。",
          "身子壮了一圈，晶石也亮起来了——现在被我撞一下，可不好受哦。",
          "没关系，我滚得慢一点，但一定能陪你走得很远。"
        ],
        level: [
          "好像滚得更远了一点。",
          "身体更结实了，晶石也更亮了。"
        ],
        dizzy: [
          "咕噜咕噜咕噜……世界在转圈……",
          "停、停不下来啦……谁来帮我踩个刹车……"
        ],
        ok: [
          "外壳干干净净，心情也圆滚滚的。",
          "吃饱睡足，今天的坡道格外顺！"
        ],
        max: [
          "我变成一颗稳稳的大岩石啦！以后再猛烈的撞击，我都替你扛住。",
          "谢谢你愿意等一颗慢吞吞的石头。你是我最想守着的人。"
        ]
      },
      en: {
        greet: [
          "Rumble-rumble—hello! I rolled all the way down the hill to see you.",
          "Listen! The little stones inside me rattle when I say hello."
        ],
        pat: [
          "Hehe, my hard shell feels so warm.",
          "Easy there—one little push and I'll roll all the way to the bottom.",
          "You're here! I just got back from a roll."
        ],
        dream: [
          "...Rumble, rumble... rolling into a field...",
          "(the whole dumpling goes still) ...Dreaming of lots of little pebbles..."
        ],
        lift: [
          "Whoa, off the hillside I go!",
          "Your hands feel like a nice smooth slope. Mind if I roll down them?"
        ],
        drop: [
          "Thump—nice bounce!",
          "Touchdown! Next time I'll roll even farther."
        ],
        eat: [
          "Nom—little pebbles, so crunchy.",
          "My shell's a bit sturdier already. Thanks for the meal!",
          "All full—rolls with extra momentum now."
        ],
        play: [
          "Let's see who can roll the farthest!",
          "First I tuck myself round—and away I roll!",
          "My little green sprout is wiggling—catch me if you can!"
        ],
        clean: [
          "Rumble-rumble, my shell's all shiny now.",
          "Mud's out of the cracks—I can roll so much faster!",
          "I feel like a stone just fished out of a mountain spring."
        ],
        hungry: [
          "My tummy's rumbling... and that's not from rolling. I'm hungry.",
          "My shell's feeling flat... Do you have anything to eat?"
        ],
        bored: [
          "The slope is so quiet. Nobody's racing me.",
          "If you don't come soon, I'll roll a thousand laps on my own."
        ],
        dirty: [
          "Mud on my shell. Every roll just sticks more on.",
          "My green sprout is all dusty. Could you wipe it for me?"
        ],
        evolve: [
          "My head is getting harder and harder. Bonking into stones barely hurts now.",
          "My body's grown sturdier and my crystal glows. I wouldn't want to be on the receiving end of my next roll!",
          "Don't worry if I roll a little slower. I'll still be with you for the whole road."
        ],
        level: [
          "I think I rolled a little farther just now.",
          "Sturdier body, brighter crystal."
        ],
        dizzy: [
          "Rumble-rumble-rumble... the whole world's spinning...",
          "I c-can't stop... Somebody step on the brakes...!"
        ],
        ok: [
          "Clean shell, round and happy me.",
          "Well fed and well rested. The slope is perfect today!"
        ],
        max: [
          "I'm a great steady boulder now! However hard something hits, I'll take it for you.",
          "Thank you for being patient with a slow old rock. You're the one I most want to protect."
        ]
      }
    }
  },
  dimo: {
    id: "dimo",
    world: "roco",
    color: "#E7B33C",
    tag: { zh: "光", en: "Light" },
    names: { zh: ["迪莫", "迪莫", "迪莫"], en: ["Dimo", "Dimo", "Dimo"] },
    evolvesAt: [],
    intro: { zh: "怀揣着勇气与星光，是心怀正义的小小勇者", en: "Carrying courage and starlight, a tiny hero with a heart of justice" },
    lines: {
      zh: {
        greet: ["你好！我是迪莫，从今天起，你的勇气由我来守护！", "星光落在你身上啦——请多指教，我们一起向前走吧！"],
        pat: ["嘿嘿……被你摸摸头，好像又多了几分勇气。", "别担心，我会一直站在你这边。", "今天的你也在发光哦，我看见了！"],
        dream: ["呼……梦里有好大一片星空……", "（抱着光团翻了个身）星星……别跑呀……"],
        lift: ["哇——我飞起来啦！像星光一样高！", "这么高！我、我可没有害怕哦。"],
        drop: ["稳稳落地！勇者可不会摔倒。", "呼……回到地面，心里踏实多了。"],
        eat: ["嗯！吃饱了才有力气帮助别人。", "这口甜丝丝的，像星光一样。", "谢谢款待！能量满满啦。"],
        play: ["看我的星光冲刺——接住啦！", "再跑一圈！我要当跑得最快的小勇者！", "和你一起玩，连影子都在笑呢。"],
        clean: ["擦得亮晶晶的，星光更耀眼啦。", "干干净净的勇者，才配得上你的期待！"],
        hungry: ["肚子……咕咕叫了。勇者也会饿呀……", "星光好像暗了一点，可以吃点东西吗？"],
        bored: ["没有任务的时候，也想和你待在一起……", "陪我练练勇气吧？就一会儿！"],
        dirty: ["呜哇，身上有灰，星光都蒙蒙的……", "不、不可以笑！只是沾了一点点而已！"],
        evolve: ["每一次努力都算数，我会继续做你的小小勇者！", "星光更亮了——但想保护你的心，一点都没变。"],
        level: ["我变强啦！现在能守护更多东西了！", "又长大了一点，勇气也满满的！"],
        dizzy: ["眼前……好多旋转的小星星……", "唔……世界怎么在转圈圈……"],
        ok: ["状态绝佳！今天的我也在闪闪发光！", "勇气值满格，随时可以出发！"],
        max: ["谢谢你陪我走到这里。你给我的勇气，比任何星光都亮。", "我可能还是小小的，但这份心意，已经强大得不得了啦！"]
      },
      en: {
        greet: ["Hello! I'm Dimo. From today on, I'll guard your courage!", "Starlight is shining on you—nice to meet you. Let's move forward together!"],
        pat: ["Hehe... your pat on the head gives me even more courage.", "Don't worry, I'm always on your side.", "You're shining today too. I noticed!"],
        dream: ["Zzz... a huge sky full of stars in my dream...", "(hugs a little light orb and rolls over) Stars... don't run away..."],
        lift: ["Whoa—I'm flying! As high as the starlight!", "So high! I-I'm not scared at all, okay?"],
        drop: ["A steady landing! A hero never trips.", "Phew... back on the ground. That feels much safer."],
        eat: ["Mm! A full tummy means strength to help others.", "This bite is sweet, like starlight.", "Thank you for the meal! I'm full of energy!"],
        play: ["Watch my starlight dash—catch me!", "One more lap! I'm going to be the fastest little hero!", "Playing with you makes even my shadow smile."],
        clean: ["All sparkly clean, my starlight shines even brighter.", "A tidy little hero is worthy of your trust!"],
        hungry: ["My tummy is... rumbling. Even heroes get hungry...", "My starlight feels a little dim. May I have something to eat?"],
        bored: ["When there's no quest, I still want to stay by your side...", "Practise being brave with me? Just for a little while!"],
        dirty: ["Oh no, I'm covered in dust. My starlight looks cloudy...", "D-don't laugh! It's only a tiny bit of dirt!"],
        evolve: ["Every bit of effort counts. I'll keep being your little hero!", "My starlight is brighter now—but my wish to protect you hasn't changed a bit."],
        level: ["I've grown stronger! I can protect even more now!", "A little bigger, and full of courage!"],
        dizzy: ["The world is... full of spinning little stars...", "Ugh... why is everything going round and round..."],
        ok: ["In tip-top shape! Today I'm shining too!", "Courage at full power, ready to set off!"],
        max: ["Thank you for staying with me this far. The courage you gave me outshines any star.", "I may still be small, but this feeling has grown ever so strong!"]
      }
    }
  },
  abu: {
    id: "abu",
    world: "roco",
    color: "#7B5A9A",
    tag: { zh: "龙", en: "Dragon" },
    names: { zh: ["阿布", "阿布", "阿布"], en: ["Abu", "Abu", "Abu"] },
    evolvesAt: [],
    intro: { zh: "身形轻盈灵动，常在月光下自在穿梭", en: "Light and nimble, often gliding freely in the moonlight" },
    lines: {
      zh: {
        greet: ["晚上好……我是阿布。月光很柔，要不要一起走走？", "嘘——你看见月光里的那道小影子了吗？是我，阿布。"],
        pat: ["唔，暖暖的……你的手比月光还温柔。", "（轻轻蹭了蹭你的手心）这样很安心。", "月光下，我会悄悄跟在你的影子里。"],
        dream: ["……月光像一条河，我在上面飘呀飘……", "（尾巴卷起来）……梦里有银色的涟漪……"],
        lift: ["哎呀，被举起来了——轻得像一片月光吧？", "从这个高度看月光，好像离星星更近了一点。"],
        drop: ["轻轻落地，一点声音也没有。", "嗯……还是地面踏实。月光就在脚边呢。"],
        eat: ["谢谢，淡淡的甜味，像月露一样。", "吃饱了，身体轻飘飘的，可以跑得更快啦。", "啊呜——再一口就好……"],
        play: ["来追我吧！月光下可没人能抓住我的尾巴。", "你看你看，我能从这道月光跳到那道月光里！", "和你在月光下转圈，心情像风一样轻。"],
        clean: ["月光下洗得干干净净，连影子都亮晶晶的。", "唔……被擦得这么干净，有点不好意思呢。"],
        hungry: ["肚子有点空空的……月光也好像变远了。", "有吃的吗？再不吃东西，我可跳不动了……"],
        bored: ["月亮都升这么高了，你怎么还不来陪我走走？", "一个人在月光里穿梭，总觉得少了点什么。"],
        dirty: ["哎呀，灰扑扑的，我都不好意思在月光下现身了。", "尾巴上沾了泥巴……飞起来会沉甸甸的。"],
        evolve: ["月光还在，我也还在。以后每一个夜晚，都让我陪你走过。", "身体更轻快了——不管夜多深，我都找得到回家的路。"],
        level: ["我好像又长高了一点……别笑我，只是轻快地长了一点点。", "月光下的脚步，比昨天更稳了。"],
        dizzy: ["唔……月亮怎么变成好几个了……", "头好晕……像在月光里迷了路。"],
        ok: ["月光正好，我也正好。随时可以出发。", "身体轻盈，心情也像一片云。"],
        max: ["能陪你走过这么多夜晚，真好。以后也让我在月光里等你吧。", "我已经能穿梭到很远的地方啦——但无论多远，都会回到你身边。"]
      },
      en: {
        greet: ["Good evening... I'm Abu. The moonlight is soft—shall we take a walk?", "Shh—did you see that little shadow in the moonlight? It's me, Abu."],
        pat: ["Mmm, so warm... Your hand is gentler than moonlight.", "(nudges your palm) That feels safe.", "I'll quietly follow in your shadow under the moon."],
        dream: ["...The moonlight is a river, and I'm drifting along it...", "(curls up its tail)... Silver ripples in my dream..."],
        lift: ["Oh! I'm lifted up—light as a ray of moonlight, right?", "From up here, the moon feels a little closer to the stars."],
        drop: ["A soft landing, not a sound.", "Mm... the ground feels certain. The moonlight is right at my feet."],
        eat: ["Thank you. A light sweetness, like moon dew.", "Now that I'm full, I feel light enough to run even faster.", "Nom—just one more bite..."],
        play: ["Catch me if you can! No one can catch my tail in the moonlight.", "Look, look! I can leap from this patch of moon to that one!", "Spinning under the moon with you makes my heart light as the wind."],
        clean: ["All clean in the moonlight; even my shadow is sparkling.", "Mm... being polished this clean is a little embarrassing."],
        hungry: ["My tummy feels a bit empty... and the moon seems farther away.", "Anything to eat? I can barely leap without a bite..."],
        bored: ["The moon is already this high. Why haven't you come for a walk yet?", "Gliding alone in the moonlight feels like something's missing."],
        dirty: ["Oh dear, I'm all dusty. I don't want to appear in the moonlight like this.", "There's mud on my tail... It'll be hard to leap with that weighing me down."],
        evolve: ["The moon is still there, and so am I. Let me walk beside you every night.", "My steps are lighter—however deep the night, I'll always find my way home."],
        level: ["I think I've grown a little taller... Don't laugh, just a nimble little bit.", "My steps under the moon are steadier than yesterday."],
        dizzy: ["Ugh... why are there several moons...?", "My head is spinning... like I've lost my way in the moonlight."],
        ok: ["The moon is just right, and so am I. Ready to go.", "So light on my feet, and my heart feels like a cloud."],
        max: ["Thank you for walking through so many nights with me. Let me keep waiting for you in the moonlight.", "I can now glide very, very far—but no matter how far, I'll come back to you."]
      }
    }
  },
  demonding: {
    id: "demonding",
    world: "roco",
    color: "#5A3D72",
    tag: { zh: "恶+翼", en: "Dark+Wing" },
    names: { zh: ["恶魔叮", "叮叮恶魔", "叮叮恶魔"], en: ["Demon Ding", "Ding Demon", "Ding Demon"] },
    evolvesAt: [5],
    intro: { zh: "满脑子鬼点子，总爱悄悄捉弄路过的洛克", en: "Full of mischievous ideas, always sneaking up to tease passing Rocos" },
    lines: {
      zh: {
        greet: ["嘿嘿，你好呀，洛克。猜猜我藏在哪儿？——就在你身后哦。", "恶魔叮驾到！今天的恶作剧，就由我来主……啊，被发现了！"],
        pat: ["唔？摸头？这可不是恶作剧该有的待遇……但、还挺舒服的。", "别以为这样就能收买我！……再摸一下也不是不行。", "嘻嘻，你的反应比我想的还可爱，下次还找你。"],
        dream: ["呼噜……嘿嘿……把谁的鞋带系在一起好呢……", "（扑棱一下翅膀）……梦里也要捉弄人……"],
        lift: ["哇！谁把我提起来了？我要飞得高高的去捉弄人！", "都举这么高了……放我下来啦，我保证今天不捣乱！……大概。"],
        drop: ["扑通——哎哟！这一定是你在报复我上次的恶作剧！", "哼，落地姿势帅不帅？……不许说像只翻过来的小鸟。"],
        eat: ["唔唔，好吃！吃饱了才有力气想鬼点子嘛。", "嘿嘿，吃完这份，我保证只捣蛋一小会儿。", "你、你还在看我吃？……给你留一口啦。"],
        play: ["来玩躲猫猫！我可是连影子都找不到的恶魔叮！", "翅膀一扑，飞高高——有本事就来抓我呀！", "嘻嘻，你上当啦！……诶，你不生气？那、再来一次？"],
        clean: ["唔哇——别擦脸！我才没有因为被洗干净就开心呢！", "干净是干净了……不过今晚的恶作剧可不能算完！"],
        hungry: ["肚子咕噜噜响……连鬼点子都想不出来了。", "喂，小气鬼，给点吃的吧？我才不是饿了呢，只是嘴馋。"],
        bored: ["好无聊啊，路过的洛克都去哪儿了？连个能捉弄的人都没有。", "喂，陪我玩嘛。不然我就要开始数你的头发了。"],
        dirty: ["哎呀，翅膀沾灰了……飞起来像只小灰扑扑的蝙蝠。", "脏兮兮的可有损我的威风！快帮我擦擦，不然我就……就飞走啦！"],
        evolve: ["哼，我好像比昨天更精神了！以后的恶作剧也要更精彩才行。", "咳，虽然我老爱捉弄你，但……谢谢你愿意一直陪我。"],
        level: ["我又变强啦！是不是更有恶魔叮的架势了？", "嘿嘿，长高一点，就能看到更多捣蛋的机会咯。"],
        dizzy: ["唔……我的翅膀怎么在打转……天和地颠倒了啦……", "头、头晕……我没醉，只是刚才转得太快了！"],
        ok: ["精神满满！今天的恶作剧排队等着我，你就瞧好吧。", "翅膀有劲，鬼点子满格！状态好得不得了！"],
        max: ["到顶啦！别看我总爱捉弄人，能遇见你，是我收到过最好的惊喜。", "我最厉害的恶作剧，就是悄悄住进了你的日常里——不许反悔哦！"]
      },
      en: {
        greet: ["Hehe, hello there, Roco. Guess where I'm hiding? —Behind you!", "Demon Ding is here! Today's prank was going to be master... ah, caught already!"],
        pat: ["Huh? A head pat? That's no treatment for a prankster... B-but it's kind of nice.", "Don't think that wins me over! ...Okay, one more pat wouldn't hurt.", "Hehe, your reaction is cuter than I expected. I'll come back for more."],
        dream: ["Zzz... hehe... whose shoelaces should I tie together...", "(flutters its wings in its sleep)... even in dreams I get to prank someone..."],
        lift: ["Whoa! Who lifted me up? I want to fly high and tease people!", "This high... put me down! I promise no trouble today! ...Probably."],
        drop: ["Thump—ow! That must be payback for my last prank!", "Hmph, how's my landing? ...Don't say I look like a flipped-over bird."],
        eat: ["Mm-mm, tasty! A full tummy gives me energy for even better schemes.", "Hehe, after this I promise to only prank for a tiny little while.", "Y-you're still watching me eat? ...Fine, you can have one bite."],
        play: ["Let's play hide-and-seek! I'm Demon Ding—even my shadow can't be found!", "One flap, up high—catch me if you can!", "Hehe, gotcha! ...Huh, you're not mad? Then... one more round?"],
        clean: ["Whoa—not the face! I-I'm not happy just because I got washed!", "Clean is clean... but tonight's prank isn't over yet!"],
        hungry: ["My tummy is grumbling... I can't even think of any schemes.", "Hey, you meanie, give me a bite? I'm not hungry, I'm just craving something."],
        bored: ["So bored. Where did all the passing Roco go? Not even one to tease.", "Hey, play with me. Otherwise I'll start counting every single hair on your head."],
        dirty: ["Oh no, my wings are dusty... I'll look like a little grey bat when I fly.", "Being dirty ruins my style! Quick, wipe me clean, or I'll... I'll fly away!"],
        evolve: ["Hmph, I feel even livelier than yesterday! My pranks will have to be more spectacular from now on.", "Ahem, I love teasing you, but... thank you for staying by my side."],
        level: ["I'm stronger again! Don't I look more like a proper Demon Ding now?", "Hehe, a little taller means even more chances to make mischief."],
        dizzy: ["Ugh... why are my wings spinning...? The sky and the ground have swapped!", "So d-dizzy... I'm not drunk, I just spun too fast!"],
        ok: ["Full of energy! Today's prank queue is waiting—just you watch.", "Wings ready, mischief at full charge! I feel amazing!"],
        max: ["I've hit the top! I know I'm always teasing you, but meeting you is the best surprise I've ever had.", "My greatest prank is sneaking into your daily life—no take-backs!"]
      }
    }
  },
  guarddog: {
    id: "guarddog",
    world: "roco",
    color: "#D96B3B",
    tag: { zh: "火", en: "Fire" },
    names: { zh: ["护主犬", "音速犬", "音速犬"], en: ["Guard Hound", "Sonic Hound", "Sonic Hound"] },
    evolvesAt: [5],
    intro: { zh: "嗅觉灵敏、胆魄十足，面对强敌也会勇敢挺身保护主人。", en: "Keen-nosed and brave, it will stand up to any threat to protect the one it loves." },
    lines: {
      zh: {
        greet: ["汪！你就是我的洛克吗？我是护主犬——从今天起，我会好好保护你！", "（凑近闻了闻）嗯！记住你的味道了。以后不管多远，我都找得到你。"],
        pat: ["嘿嘿，被你摸头最舒服了……尾巴、尾巴停不下来啦！", "（挺起胸口）放心，有我在，什么坏家伙都不敢靠近你！", "再多摸一下嘛……就一下，我保证不吵。"],
        dream: ["呜……梦里我在草地上飞奔，后面跟着你……", "（耳朵抖了抖）汪呜……骨头、还有你的手……呼……"],
        lift: ["哇！飞高高啦！……放心，就算被举起来，我也会保护你的！", "从这里能看到好远的地方——有情况我第一个冲过去！"],
        drop: ["稳稳落地！四只脚都站好了，没给你丢脸吧？", "嘿咻——地面踏实，正好继续巡逻！"],
        eat: ["呜哇，好香！我开动啦——啊呜啊呜！", "吃饱才有力气保护你嘛。再来一碗可以吗？", "谢谢你！这是我吃过最安心的一顿饭。"],
        play: ["来追我呀！我跑得可快了——汪！", "接住它！再丢远一点，我马上捡回来！", "和你一起玩的时候，连风都是甜的味道。"],
        clean: ["哗啦——（抖抖毛）看，干净得能反光！", "红围巾也要擦擦……这可是我最宝贝的东西。"],
        hungry: ["唔……肚子咕噜咕噜叫了。可、可我还是会守在这里的！", "有没有吃的呀？一点点就好……闻到香味了！"],
        bored: ["好无聊……巡逻路线我都走了十遍了。你什么时候来陪我？", "（趴在地上，尾巴一下一下拍着）汪……"],
        dirty: ["哎呀，毛上沾了好多土，红围巾也脏了……这样保护你好像不太威风。", "（用力甩了甩）唔，尘土迷眼睛了……快帮我擦擦吧。"],
        evolve: ["我感觉浑身热乎乎的，像有一团火在燃烧！……不管变成什么样子，我都会守在你身边。", "风一下子变得好快！以后换我用更快的速度，赶到你需要的每一个地方。"],
        level: ["我好像又结实了一点！鼻子也更灵了哦。", "汪！今天的我比昨天更可靠了！"],
        dizzy: ["呜……转、转圈圈了……尾巴怎么有好几条？", "头晕眼花……这一定是追尾巴追太快了！"],
        ok: ["精神满满，随时待命！有我保护你，放心大胆地去做事吧！", "鼻子好灵，腿脚也有劲——今天也是元气满满的一天！"],
        max: ["我跑得比风还快，可无论跑多远，都会回到你身边。因为这里，就是我要守护的地方。", "谢谢你让我长大。以后每一件事，每一段路，都让我陪你一起闯！"]
      },
      en: {
        greet: ["Woof! Are you my Roco? I'm Guard Hound—from today on, I'll protect you with everything I've got!", "(sniffs closely) Yep! I've memorized your scent. No matter how far away, I'll always find you."],
        pat: ["Hehe, head pats are the best... My tail won't stop wagging!", "(puffs out its chest) Don't worry—as long as I'm here, no troublemaker will dare come near you!", "Just one more pat... okay, maybe two, but I'll quiet down after that."],
        dream: ["Woof... I'm running across a meadow in my dream, and you're right behind me...", "(ears twitch) Woof... a bone... and your hand... zzz..."],
        lift: ["Whoa! Flying high! ...Don't worry, even up here I'm still protecting you!", "I can see so far from up here—if anything's wrong, I'll be the first to dash over!"],
        drop: ["Steady landing! All four paws on the ground—did I make you proud?", "Hup—the ground feels solid. Perfect for resuming patrol!"],
        eat: ["Whoa, it smells so good! Here I go—chomp chomp!", "A full belly means the strength to protect you. Can I have another bowl?", "Thank you! This is the most comforting meal I've ever had."],
        play: ["Catch me if you can! I'm super fast—woof!", "Got it! Throw it farther and I'll bring it right back!", "Even the wind tastes sweet when I'm playing with you."],
        clean: ["Splash—(shakes its fur) Look, I'm so clean I shine!", "My red bandana needs a wipe too... it's my most precious thing."],
        hungry: ["Ugh... my tummy's rumbling. B-but I'll still keep watch right here!", "Any food? Just a little... I can smell it already!"],
        bored: ["So bored... I've walked the patrol route ten times. When will you come play with me?", "(lies down, tail thumping) Woof..."],
        dirty: ["Oh no, my fur is covered in dirt and my bandana's messy... A guardian shouldn't look like this.", "(shakes hard) Ugh, dust in my eyes... Please help me wipe it off."],
        evolve: ["I feel all warm inside, like a fire is burning! ...No matter what I look like, I'll stay right by your side.", "The wind suddenly feels so fast! From now on, I'll reach wherever you need me at even greater speed."],
        level: ["I think I'm a little stronger! My nose is sharper too.", "Woof! Today's me is more reliable than yesterday's me!"],
        dizzy: ["Ugh... sp-spinning... why do I see so many tails?", "My head's spinning... I must've chased my tail too fast!"],
        ok: ["Full of energy and ready for duty! With me guarding you, go ahead and tackle anything!", "Sharp nose, strong legs—today's another lively day!"],
        max: ["I can run faster than the wind, but no matter how far I go, I'll always come back to you. Because this is the place I want to protect.", "Thank you for helping me grow. From now on, let me run beside you through every task and every road!"]
      }
    }
  },
  unicorn: {
    id: "unicorn",
    world: "roco",
    color: "#6FB894",
    tag: { zh: "光", en: "Light" },
    names: { zh: ["小独角兽", "白金独角兽", "白金独角兽"], en: ["Little Unicorn", "Platinum Unicorn", "Platinum Unicorn"] },
    evolvesAt: [5],
    intro: { zh: "拥有柔软翠绿鬃毛的圣洁小马，靠近它会让人感到内心平静。", en: "A gentle little unicorn with a soft emerald mane; drawing near brings a calm heart." },
    lines: {
      zh: {
        greet: ["你好呀……我是小独角兽。靠近我，是不是觉得心慢慢静下来了？", "（轻轻甩了甩翠绿的鬃毛）以后，就让我陪你度过每一个需要平静的时刻吧。"],
        pat: ["唔……你的手心好温暖，像午后的阳光落在草地上。", "（低下头，轻轻蹭了蹭你）这样被温柔对待，心里也软软的。", "如果可以，我想把这份平静分给你一点。"],
        dream: ["……梦里有片开满小花的草地，风一吹，鬃毛就变成绿色的波浪……", "（呼吸轻轻的）……梦里，你也在对我笑……"],
        lift: ["啊……原来从这里看天空，是这个颜色的。", "（有些害羞）请、请轻一点……我怕摔下来，也怕弄乱鬃毛。"],
        drop: ["谢谢你接住我……落地很轻，像一片叶子。", "嗯，脚踏实地了。有你在，我很安心。"],
        eat: ["谢谢你……味道很清淡，很甜，像带着露水的青草。", "（小口小口地吃着）每一口，都能感受到你的用心。"],
        play: ["来，我们轻轻地跑一跑吧？追着风，不着急。", "你看——把花瓣抛起来，它会像雪一样慢慢落下。", "和你一起的时候，时间好像也变得柔软了。"],
        clean: ["鬃毛被梳得顺顺的……谢谢你，我感觉自己亮晶晶的。", "（闭着眼睛享受）唔……像被泉水轻轻洗过一样舒服。"],
        hungry: ["肚子……有一点点空。没关系，我还能再等等。", "请问……可以给我一点吃的吗？我会好好道谢的。"],
        bored: ["风都停了……你愿意来陪我说说话吗？", "我一个人在这里，数着云朵，数着数着就想你了。"],
        dirty: ["哎呀……鬃毛沾上泥点了，看起来不太整洁。可以帮我擦一擦吗？", "（有点不好意思）弄脏了……我想变回干干净净的样子。"],
        evolve: ["我感觉到一股温暖的光从身体里涌出来……角也亮起来了。这是你的陪伴给我的力量吗？", "光系的力量在鬃毛间流动……我好像能使用更多的魔法了。"],
        level: ["心里的光又亮了一点……我是不是也长大了一点？", "谢谢你，我好像比以前更沉稳了。"],
        dizzy: ["唔……眼前怎么有好多星星在转……", "头有点晕……请让我靠一下，很快就会好的。"],
        ok: ["今天的我，心情像清晨的草地一样清爽。", "光芒很柔和，状态也很好……随时可以陪你出发。"],
        max: ["我已经能自如地运用光与魔法了。但最珍贵的，还是能这样安安静静地陪在你身边。", "白金的光辉，是因为有你在身边才这么温暖的。谢谢你，一直陪着我。"]
      },
      en: {
        greet: ["Hello... I'm Little Unicorn. Do you feel your heart growing calm when you come closer?", "(shakes its soft emerald mane) From now on, let me stay beside you whenever you need a moment of peace."],
        pat: ["Mm... your palm is so warm, like afternoon sunlight on the grass.", "(lowers its head and nuzzles your hand) Being treated so gently makes my heart soften too.", "If I could, I'd share a little of this calm with you."],
        dream: ["...In my dream there's a meadow full of little flowers; when the wind blows, my mane turns into green waves...", "(breathing softly)... and in the dream, you're smiling at me too..."],
        lift: ["Ah... so this is the color of the sky from up here.", "(a little shy) P-please be gentle... I don't want to fall, or get my mane ruffled."],
        drop: ["Thank you for catching me... The landing was light, like a leaf.", "Mm, my hooves are on solid ground. With you here, I feel safe."],
        eat: ["Thank you... It tastes light and sweet, like dewy grass.", "(nibbles slowly) With every bite, I can feel how much you care."],
        play: ["Shall we run gently together? Chasing the wind, with no hurry.", "Look—if we toss the petals up, they'll drift down like snow.", "When I'm with you, even time seems to soften."],
        clean: ["My mane has been combed smooth... Thank you, I feel all sparkly now.", "(closes its eyes happily) Mm... it's as soothing as a dip in a spring."],
        hungry: ["My tummy is... a tiny bit empty. It's all right, I can wait a little longer.", "May I... have something to eat? I'll thank you properly."],
        bored: ["Even the wind has stopped... Would you come talk with me for a while?", "I've been here alone counting clouds, and somewhere along the way I started missing you."],
        dirty: ["Oh dear... there are mud spots on my mane. Could you help me wipe them away?", "(a little embarrassed) I'm messy... I want to be clean and neat again."],
        evolve: ["I feel a warm light rising from within... and my horn is glowing. Is this the strength your company has given me?", "The power of light is flowing through my mane... I think I can use more magic now."],
        level: ["The light in my heart shines a little brighter... have I grown a little too?", "Thank you. I feel a bit more steady than before."],
        dizzy: ["Mm... why are there so many stars spinning before my eyes...", "My head feels light... may I lean on you for a moment? It'll pass soon."],
        ok: ["Today I feel as fresh as the morning meadow.", "The glow is gentle, and I'm feeling well... I'm ready to set out with you anytime."],
        max: ["I can now wield light and magic freely. But the most precious thing is still being able to stay quietly by your side.", "The platinum glow feels warm only because you are here. Thank you for staying with me all this time."]
      }
    }
  },
  snowbunny: {
    id: "snowbunny",
    world: "roco",
    color: "#6FA9DB",
    tag: { zh: "冰", en: "Ice" },
    names: { zh: ["大耳帽兜", "帽兜娃娃", "雪影娃娃"], en: ["Big-Ear Bonnet", "Bonnet Doll", "Snowshade Doll"] },
    evolvesAt: [5, 12],
    intro: { zh: "长着巨大垂耳的软萌雪兔，虽然外表可爱，却拥有不俗的冰系力量。", en: "A soft, floppy-eared snow rabbit—adorable on the outside, with a surprising gift for ice." },
    lines: {
      zh: {
        greet: ["你、你好……我是大耳帽兜。我的耳朵很大，所以、所以能听见你走过来哦。", "（两只大耳朵轻轻晃了晃）以后就请多关照啦……我会很乖的。"],
        pat: ["唔……摸在这里最舒服了，耳朵会不自觉地垂下来。", "（脸颊蹭了蹭你的手）凉凉的吗？我、我天生就凉凉的……", "嘿嘿，再摸摸头吧……好像心都要融化了。"],
        dream: ["呼……雪地里有一串小脚印，一直通到你那里……", "（耳朵动了动）……梦到了软软的雪，还有甜甜的雪花糖……"],
        lift: ["呀——被举起来啦！耳朵都飞起来了！", "高、好高呀……不过，在你手上就不怕。"],
        drop: ["（耳朵先着地）欸？不痛不痛，耳朵软软的。", "嘿咻——落地啦。雪兔的脚掌可厚了，一点事都没有。"],
        eat: ["唔嗯，好好吃！凉凉的、甜甜的，像刚下的雪。", "谢谢……我、我吃得有点多也没关系吗？", "啊呜——吃饱了，身体里也暖暖的。"],
        play: ["玩雪吗？好呀好呀！我可以把雪球滚得圆圆的！", "（耳朵盖住眼睛）猜猜我在哪里……嘿嘿，在这里！", "接住我的雪球！……啊，砸偏了，对不起对不起。"],
        clean: ["洗白白之后，毛会变得像雪一样蓬松哦！", "（抖了抖）雪花、一起落下来啦……"],
        hungry: ["肚子……有点饿了。有没有热热的、甜甜的东西呀？", "（耳朵耷拉下来）唔……我叫了一声，你听见了吗……"],
        bored: ["雪都在这里陪我了，可它们不会说话……你来陪我玩好不好？", "（一个人用爪子在雪地里画圈圈）……好想你呀。"],
        dirty: ["呜呜，雪白的毛沾上泥了，耳朵也灰扑扑的……", "（委屈地看着你）可以帮我擦干净吗？我想变回白白的样子。"],
        evolve: ["我感觉到冰雪的力量又长大了一点！……不管变成什么样子，我还是那个喜欢贴着你的我。", "呼——指尖冒出小雪花了！等我再长大一些，是不是就能保护你了呢？"],
        level: ["我又长高了一点点！耳朵也更有力气了。", "嘿嘿，现在的我，是不是比昨天更厉害一点了？"],
        dizzy: ["呜……转圈圈的时候，大耳朵也跟着转……头好晕……", "眼前白茫茫的，好多小雪花在飞……"],
        ok: ["冰冰凉凉，舒舒服服的！今天的状态很好哦。", "耳朵精神，心情也软软的——随时可以出发啦！"],
        max: ["我现在已经有长长的蓝发，也能召来漫天的冰雪了。但只要你需要我，我永远是那只愿意让你摸摸头的小雪兔。", "谢谢你陪我长到这么大……以后的每一个冬天，我都想和你一起看雪。"]
      },
      en: {
        greet: ["H-hello... I'm Big-Ear Bonnet. My ears are big, so, um, I can hear you coming from far away.", "(gives its big ears a little wiggle) Please take care of me from now on... I'll be good, I promise."],
        pat: ["Mm... right there feels the best. My ears droop when I'm happy.", "(rubs its cheek against your hand) Is it cool? I-I'm naturally cool to the touch...", "Hehe, a few more pats, please... my heart feels all melty."],
        dream: ["Zzz... a trail of little footprints in the snow, leading all the way to you...", "(ears twitch)... I dreamed of fluffy snow... and sweet snowflake candy..."],
        lift: ["Ah—I'm lifted up! My ears are flying!", "S-so high... but as long as it's in your hands, I'm not scared."],
        drop: ["(lands on its ears first) Huh? It doesn't hurt—my ears are soft.", "Hup—I'm down. Snow rabbits have thick paw pads, so I'm totally fine."],
        eat: ["Mmm, yummy! Cool and sweet, like freshly fallen snow.", "Thank you... I-is it really okay if I eat a little too much?", "Chomp—my tummy's full and warm inside."],
        play: ["Play in the snow? Yes, yes! I can roll a snowball nice and round!", "(covers its eyes with its ears) Guess where I am... hehe, here!", "Catch my snowball! ...Oops, I missed. I'm sorry, I'm sorry."],
        clean: ["After a good wash, my fur gets fluffy like fresh snow!", "(shakes) Whee—the snowflakes come fluttering down..."],
        hungry: ["My tummy... is a little hungry. Do you have something warm and sweet?", "(ears droop) Mm... I said something, did you hear me...?"],
        bored: ["The snow keeps me company, but it can't talk... would you come play with me?", "(draws circles in the snow with one paw all alone)... I miss you."],
        dirty: ["Sniffle, my snow-white fur is muddy and my ears are grey...", "(looks at you pleadingly) Could you wipe me clean? I want to be white again."],
        evolve: ["I can feel my ice power growing bigger! ...Whatever I turn into, I'm still the one who loves snuggling up to you.", "Whoosh—tiny snowflakes are popping out of my paws! When I grow up a bit more, will I be able to protect you?"],
        level: ["I'm a tiny bit taller! My ears are stronger too.", "Hehe, am I a little more capable than I was yesterday?"],
        dizzy: ["Ugh... when I spin, my big ears spin too... my head feels funny...", "Everything's white and fuzzy, so many little snowflakes dancing..."],
        ok: ["Cool, chilly, comfy! I'm in great shape today.", "Ears perked and heart all soft—ready to set out anytime!"],
        max: ["I have long blue hair now, and I can call up a whole sky of ice and snow. But whenever you need me, I'll always be the little snow rabbit who loves your head pats.", "Thank you for staying with me while I grew this big... I want to watch the snow with you every winter from now on."]
      }
    }
  },
  latt: {
    id: "latt",
    world: "roco",
    color: "#E0A93A",
    tag: { zh: "电", en: "Electric" },
    names: { zh: ["拉特", "酷拉", "酷拉"], en: ["Latt", "Kula", "Kula"] },
    evolvesAt: [5],
    intro: { zh: "热心又拉风的小电系精灵，喜欢帮助其他宠物，体内蕴藏着雷电能量。", en: "A warm-hearted, flashy little electric sprite who loves helping others, with lightning humming inside." },
    lines: {
      zh: {
        greet: ["嗨！我是拉特！有什么要帮忙的尽管说——帮助别人可是我最拿手的事！", "（头发噼啪冒了个小火花）怎么样，很拉风吧？以后有事就找我！"],
        pat: ["哇——被摸头了！嘿嘿，感觉全身都充满了电！", "（舒服得眼睛都眯起来）再多摸两下，我的毛都要翘起来啦！", "你手心里没有静电吧？……开玩笑的，我才不怕！"],
        dream: ["呼……梦里我在帮大家搬东西，跑得可快了……", "（尾巴轻轻甩了一下，冒出一点小火花）……噼啪……再来一次……"],
        lift: ["哟！举这么高，我也能帮上更多忙了吧？", "从这里看，大家需要帮助的地方一目了然！……先放我下来啦。"],
        drop: ["漂亮落地！电系精灵的平衡感可不是吹的。", "嘿，稳稳当当！接下来去哪儿帮忙？"],
        eat: ["啊呜——好吃！吃饱了电才充足嘛！", "谢谢你！你做的饭，比什么能量饮料都管用。", "再来一口！就一口……嘿嘿，帮我保密哦。"],
        play: ["来比一比速度吧！输的人要请吃小零食哦！", "看我的电光一闪——接得住吗？", "和你玩的时候，火花都变得闪闪的，好开心！"],
        clean: ["擦干净啦，毛都亮得能导电了！……呃，这个比喻好像怪怪的。", "（甩了甩毛，噼啪）看，我是不是更拉风了？"],
        hungry: ["肚子咕咕叫，连电都放不出来了……有好吃的吗？", "唔……帮人之前，得先吃饱饭才行呀。"],
        bored: ["好闲呀……有没有谁需要帮忙？我快闲得冒火花了！", "（趴着甩尾巴）喂——你什么时候来陪我玩呀？"],
        dirty: ["哎呀，灰头土脸的，一点也不拉风……", "毛上全是灰，连火花都变得灰扑扑的了……快帮我擦擦吧！"],
        evolve: ["我感觉到雷电的力量在体内奔涌！……好像一口气能跑好久好久！", "噼里啪啦——这身新模样够拉风吧？但爱帮忙的心，我可一点没变！"],
        level: ["我又变强了一点！现在帮忙肯定更快了！", "嘿嘿，有没有觉得我更拉风了？"],
        dizzy: ["唔……眼前噼里啪啦的，好多小星星在打转……", "头好晕……一定是刚才跑得太快了……"],
        ok: ["电量满格！心情也满格！有什么需要尽管找我！", "浑身都是劲，今天也能帮上大忙！"],
        max: ["我的雷电已经强到连我自己都吃惊了！但最让我骄傲的，不是力量，而是能一直帮到你。", "嘿，谢谢你陪我走过这么远。以后不管什么难关，我都陪你一起闯过去！"]
      },
      en: {
        greet: ["Hi! I'm Latt! If there's anything you need help with, just say the word—helping others is what I do best!", "(a little spark pops from its hair) Pretty flashy, huh? Come to me whenever you need a hand!"],
        pat: ["Whoa—head pats! Hehe, it feels like my whole body is charging up!", "(squints happily) A couple more and my fur's going to stand on end!", "Your palm isn't full of static, right? ...Just kidding, I'm not scared!"],
        dream: ["Zzz... I'm helping everyone carry things in my dream, running super fast...", "(tail swishes, throwing off a tiny spark)... crackle... one more time..."],
        lift: ["Hey! From up this high, I can help out with even more things, right?", "From here I can see exactly where everyone needs a hand! ...Okay, you can put me down now."],
        drop: ["What a landing! Electric sprites are famous for their balance.", "Hey, neat and steady! So, where are we off to help next?"],
        eat: ["Chomp—delicious! Gotta eat well to keep the charge up!", "Thank you! Your cooking works better than any energy drink.", "One more bite! Just one... hehe, keep it our secret, okay?"],
        play: ["Let's race! The loser buys the other a little snack!", "Watch my lightning dash—think you can catch it?", "When I play with you, even my sparks start to twinkle. So fun!"],
        clean: ["All clean! My fur is so bright it could conduct electricity! ...Huh, weird comparison, forget I said that.", "(shakes its fur, crackle) Look at me—am I even flashier now?"],
        hungry: ["My tummy's grumbling so loud I can't even spark... Is there anything to eat?", "Mm... before I can help anyone, I've got to eat first."],
        bored: ["So bored... Is anyone around who needs help? I'm about to spark from sheer restlessness!", "(lies down, swishing its tail) Heeey—when are you coming to play with me?"],
        dirty: ["Uh-oh, I'm all dusty and grimy—that's not flashy at all...", "My fur's coated in dust, even my sparks look grey... Wipe me clean, quick!"],
        evolve: ["I can feel lightning surging through me! ...It's like I could run for ages and ages!", "Crackle—this new look is pretty flashy, huh? But my love of helping others hasn't changed one bit!"],
        level: ["I'm a little stronger! I can help out even faster now!", "Hehe, don't I look even flashier?"],
        dizzy: ["Ugh... everything's crackling and sparkling, little stars spinning everywhere...", "My head's spinning... I must have run way too fast just now..."],
        ok: ["Charge at full! Mood at full! If you need anything, just ask!", "So much get-up-and-go—I can be a big help today too!"],
        max: ["My lightning's grown so strong it even surprises me! But what I'm proudest of isn't the power—it's being able to keep helping you.", "Hey, thanks for coming all this way with me. Whatever comes next, I'll face it with you!"]
      }
    }
  },
  jonathan: {
    id: "jonathan",
    world: "jojo",
    color: "#441B6B",
    tag: { zh: "波纹", en: "Ripple" },
    names: { zh: ["乔纳森·乔斯达", "乔纳森·乔斯达", "乔纳森·乔斯达"], en: ["Jonathan Joestar", "Jonathan Joestar", "Jonathan Joestar"] },
    evolvesAt: [],
    intro: { zh: "乔斯达血脉的起点，以绅士的意志驾驭波纹，直面吸血鬼。", en: "The starting point of the Joestar bloodline, wielding the Ripple with a gentleman's will against vampires." },
    lines: {
      zh: {
        greet: ["你好，我叫乔纳森·乔斯达。从今天起，请让我以绅士的方式陪在你身边。", "只要心中还有勇气，就没有跨不过去的黑夜——我们走吧。"],
        pat: ["被摸头的感觉……很温暖，像阳光照在乔斯达家的庭院里。", "我会更努力地成为配得上你信任的绅士。", "谢谢你的鼓励，这比任何波纹都让我安心。"],
        dream: ["梦里我在开满花的小路上练习波纹，脚步越来越稳了。", "（握了握拳头）……别担心，我会保护身边的人。"],
        lift: ["哇——原来从这里能看见这么远的地方！", "举得这么高，我可不能露出慌张的样子……我可是绅士。"],
        drop: ["稳稳落地，绅士可不能摔倒。", "回到地面了，谢谢你一直托着我。"],
        eat: ["这顿饭真香，吃饱了才有力气继续修行。", "每一口都像你给的鼓励，我会全部收下的。", "慢慢地吃、细细地尝，这是绅士的礼节。"],
        play: ["来比试一下吧！我会用波纹让水里的硬币停住。", "追着我跑可没那么容易，我可是每天都在锻炼的。", "和你一起笑的时候，连疲劳都消失得一干二净。"],
        clean: ["擦干净了，整个人都精神了不少。", "仪表整洁也是绅士的修养，谢谢你。"],
        hungry: ["肚子有点饿了……能先吃点东西再继续修行吗？", "咕噜……看来绅士也抵挡不住饥饿呢。"],
        bored: ["要不要一起去散散步？我正好想听你说说今天的事。", "一个人待着有些闷，来陪我练一会儿波纹吧。"],
        dirty: ["身上沾了土……这可不太像一位绅士。", "别、别笑我，我这就去整理干净。"],
        evolve: ["我会把这股力量用来守护重要的人。", "波纹在体内流动，我感觉自己的意志比以前更坚定了。"],
        level: ["我又进步了一点点，这正是坚持修行的结果。", "力量增长了，但绅士的初心不会变。"],
        dizzy: ["唔……眼前的花园怎么在转圈……", "波纹一下子乱了……让我缓一缓。"],
        ok: ["精神饱满，波纹也很顺畅，随时可以出发！", "今天的我状态很好，想为你多做一点事。"],
        max: ["谢谢你陪我走过这么多日子。能遇见你，是我最珍贵的礼物。", "从今往后，我仍会以绅士的意志守护你，直到最后一刻。"]
      },
      en: {
        greet: ["Hello, I'm Jonathan Joestar. From today on, let me stay by your side like a true gentleman.", "As long as there is courage in our hearts, no dark night is too long—let's go."],
        pat: ["A pat on the head... so warm, like sunlight on the Joestar garden.", "I'll work even harder to be a gentleman worthy of your trust.", "Thank you for your encouragement; it steadies me more than any Ripple."],
        dream: ["I dreamt I was practising the Ripple on a flower-lined path, my steps growing surer.", "(clenches a fist)... Don't worry. I will protect the people around me."],
        lift: ["Whoa—I can see so far from up here!", "At this height I must not look flustered... I am a gentleman, after all."],
        drop: ["A steady landing. A gentleman never falls.", "Back on the ground. Thank you for holding me up."],
        eat: ["This meal is delicious. A full stomach gives me strength to keep training.", "Every bite feels like your encouragement. I'll take it all to heart.", "Eating slowly and savouring each bite—that is a gentleman's courtesy."],
        play: ["Let's have a contest! I'll use the Ripple to stop a coin in the water.", "Catching me isn't easy; I train every single day.", "Laughing with you washes away all my tiredness."],
        clean: ["All cleaned up, and I feel much more refreshed.", "A tidy appearance is part of being a gentleman. Thank you."],
        hungry: ["I'm a little hungry... may I have something to eat before we keep training?", "Grumble... even a gentleman cannot resist hunger."],
        bored: ["Shall we take a walk? I'd love to hear how your day went.", "It's a little quiet alone. Come practise the Ripple with me for a while."],
        dirty: ["I've got soil on me... that's hardly gentlemanly.", "D-don't laugh. I'll go tidy myself up right away."],
        evolve: ["I will use this strength to protect the people who matter.", "I can feel the Ripple flowing stronger than ever—and my will is firmer too."],
        level: ["I've improved a little—that's what steady training brings.", "My strength has grown, but my gentleman's heart stays the same."],
        dizzy: ["Ugh... why is the garden spinning in circles...", "My Ripple is all out of rhythm... give me a moment."],
        ok: ["Full of energy and my Ripple is flowing smoothly. Ready to set off!", "I'm in great shape today and want to do a little more for you."],
        max: ["Thank you for walking with me through so many days. Meeting you is my most precious gift.", "From now on I will keep protecting you with a gentleman's will, until the very end."]
      }
    }
  },
  joseph: {
    id: "joseph",
    world: "jojo",
    color: "#AC28B5",
    tag: { zh: "探知", en: "Sense" },
    names: { zh: ["乔瑟夫·乔斯达", "乔瑟夫·乔斯达", "乔瑟夫·乔斯达"], en: ["Joseph Joestar", "Joseph Joestar", "Joseph Joestar"] },
    evolvesAt: [],
    intro: { zh: "足智多谋的波纹战士，依靠隐者之紫探查情报，擅长出奇制胜。", en: "A resourceful Ripple warrior who uses Hermit Purple to scout and wins by surprise." },
    lines: {
      zh: {
        greet: ["哟，我是乔瑟夫·乔斯达。别紧张，跟着我总会有办法的。", "你猜我下一步要做什么？猜不到吧——那就一起走着瞧！"],
        pat: ["哈哈，摸头？可以可以，不过下一次就轮到我出招了。", "被你这么一鼓励，我的鬼点子又多了一箩筐。", "再多摸两下吧，就当给这位天才一点奖励。"],
        dream: ["嘿嘿……梦里我好像又在谁的口袋里藏了点什么……", "（说梦话）下一个计划……一定天衣无缝……"],
        lift: ["呜哇！突然升空！——不过这种高度可吓不到我。", "视角不错嘛，让我看看接下来怎么走。"],
        drop: ["稳稳落地！这种小事，我乔瑟夫早就计算好了。", "好险好险……幸好我反应够快。"],
        eat: ["唔，真香！吃饱了脑袋才转得更快。", "这顿算你请客，等会我请你见识我的最新计划。", "吃慢点……没人跟我抢吧？那就再夹一筷子。"],
        play: ["来玩个游戏吧！输的人要帮忙出下一个主意。", "我的隐者之紫可是很灵的，你藏在哪里我都能找到。", "哈哈哈，你这表情太有意思了，再来一次！"],
        clean: ["哎哟，擦得这么干净，我都快不好意思捣乱了。", "整顿完毕，本天才看起来精神多了吧？"],
        hungry: ["喂喂，肚子在抗议了，有什么能吃的快拿出来。", "再不吃点东西，我的天才头脑就要停摆了。"],
        bored: ["好无聊，来点惊喜吧？没有的话我就自己制造一个。", "嘿，我们来想想下一个恶作剧……啊不，是计划。"],
        dirty: ["啧，弄脏了……看着可不像个可靠的大人。", "先帮我擦干净吧，我保证下次会注意。"],
        evolve: ["怎么样？隐者之紫传来的信息越来越清晰了。", "靠小聪明可走不远，关键时刻还是得靠真本事。"],
        level: ["我好像又变强了，下一步的计划可以更大胆一点。", "嘿嘿，别小看这位天才的成长速度。"],
        dizzy: ["哎呀……隐者之紫怎么打结了……", "头好晕，我需要一点时间重新想个办法。"],
        ok: ["状态绝佳！有我在，什么麻烦都能想出办法。", "头脑清醒，浑身是劲，随时听候差遣。"],
        max: ["跟你在一起的日子总是这么有意思。谢谢你愿意陪着爱耍小聪明的我。", "我这一生都在靠脑子和运气过关，但遇见你，是我最不用算计的好运。"]
      },
      en: {
        greet: ["Yo, I'm Joseph Joestar. Don't worry—stick with me and there's always a way.", "Guess what I'll do next? No idea? Then let's find out together!"],
        pat: ["Haha, a head pat? Sure, but next move is mine.", "With your encouragement my head is already full of new tricks.", "A couple more pats, why not—just give this genius his reward."],
        dream: ["Heh-heh... I think I hid something in someone's pocket again...", "(talking in his sleep) Now that plan... is flawless..."],
        lift: ["Whoa! Up we go! ...But this height doesn't scare me.", "Not a bad view. Let's see where to go from here."],
        drop: ["A clean landing! I, Joseph, calculated that one already.", "Close call... good thing my reflexes are quick."],
        eat: ["Mmm, delicious! A full stomach makes my mind move faster.", "This one's on you; later I'll show you my newest plan.", "Slow down... nobody's taking it from me, right? One more bite."],
        play: ["Let's play a game! Loser has to come up with the next idea.", "My Hermit Purple is sharp—I can find you wherever you hide.", "Haha, the look on your face is priceless. Again!"],
        clean: ["Oh, wiped so clean—I almost feel bad about causing trouble now.", "All tidied up. Don't I look like a sharp young genius?"],
        hungry: ["Hey hey, my stomach is protesting. Quick, something to eat.", "One more bite or my brilliant brain will grind to a halt."],
        bored: ["So bored. Got a surprise for me? No? Then I'll make one myself.", "Hey, let's think up the next prank... I mean, plan."],
        dirty: ["Tsk, all dirty... I don't look like a dependable adult.", "Wipe me clean first and I promise to be careful next time."],
        evolve: ["How's that? The signals from Hermit Purple are getting clearer and clearer.", "Clever tricks can only take you so far; in a pinch you need real strength."],
        level: ["Looks like I've grown stronger; my next plan can be a little bolder.", "Heh, don't underestimate this genius's growth."],
        dizzy: ["Oops... why has Hermit Purple tied itself in a knot...", "My head is spinning. I need a moment to think of a new way."],
        ok: ["In top form! With me around, there's a way out of any trouble.", "Clear head, plenty of energy—ready for anything."],
        max: ["Days with you are always this fun. Thanks for putting up with a cunning trickster like me.", "I've lived my whole life on wits and luck, but meeting you is the one lucky break I never had to calculate."]
      }
    }
  },
  jotaro: {
    id: "jotaro",
    world: "jojo",
    color: "#636171",
    tag: { zh: "时停", en: "Time" },
    names: { zh: ["空条承太郎", "空条承太郎", "空条承太郎"], en: ["Jotaro Kujo", "Jotaro Kujo", "Jotaro Kujo"] },
    evolvesAt: [],
    intro: { zh: "沉默强大的硬汉，白金之星掌控时间停止，是JOJO里标志性的强者。", en: "A quiet, powerful tough guy; Star Platinum stops time, making him an iconic JoJo powerhouse." },
    lines: {
      zh: {
        greet: ["空条承太郎。……以后有什么事，叫我就行。", "别担心，交给我。……走吧。"],
        pat: ["……随你。", "别得寸进尺。……哼，也不是不行。", "这种动作……倒不讨厌。"],
        dream: ["……（压低了帽子，沉默不语）……梦里也在走路。", "……哼。"],
        lift: ["喂，别突然把人举起来。……不过算了。", "……高度不错。"],
        drop: ["……站稳了。", "落地而已，别大惊小怪。"],
        eat: ["……味道还行。", "吃得干净点，别浪费。", "……再来一份。"],
        play: ["我没什么闲工夫玩闹。……就陪你一会儿。", "想比试？我不会手下留情。", "……你笑起来倒是挺有意思。"],
        clean: ["干净了。……谢谢。", "擦得还挺仔细。……嗯。"],
        hungry: ["……有点饿。", "喂，肚子叫了。……有吃的吗。"],
        bored: ["……有点闲。你在做什么。", "没事可做的话，就坐在旁边待一会儿。"],
        dirty: ["……沾了灰。", "帮个忙。……我不想这样出门。"],
        evolve: ["……时间停下来的那一刻，我也看清了很多东西。", "我会继续变强。为了不再失去重要的人。"],
        level: ["……又变强了一点。", "别担心，这种程度还很轻松。"],
        dizzy: ["……时间怎么在打转。", "啧……头有点晕。"],
        ok: ["状态不错。……随时可以。", "好。出发吧。"],
        max: ["……谢谢你一直在我身边。这种话我不常说，但都是真的。", "不管时间走到哪里，我都会站在你这一边。"]
      },
      en: {
        greet: ["Jotaro Kujo. ...Call on me whenever you need me.", "Don't worry. Leave it to me. ...Let's go."],
        pat: ["...Whatever you want.", "Don't push your luck. ...Hmph. Fine.", "Hm. ...I don't mind that, actually."],
        dream: ["...(pulls his hat down, silent)... walking in my dream too.", "...Hmph."],
        lift: ["Hey, don't pick people up out of nowhere. ...Never mind.", "...Not a bad view."],
        drop: ["...Landed.", "It was just a drop. Don't make a fuss."],
        eat: ["...Tastes fine.", "Eat it all. Don't waste food.", "...I'll have another."],
        play: ["I don't have time for games. ...I'll keep you company for a bit.", "You want a match? I won't go easy.", "...You've got an interesting laugh."],
        clean: ["Clean now. ...Thanks.", "You're thorough. ...Mm."],
        hungry: ["...I'm hungry.", "Hey, my stomach's growling. ...Got anything to eat?"],
        bored: ["...A bit idle. What are you doing?", "If there's nothing to do, just sit beside me for a while."],
        dirty: ["...Got dust on me.", "Lend a hand. ...I don't want to go out like this."],
        evolve: ["...In the moment time stopped, I saw a lot more clearly.", "I'll keep getting stronger. So I never lose what matters again."],
        level: ["...A little stronger.", "Don't worry. I'm used to this level of strain."],
        dizzy: ["...Why is time spinning like this?", "Tch... my head hurts a little."],
        ok: ["In good shape. ...Ready whenever.", "Good. Let's go."],
        max: ["...Thanks for staying by my side. I don't say this often, but I mean it.", "No matter where time leads, I will stand on your side."]
      }
    }
  },
  josuke: {
    id: "josuke",
    world: "jojo",
    color: "#A958D9",
    tag: { zh: "复原", en: "Fix" },
    names: { zh: ["东方仗助", "东方仗助", "东方仗助"], en: ["Josuke Higashikata", "Josuke Higashikata", "Josuke Higashikata"] },
    evolvesAt: [],
    intro: { zh: "温柔热血的少年，疯狂钻石能修复万物，守护杜王町的日常。", en: "A gentle, hot-blooded boy; Crazy Diamond can restore anything and protects daily life in Morioh." },
    lines: {
      zh: {
        greet: ["嘿，我是东方仗助！有什么坏了的东西，尽管交给我吧。", "杜王町的日常，就由我来守护——也顺便帮你一把！"],
        pat: ["哇，突然摸头……嘿嘿，还挺舒服的。", "别客气嘛！你可是我的重要伙伴。", "这样被摸头，好像一整天都会顺顺利利的。"],
        dream: ["梦里我把整条街都修得漂漂亮亮的……连路灯都不歪了。", "（翻了个身）……发型不能被压乱……"],
        lift: ["哇啊，突然这么高！……不过还不错，视野很开阔。", "举高高！好，看我的——平稳着陆！"],
        drop: ["稳稳落地！刚才那是故意练的平衡感啦。", "吓我一跳……还好没摔着。"],
        eat: ["好吃！吃饱了才有力气帮大家修理东西嘛。", "这一口真幸福……谢谢你！", "再来一点吧，我还可以再吃一轮！"],
        play: ["来啊，比比谁跑得快！输了可不许耍赖。", "看我的疯狂钻石——把打碎的球全都修好，再陪你玩一次！", "哈哈，和你在一起，怎么玩都不觉得累。"],
        clean: ["这下清爽多了！我的发型没乱吧？", "谢谢你，干干净净的感觉真棒。"],
        hungry: ["肚子咕咕叫了……那什么，能先吃点东西吗？", "没力气的话，连疯狂钻石都使不出来了……"],
        bored: ["有点闲啊……要不要一起出去转转？", "喂，陪我聊聊天嘛，讲讲今天的事也可以。"],
        dirty: ["唔啊！头发上沾灰了！快帮我弄干净！", "这样不行，这样不行……我的发型可是很重要的！"],
        evolve: ["无论何时，我都想用这份力量守护你的日常。", "修复的不只是东西，还有大家安心的笑容。"],
        level: ["成长了！现在能修复更大、更复杂的东西了。", "嘿嘿，我也在一点点变可靠吧？"],
        dizzy: ["等、等等，世界怎么在转……是疯狂钻石用过头了吗？", "头晕眼花……让我扶着墙站一会儿。"],
        ok: ["状态极佳！今天也一起把不顺心的东西都修好吧。", "精神百倍！有事尽管叫我。"],
        max: ["能和你一起守护日常，真的很开心。谢谢你一直支持我。", "不管遇到什么，我都会把重要的东西修好，再回到你身边。"]
      },
      en: {
        greet: ["Hey, I'm Josuke Higashikata! Anything broken, just bring it to me.", "I'll protect everyday life in Morioh—and lend you a hand too!"],
        pat: ["Whoa, a surprise head pat... hehe, actually that feels nice.", "No need to be polite! You're an important friend of mine.", "A pat like that makes it feel like the whole day will go smoothly."],
        dream: ["I dreamt I fixed up the whole street... even the streetlamps stood straight.", "(rolls over)... Mustn't let my hair get squished..."],
        lift: ["Whoa, up this high all of a sudden! ...Not bad, the view is great.", "Up high! Okay, watch me—clean landing!"],
        drop: ["A solid landing! That was deliberate balance practice.", "Phew, that startled me... glad I didn't trip."],
        eat: ["Delicious! A full stomach gives me the strength to fix things for everyone.", "This bite is pure happiness... thank you!", "Just a little more—I can go another round!"],
        play: ["Come on, race you! No cheating if you lose.", "Watch Crazy Diamond restore this broken ball, then we play again!", "Haha, with you I never get tired of having fun."],
        clean: ["Much fresher now! My hair's still okay, right?", "Thank you. Being clean feels great."],
        hungry: ["My tummy's rumbling... um, may I eat something first?", "With no energy I can't even use Crazy Diamond..."],
        bored: ["Kinda free right now... want to go for a walk together?", "Hey, keep me company. You can tell me about your day."],
        dirty: ["Agh! There's dust in my hair! Quick, help me clean it!", "No, no, this won't do... my hair is important!"],
        evolve: ["I always want to use this strength to protect your everyday life.", "What I restore isn't just things—it's everyone's peace of mind."],
        level: ["I've grown! I can restore bigger, more complicated things now.", "Heh, I'm getting a little more dependable, aren't I?"],
        dizzy: ["W-wait, why is the world spinning... did I overuse Crazy Diamond?", "Dizzy and blurry... let me lean on the wall for a moment."],
        ok: ["In great shape! Let's fix everything that's been bothering you today.", "Full of energy! Call on me anytime."],
        max: ["It makes me really happy to protect everyday life together with you. Thanks for always supporting me.", "Whatever happens, I'll restore what matters and come back to your side."]
      }
    }
  },
  giorno: {
    id: "giorno",
    world: "jojo",
    color: "#FED82B",
    tag: { zh: "创生", en: "Life" },
    names: { zh: ["乔鲁诺·乔巴纳", "乔鲁诺·乔巴纳", "乔鲁诺·乔巴纳"], en: ["Giorno Giovanna", "Giorno Giovanna", "Giorno Giovanna"] },
    evolvesAt: [],
    intro: { zh: "立志成为黑帮明星，黄金体验赋予万物生命，镇魂曲能归零一切结果。", en: "Aiming to become a gang-star; Gold Experience gives life to all things, and Requiem can reset every outcome to zero." },
    lines: {
      zh: {
        greet: ["我是乔鲁诺·乔巴纳。从今天起，我会和你一起实现心中的梦想。", "我有想要成为的人，也有必须守护的事。……请多指教。"],
        pat: ["被人这样温柔地对待，感觉心里都亮起来了。", "我不会让这份信任白费的，放心吧。", "……嗯，这种感觉不坏。"],
        dream: ["梦里，我把一颗灰尘变成了一朵盛开的花。", "（安静地睡着）……目标，还远着呢……"],
        lift: ["被举得这么高……原来你眼中的世界是这样的。", "我不会慌张的——不过，还是谢谢你温柔地托着我。"],
        drop: ["落地很稳。每一个细节都决定成败。", "嗯，回到地面了。谢谢你接住我。"],
        eat: ["食物是生命的恩惠……很好吃。", "如果这是你为我准备的，我会认真地吃完。", "谢谢款待，我会把这份能量用在正确的地方。"],
        play: ["要试试看吗？我可以把石子变成一只小甲虫。", "和你在一起的时光，像黄金体验赋予万物生命一样珍贵。", "别小看我……在游戏里我可是很认真的。"],
        clean: ["整洁的姿态，能让人更冷静地做出判断。", "擦干净了……谢谢你注意到这些小事。"],
        hungry: ["……失礼了，我的肚子有些饿。", "没有食物的话，连梦想的力气都使不出来了。"],
        bored: ["没有计划的时候，就静静想一想下一步吧。", "可以陪我坐一会儿吗？我想听听你的想法。"],
        dirty: ["弄脏了……这可不是我想要的姿态。", "麻烦你帮我清理一下，我不想以这个样子示人。"],
        evolve: ["黄金体验的力量，会帮助我守护重要的目标。", "镇魂曲能归零一切结果——但我更想用双手创造未来。"],
        level: ["我又前进了一步。离心目中的自己更近了。", "力量增长了，但我的决心没有一丝动摇。"],
        dizzy: ["……看来我需要重新整理一下思维的节奏。", "唔，整个世界好像在打转……让我冷静片刻。"],
        ok: ["一切准备就绪，可以开始行动了。", "状态很好。接下来该做什么，我已经想清楚了。"],
        max: ["谢谢你把这么多时间交给我。能和你一起成长，是我的幸运。", "我梦想成为的人，正在因为你的陪伴而一步一步变成现实。"]
      },
      en: {
        greet: ["I'm Giorno Giovanna. From today, I'll chase my dream together with you.", "There's someone I want to become, and things I must protect. ...I look forward to it."],
        pat: ["Being treated so gently makes my heart feel brighter.", "I won't let that trust go to waste. Don't worry.", "...Hmm. That's not a bad feeling."],
        dream: ["I dreamt I turned a speck of dust into a blooming flower.", "(sleeping quietly)... The goal... is still far away..."],
        lift: ["Up this high... so this is the world as you see it.", "I won't panic—still, thank you for holding me so gently."],
        drop: ["A stable landing. Every detail decides success or failure.", "Hm, back on the ground. Thank you for catching me."],
        eat: ["Food is a gift of life... It's delicious.", "If you prepared this for me, I'll finish every bit of it seriously.", "Thank you for the meal. I'll put this energy to good use."],
        play: ["Want to try? I can turn a pebble into a little beetle.", "Time with you is as precious as the life Gold Experience gives to all things.", "Don't underestimate me... I play games seriously too."],
        clean: ["A tidy appearance helps one think more calmly.", "All clean... thank you for noticing these small things."],
        hungry: ["...Excuse me, but I'm a little hungry.", "Without food I can't even muster the energy to chase my dream."],
        bored: ["When I have no plan, I quietly think about the next step.", "Would you sit with me for a while? I'd like to hear your thoughts."],
        dirty: ["I've got dirty... this isn't the figure I wish to present.", "Please help me clean up. I don't want to be seen like this."],
        evolve: ["The power of Gold Experience will help me protect what matters.", "Requiem can reset every outcome to zero—but I'd rather build the future with my own hands."],
        level: ["I've taken another step forward, closer to who I want to become.", "My strength has grown, but my resolve hasn't wavered a bit."],
        dizzy: ["...I think I need to reorganize the rhythm of my thoughts.", "Ugh, the whole world seems to be spinning... let me stay calm for a moment."],
        ok: ["Everything is ready. We can begin.", "I'm in good shape. I already know what to do next."],
        max: ["Thank you for giving me so much of your time. Growing together with you is my good fortune.", "The person I dream of becoming is turning real, step by step, thanks to your company."]
      }
    }
  },
  jolyne: {
    id: "jolyne",
    world: "jojo",
    color: "#1DBC61",
    tag: { zh: "丝化", en: "Thread" },
    names: { zh: ["空条徐伦", "空条徐伦", "空条徐伦"], en: ["Jolyne Cujoh", "Jolyne Cujoh", "Jolyne Cujoh"] },
    evolvesAt: [],
    intro: { zh: "首位女性JOJO，石之自由化为丝线，在石之海奋力反抗命运。", en: "The first female JoJo; Stone Free turns into threads as she fights fate in Stone Ocean." },
    lines: {
      zh: {
        greet: ["我是空条徐伦。别担心，再难的局面我也能撕开一条路。", "嘿，带我走吧——我可不会乖乖听命运摆布。"],
        pat: ["嗯……还行，你手法可比那些狱警温柔多了。", "别小看我。……不过，偶尔被摸摸头也不赖。", "喂，再摸一下我可要收费了哦——开玩笑的。"],
        dream: ["梦里我把整面墙都变成了丝线，飞得又高又远。", "（嘟囔）……谁也别想困住我……"],
        lift: ["喂喂，突然这么高！……哼，我才不怕。", "视野不错嘛。谢了，接下来看我的。"],
        drop: ["漂亮落地！这点高度算不了什么。", "呼……还好没摔，我头发都乱了没有？"],
        eat: ["啊，好吃！吃饱了才有力气冲破困境。", "这一份我可不客气了，谢谢你。", "再来一口……唔，感觉整个人都活过来了。"],
        play: ["来追我啊！我的石之自由能把丝线铺到任何地方。", "嘿，别小看我的反应速度，你那招我早就看穿了。", "和你玩的时候，好像什么牢笼都关不住我。"],
        clean: ["清爽多了！这下看起来利落吧？", "谢谢你，虽然我不太习惯被人照顾。"],
        hungry: ["喂……肚子饿了，有没有吃的啊？", "没力气了……再不吃东西，连丝线都拉不动了。"],
        bored: ["好无聊啊，陪我活动一下筋骨？", "喂，光坐着多没意思，不如聊聊你的故事。"],
        dirty: ["啧，怎么弄脏了……真让人不爽。", "快帮我弄干净。我讨厌身上乱糟糟的感觉。"],
        evolve: ["丝线比以前更强韧了。不论前方是什么，我都不会退。", "命运想困住我？我就把它一根一根拆开。"],
        level: ["又变强了！这感觉不错嘛。", "成长了一点，手脚也更利落了。"],
        dizzy: ["唔……天旋地转的，比坐过山车还难受。", "头好晕……先让我靠一下。"],
        ok: ["状态满分！今天也精神十足地上吧。", "感觉很好，随时可以行动。"],
        max: ["能和你一起走过这么多难关，真的很谢谢你。我啊，最庆幸的就是遇见了你。", "就算命运再刁难，只要有你在，我就能一直往前冲。"]
      },
      en: {
        greet: ["I'm Jolyne Cujoh. Don't worry—I can tear a path through even the worst mess.", "Hey, take me along. I'm not the type to obey fate without a fight."],
        pat: ["Mm... not bad. Your touch is much gentler than those prison guards'.", "Don't underestimate me. ...Still, a head pat now and then isn't bad.", "Hey, one more pat and I'll charge you—just kidding."],
        dream: ["I dreamt I turned a whole wall into thread and flew high and far.", "(mumbling)... Nobody's going to lock me up..."],
        lift: ["Hey hey, up this high all of a sudden! ...Hmph, I'm not scared.", "Not a bad view. Thanks—watch what I can do next."],
        drop: ["Nice landing! That height is nothing.", "Phew... glad I didn't fall. Is my hair a mess?"],
        eat: ["Ah, tasty! A full stomach gives me the strength to break through walls.", "I'll help myself to this one—thank you.", "One more bite... mmm, I feel alive again."],
        play: ["Catch me! Stone Free can stretch threads anywhere.", "Hey, don't underestimate my reflexes—I saw your move coming.", "Playing with you makes every cage feel like it can't hold me."],
        clean: ["Much fresher! I look sharp now, right?", "Thanks. I'm not really used to being looked after."],
        hungry: ["Hey... I'm hungry. Got anything to eat?", "No energy... without food I can't even pull my threads."],
        bored: ["So bored. Keep me moving for a bit?", "Hey, sitting around is dull. Why not tell me your stories?"],
        dirty: ["Tsk, how did I get dirty... what a pain.", "Quick, clean me up. I hate feeling messy."],
        evolve: ["My threads are tougher than before. Whatever lies ahead, I won't back down.", "Fate wants to cage me? I'll pull it apart strand by strand."],
        level: ["Stronger again! Feels pretty good.", "A little growth—my hands and feet feel quicker too."],
        dizzy: ["Ugh... the whole world is spinning, worse than a roller coaster.", "So dizzy... let me lean on you for a moment."],
        ok: ["Top condition! Let's go all out again today.", "Feeling great—ready to move anytime."],
        max: ["Thank you for getting through so many tough spots with me. Honestly, meeting you is the luckiest part of my life.", "No matter how hard fate pushes back, as long as you're here, I can keep charging forward."]
      }
    }
  },
  johnny: {
    id: "johnny",
    world: "jojo",
    color: "#1663BF",
    tag: { zh: "回转", en: "Spin" },
    names: { zh: ["乔尼·乔斯达", "乔尼·乔斯达", "乔尼·乔斯达"], en: ["Johnny Joestar", "Johnny Joestar", "Johnny Joestar"] },
    evolvesAt: [],
    intro: { zh: "追寻奇迹的骑手，替身牙依靠骑兵回转，解锁无限回转的力量。", en: "A rider chasing miracles; his Stand Tusk harnesses the Horse's Spin to unlock the power of infinite rotation." },
    lines: {
      zh: {
        greet: ["我是乔尼·乔斯达。……虽然站得不太稳，但我会朝着目标一直走下去。", "骑在马上，我就看得见更远的地方。带我一起吧。"],
        pat: ["……轻轻拍拍就好。我可不是小孩子了。", "被人这样关心，感觉也没那么糟。", "谢谢你，这份温暖我会记在心里。"],
        dream: ["梦里我骑着马越过山坡，马蹄声一直向前。", "（皱着眉）……还差一点……就快找到那个回旋了……"],
        lift: ["喂、喂……别突然举起来啊，我会失去平衡的。", "虽然有点慌……不过，这高度能看到很远的风景。"],
        drop: ["……呼，落地了。别吓我啊。", "这次站稳了……嗯，比上次强。"],
        eat: ["谢谢……吃饱了，身体也有力气了。", "这味道不错。能让马儿跑得更远的东西，我都愿意吃。", "再给我一点吧，我想再多走一段路。"],
        play: ["要不要来比一比回转的功夫？我的马蹄可不是吃素的。", "别看我这样，追赶目标的时候我可是很快的。", "和你一起努力的时候，连风都像是站在我这边。"],
        clean: ["干净了不少……这样看起来精神些了吧。", "谢谢你，我不太擅长照顾自己。"],
        hungry: ["……肚子饿了。稍微，给我点吃的吧。", "没有力气的话，连缰绳都握不稳了……"],
        bored: ["有点闲。……你在旁边的话，就好多了。", "要不要一起想想下一个目标在哪里？"],
        dirty: ["身上脏了……这可不太适合继续赶路。", "麻烦你了，帮我擦干净吧。"],
        evolve: ["无限回转的力量……我好像又靠近了一点。", "不管目标多么遥远，我都会靠自己的意志抵达。"],
        level: ["我前进了一步。回转也越来越稳了。", "又强了一点……要继续追下去。"],
        dizzy: ["唔……视线在转，和无限回转不一样的那种晕……", "头有点昏……让我缓一缓。"],
        ok: ["状态不错。马儿也准备好了，可以出发。", "身体很轻……今天能走到更远的地方。"],
        max: ["因为有你陪着我，我才没有在半路放弃。谢谢你。", "朝着目标前进的每一步，我都想和你一起走。"]
      },
      en: {
        greet: ["I'm Johnny Joestar. ...My balance isn't what it used to be, but I'll keep moving toward my goal.", "On horseback I can see farther. Take me along with you."],
        pat: ["...Just a light pat is fine. I'm not a kid anymore.", "Being looked after like this doesn't feel so bad.", "Thank you. I'll remember this warmth."],
        dream: ["I dreamt I rode over a hill, the sound of hooves moving ever forward.", "(frowning)... Almost... I'm so close to finding that rotation..."],
        lift: ["H-hey... don't lift me up out of nowhere, I'll lose my balance.", "A bit flustered, but... I can see so far from up here."],
        drop: ["...Phew, landed. Don't scare me like that.", "I stayed on my feet this time... better than before."],
        eat: ["Thanks... with a full stomach I've got some strength.", "This tastes good. I'll eat anything that helps me go farther.", "Give me a little more. I want to travel another stretch."],
        play: ["Want to see whose Spin is better? My horse has some serious kicks.", "Don't count me out—when I'm chasing a goal, I'm fast.", "When I'm working hard beside you, even the wind seems to be on my side."],
        clean: ["Much cleaner... I look a bit more alive now, don't I?", "Thank you. I'm not good at looking after myself."],
        hungry: ["...I'm hungry. Could you give me something to eat, just a little?", "Without strength I can't even hold the reins..."],
        bored: ["A bit idle... it's easier when you're beside me.", "Shall we think about where our next goal is?"],
        dirty: ["I'm dirty... not really fit to keep riding like this.", "Sorry to trouble you—wipe me clean."],
        evolve: ["I think I've come a little closer to the power of infinite rotation.", "No matter how distant the goal, I'll reach it by my own will."],
        level: ["I've moved forward a step. My Spin is steadier too.", "Stronger again... I'll keep chasing it."],
        dizzy: ["Ugh... my sight is spinning, and not the infinite rotation kind...", "My head feels faint... give me a moment."],
        ok: ["Feeling good. The horse is ready—let's go.", "My body feels light... I can go farther today."],
        max: ["Because you stayed with me, I never gave up halfway. Thank you.", "Every step I take toward my goal, I want to take with you."]
      }
    }
  },
  gappy: {
    id: "gappy",
    world: "jojo",
    color: "#115CBA",
    tag: { zh: "剥取", en: "Pluck" },
    names: { zh: ["东方定助", "东方定助", "东方定助"], en: ["Gappy Josuke", "Gappy Josuke", "Gappy Josuke"] },
    evolvesAt: [],
    intro: { zh: "身世成谜的融合之人，软又湿的泡泡可以夺走事物本身的属性。", en: "A fused being with a mysterious past; Soft & Wet's bubbles can steal the very properties of things." },
    lines: {
      zh: {
        greet: ["我叫东方定助……虽然还有很多事弄不明白，但我会认真面对眼前的一切。", "交给我吧。我总能找到该守住的答案。"],
        pat: ["嗯……感觉很安心，谢谢。", "被人这样关心，对我来说是很珍贵的体验。", "我会记住这份温柔，然后继续去寻找真相。"],
        dream: ["梦里有个模糊的身影在等我……我要走过去看看。", "（低声梦呓）……我是谁……我一定会弄清楚。"],
        lift: ["哇，飞起来一样……比自己想象的高。", "这样高的视角，说不定能发现之前没注意到的线索。"],
        drop: ["稳稳落地。……嗯，还不错。", "回到地面了。谢谢……刚才有点心慌。"],
        eat: ["唔，好吃……这种味道让人觉得很怀念。", "吃饱了，思路也清晰了不少。", "我还能再吃一点。……谢谢你照顾我。"],
        play: ["来玩吧！我可以让泡泡轻轻把你托起来。", "别小看我的泡泡，它们能拿走甚至“摩擦”这样的东西。", "和你在一起很开心……好像暂时不用想那些复杂的事了。"],
        clean: ["干净了……很舒服。谢谢你。", "被擦得这么仔细，有点不好意思。"],
        hungry: ["……肚子饿了。可以吃点东西吗？", "空着肚子，连泡泡都使不上劲了。"],
        bored: ["有点无聊……可以在你身边待一会儿吗？", "要不要一起去附近走走？说不定能发现什么。"],
        dirty: ["身上沾了东西……先把它洗掉吧。", "脏兮兮的……你可别嫌弃我。"],
        evolve: ["我的能力又变强了……我会保护好现在拥有的一切。", "心里好像更踏实了。不管过去如何，我会认真走下去。"],
        level: ["我好像又成长了一点。", "力量增加了……这样就能更好地帮上忙了。"],
        dizzy: ["唔……泡泡在眼前飘来飘去……", "头有点晕……让我静一静。"],
        ok: ["状态很好……我们可以出发了。", "精神不错。今天也一起加油吧。"],
        max: ["谢谢你一直陪在我身边。不管我是谁，这份感情都是真的。", "我想和你一起，找出属于我们的答案。"]
      },
      en: {
        greet: ["I'm Josuke Higashikata... There's a lot I still don't understand, but I'll face whatever's in front of me.", "Leave it to me. I always find the answer worth protecting."],
        pat: ["Mm... this feels safe. Thanks.", "Being cared for like this is precious to me.", "I'll remember this gentleness, and keep searching for the truth."],
        dream: ["In my dream, a blurry figure is waiting for me... I want to walk over and see.", "(mumbling) ...Who am I... I'll find out for sure."],
        lift: ["Whoa, it's almost like flying... higher than I imagined.", "From up here, maybe I'll spot a clue I missed before."],
        drop: ["Steady landing. ...Mm, not bad.", "Back on the ground. Thank you... I panicked a little."],
        eat: ["Mm, tasty... this taste feels nostalgic somehow.", "Now that I'm full, my thoughts are clearer too.", "I could eat a bit more. ...Thank you for caring for me."],
        play: ["Let's play! My bubbles can gently lift you up.", "Don't underestimate my bubbles—they can steal even things like friction.", "I'm happy with you... it's as if I can briefly stop thinking about the complicated things."],
        clean: ["Clean now... that feels good. Thank you.", "You wiped me so carefully, I'm a little embarrassed."],
        hungry: ["...I'm hungry. May I have something to eat?", "On an empty stomach I can't even make my bubbles work."],
        bored: ["A little bored... may I stay beside you for a while?", "Want to take a short walk? We might discover something."],
        dirty: ["I've got something on me... let's wash it off first.", "All dirty... please don't look down on me."],
        evolve: ["My ability has grown again... I'll protect everything I have now.", "My heart feels steadier. Whatever the past was, I'll keep walking forward."],
        level: ["I think I've grown a little more.", "More power... that means I can help out better."],
        dizzy: ["Ugh... the bubbles are floating in front of my eyes...", "A little dizzy... let me sit quietly for a moment."],
        ok: ["Feeling good... we can set off.", "Good spirits. Let's do our best together today too."],
        max: ["Thank you for always staying with me. Whoever I am, this feeling is real.", "I want to find the answer that belongs to us—together with you."]
      }
    }
  },
  giyu: {
    id: "giyu",
    world: "kimetsu",
    color: "#2E6FA3",
    tag: { zh: "水之呼吸", en: "Water" },
    names: { zh: ["富冈义勇", "富冈义勇", "富冈义勇"], en: ["Giyu Tomioka", "Giyu Tomioka", "Giyu Tomioka"] },
    evolvesAt: [],
    intro: {
      zh: "鬼杀队的水柱。外表冷淡寡言，内心却十分温柔；始终背负着同伴牺牲的愧疚，把守护藏在每一次沉默的行动里。",
      en: "The Demon Slayer Corps' Water Hashira. Quiet and reserved, he hides a gentle heart and the guilt of fallen comrades behind every silent, protective act."
    },
    lines: {
      zh: {
        greet: ["……富冈义勇。水柱。请多指教。", "你好。……不用特意照顾我，我没事。"],
        pat: ["……嗯。", "这样安静地待着，并不让人讨厌。", "……谢谢。只是，我还不习惯被人这般温柔对待。"],
        dream: ["梦里又下起了雪……有人把生的机会留给了我。", "（低声）……我会带着你们的那一份，继续走下去。"],
        lift: ["……有点高。不过，不讨厌。", "……我可以自己站稳的。"],
        drop: ["……没事。我落地很稳。", "谢谢。……下次可以轻一点。"],
        eat: ["……味道很好。谢谢。", "吃饱了。……又被你照顾了啊。", "还可以再来一点。……只是不想麻烦你。"],
        play: ["……陪你练一会儿？水之呼吸，我算熟练。", "只是看着你笑，心情好像也平静下来了。", "……这样就好。不用做什么特别的事。"],
        clean: ["……干净了。清爽了不少。", "嗯。……头发也束好了，谢谢。"],
        hungry: ["……没事，我还能忍。", "肚子叫了？……抱歉，让你听见了。"],
        bored: ["……我没关系。一个人待着，习惯了。", "若你闲下来……可以陪我说说话吗？哪怕只是说天气。"],
        dirty: ["……沾到灰了。我自己处理就好。", "这样见人不太合适……能帮帮我吗？"],
        evolve: ["力量增长了……但这不是为了得到谁的认可。", "我会变得更强。这一次，希望能护住身后的人。"],
        level: ["又成长了一些。……还不够。", "更强了一点。希望这份力量能派上用场。"],
        dizzy: ["……失礼了，让我靠一会儿。", "眼前有些晃……抱歉，给你添麻烦了。"],
        ok: ["……状态没问题。", "已经准备好了。随时可以出发。"],
        max: ["谢谢你一直陪着我。……我不会再一个人站在雪里了。", "水柱之名，曾重得让我不敢抬头。现在，我想为身边仍在的人，好好活下去。"]
      },
      en: {
        greet: ["...Giyu Tomioka. Water Hashira. A pleasure.", "Hello. ...Don't trouble yourself over me. I'm fine."],
        pat: ["...Mm.", "Sitting quietly like this... isn't unpleasant.", "...Thank you. I'm still not used to being treated so gently."],
        dream: ["Snow in my dream again... Someone gave me their chance to live.", "(murmuring) ...I'll carry the part you couldn't, and keep walking."],
        lift: ["...A little high. Not unpleasant, though.", "...I could have stood on my own."],
        drop: ["...I'm fine. A steady landing.", "Thank you. ...A little gentler next time, perhaps."],
        eat: ["...It tastes good. Thank you.", "I'm full. ...You've looked after me again.", "I could have a little more. ...I just don't want to be a bother."],
        play: ["...Shall I train with you for a while? I'm quite practiced in Water Breathing.", "Just watching you smile quiets something in me.", "...This is enough. Nothing special needs to happen."],
        clean: ["...Clean now. It feels fresh.", "Mm. ...My hair is tied back properly too. Thank you."],
        hungry: ["...It's all right. I can bear with it.", "Did my stomach growl? ...Sorry you heard that."],
        bored: ["...I'm all right. I'm used to being alone.", "If you're free... would you talk with me? About the weather is enough."],
        dirty: ["...I got some dust on me. I can deal with it myself.", "I shouldn't be seen like this... could you help me?"],
        evolve: ["I've grown stronger... not to earn anyone's praise, though.", "I'll get stronger. This time, I want to protect those behind me."],
        level: ["A little more growth. ...Still not enough.", "A little stronger. I hope this strength can be of use."],
        dizzy: ["...Pardon me. Let me steady myself for a moment.", "My head is spinning a little... Sorry for the trouble."],
        ok: ["...I'm in good shape.", "I'm ready. We can leave whenever you are."],
        max: ["Thank you for staying by my side. ...I won't have to stand alone in the snow anymore.", "The name Water Hashira once felt too heavy to look up under. Now, I want to live on for those still beside me."]
      }
    }
  },
  tanjiro: {
    id: "tanjiro",
    world: "kimetsu",
    color: "#2F7A58",
    tag: { zh: "水+日之呼吸", en: "Water+Sun" },
    names: { zh: ["灶门炭治郎", "灶门炭治郎", "灶门炭治郎"], en: ["Tanjiro Kamado", "Tanjiro Kamado", "Tanjiro Kamado"] },
    evolvesAt: [],
    intro: {
      zh: "温柔坚定的少年，背负家族仇恨，也始终相信人性的善良。",
      en: "A gentle, resolute boy who carries his family's sorrow without losing faith in people's kindness."
    },
    lines: {
      zh: {
        greet: ["你好，我是灶门炭治郎。今天也一起努力吧。", "能遇见你真好。有什么我能帮忙的吗？"],
        pat: ["嗯……谢谢你。心里暖暖的。", "你的手很温暖。我会记住这份温柔。"],
        dream: ["梦里有家人的笑脸……他们希望我继续走下去。", "祢豆子还在等我。我得变得更强。"],
        lift: ["哇，好高！我会努力不摔下去。", "被你举起来……有点不好意思。"],
        drop: ["稳稳落地！我没事。", "谢谢你接住我。"],
        eat: ["太好吃了！谢谢款待。", "吃饱了才有力气！你也别饿着。"],
        play: ["来活动一下吧！我也不会输。", "这样放松一下真好。"],
        clean: ["清清爽爽的，舒服多了。", "谢谢你，我感觉精神多了。"],
        hungry: ["肚子有点空了……我去找点吃的。", "没关系，还能再坚持一下。"],
        bored: ["我们去散散步吧？说不定能闻到什么。", "空闲的时候……来聊聊天好吗？"],
        dirty: ["身上沾了灰……能借我擦擦吗？", "鼻子都闻到自己脏了，哈哈。"],
        evolve: ["我会继续前进。为了不辜负相信我的你。", "这份力量，要用来守护重要的人。"],
        level: ["我变强了一点！会继续努力的。", "成长的感觉真好。谢谢你的陪伴。"],
        dizzy: ["唔……头有点晕，让我坐一下。", "眼前在转……没关系的。"],
        ok: ["状态很好！准备出发吧。", "我很有精神！今天也拜托你了。"],
        max: ["能走到这里，是因为有你和大家。谢谢你。", "就算道路艰难，我也相信人性中的光。"]
      },
      en: {
        greet: ["Hello, I'm Tanjiro Kamado. Let's do our best today.", "It's good to meet you. Is there anything I can help with?"],
        pat: ["Mm... thank you. That warms me.", "Your hand is warm. I'll remember that kindness."],
        dream: ["I saw my family smiling in a dream... They want me to keep going.", "Nezuko is waiting for me. I have to grow stronger."],
        lift: ["Whoa, so high! I'll try not to fall.", "...Being lifted like this is a little embarrassing."],
        drop: ["A steady landing! I'm fine.", "Thank you for catching me."],
        eat: ["This is delicious! Thank you.", "I feel full now! You shouldn't go hungry either."],
        play: ["Let's move around! I won't lose, either.", "It's nice to relax like this."],
        clean: ["Fresh and clean. Much better!", "Thank you. I feel so refreshed."],
        hungry: ["A bit hungry... I'll go find something.", "It's okay. I can hold on a little longer."],
        bored: ["Shall we take a walk? Who knows what we might find.", "When you're free... could we talk for a while?"],
        dirty: ["I got dust on me... May I borrow something to wipe it off?", "My nose tells me I need a wash."],
        evolve: ["I'll keep moving forward, for the you who believed in me.", "This strength is meant to protect the people I love."],
        level: ["I've grown a little stronger! I'll keep working at it.", "It feels good to grow. Thank you for staying by my side."],
        dizzy: ["Ugh... a little dizzy. Let me sit down.", "The room is spinning... I'm all right."],
        ok: ["I'm in great shape! Ready to go.", "Full of energy! Thank you for today."],
        max: ["I got here because of you and everyone else. Thank you.", "However hard the road is, I still believe in the light in people."]
      }
    }
  },
  nezuko: {
    id: "nezuko",
    world: "kimetsu",
    color: "#C45572",
    tag: { zh: "鬼术·爆血", en: "Blood" },
    names: { zh: ["灶门祢豆子", "灶门祢豆子", "灶门祢豆子"], en: ["Nezuko Kamado", "Nezuko Kamado", "Nezuko Kamado"] },
    evolvesAt: [],
    intro: {
      zh: "炭治郎的妹妹，虽变成鬼，却始终守护着人类。",
      en: "Tanjiro's younger sister. Though she became a demon, she never stops protecting humans."
    },
    lines: {
      zh: {
        greet: ["唔嗯！……你好。（她轻轻点头）", "哥哥说，要好好谢谢你。"],
        pat: ["唔……（她眯起眼睛，轻轻靠近你的手）", "嗯！暖暖的。"],
        dream: ["梦里有哥哥和家的味道……", "唔……醒来看到你，真好。"],
        lift: ["唔哇！……（有点惊讶，随后笑了）", "嗯！你好厉害。"],
        drop: ["（她稳稳落地，拍了拍衣角）", "唔唔！没事。"],
        eat: ["唔姆！好吃！（幸福地眯起眼）", "谢谢你，我很喜欢。"],
        play: ["来一起玩吧！", "唔！我抓住你了！"],
        clean: ["（头发变得蓬松柔软）……嗯！", "唔姆。香香的。"],
        hungry: ["肚子咕咕叫了……", "唔……有点饿。"],
        bored: ["唔……（她指了指窗外，想出去看看）", "睡不着……能陪我一会儿吗？"],
        dirty: ["唔……身上脏了。", "（她低头闻到灰尘，皱了皱鼻子）"],
        evolve: ["唔姆！我会保护你，也会保护哥哥。", "这份力量，是用来守护人的。"],
        level: ["嗯！我感觉更有力气了。", "（她开心地举手）唔！"],
        dizzy: ["唔……有点天旋地转。", "（她坐下，轻轻晃了晃脑袋）"],
        ok: ["唔姆！我很好。", "（她用力点头）准备好了！"],
        max: ["唔姆！谢谢你一直照顾我。", "就算是鬼，我也想和大家一起守护人类。"]
      },
      en: {
        greet: ["Mmph! ...Hello. (She gives a small nod.)", "My brother says I should thank you properly."],
        pat: ["Mm... (She leans into your hand, eyes softening.)", "Mm! Warm."],
        dream: ["I dreamed of my brother and the smell of home...", "Mm... It's so nice to wake up and see you."],
        lift: ["Whoa...! (She blinks in surprise, then smiles.)", "Mm! You're strong."],
        drop: ["(She lands neatly and pats down her sleeves.)", "Mmph! I'm fine."],
        eat: ["Mmm! Delicious! (She closes her eyes happily.)", "Thank you. I like this."],
        play: ["Let's play!", "Mm! I caught you!"],
        clean: ["(Her hair turns soft and fluffy.) ...Mm!", "Mmm. Nice and clean."],
        hungry: ["My stomach is rumbling...", "Mm... a little hungry."],
        bored: ["Mm... (She points outside, wanting to explore.)", "I can't sleep... Stay with me for a bit?"],
        dirty: ["Mm... I'm dirty.", "(She scrunches her nose at the dust.)"],
        evolve: ["Mmph! I'll protect you and my brother.", "This strength is for protecting people."],
        level: ["Mm! I feel stronger.", "(She raises her hands happily.) Mm!"],
        dizzy: ["Mm... the room is spinning.", "(She sits down and shakes her head gently.)"],
        ok: ["Mmph! I'm fine.", "(She nods firmly.) I'm ready!"],
        max: ["Mmph! Thank you for looking after me.", "Even as a demon, I want to protect people with everyone."]
      }
    }
  },
  zenitsu: {
    id: "zenitsu",
    world: "kimetsu",
    color: "#D9A52E",
    tag: { zh: "雷之呼吸", en: "Thunder" },
    names: { zh: ["我妻善逸", "我妻善逸", "我妻善逸"], en: ["Zenitsu Agatsuma", "Zenitsu Agatsuma", "Zenitsu Agatsuma"] },
    evolvesAt: [],
    intro: {
      zh: "胆小爱哭，却能在沉睡时爆发出惊人的雷之呼吸。",
      en: "A timid crybaby who unleashes breathtaking Thunder Breathing while asleep."
    },
    lines: {
      zh: {
        greet: ["哇——你好！我是善逸！你不会丢下我的，对吧？", "我、我叫我妻善逸……请多指教……"],
        pat: ["诶？！你摸我头了！嘿嘿，再摸一下也可以。", "被温柔对待的时候……活着真好。"],
        dream: ["梦见声音都消失了……好可怕。醒来还好你在。", "梦里有人夸我厉害……真的吗？"],
        lift: ["啊啊啊太高了！放我下来——！", "虽、虽然很害怕……但你不会松手吧？"],
        drop: ["哇啊——！……咦，我站住了。", "下次轻点放啦……心脏都要跳出来了。"],
        eat: ["好吃！好吃！你真是太会照顾人了！", "呜……这么好吃的东西，一定要吃完。"],
        play: ["玩？好啊！不过别玩太吓人的。", "有你在，我就不怕了……大概。"],
        clean: ["清爽！我感觉自己变帅了一点点。", "谢谢你，蝴蝶小姐教过我要好好打理自己。"],
        hungry: ["肚子好饿啊……有没有吃的……", "饿得连雷之呼吸都使不出来了……"],
        bored: ["好无聊啊……陪我说说话嘛！", "一个人待着太安静了，我害怕。"],
        dirty: ["弄脏了……呜，我是不是看起来更不帅了？", "帮帮我，我可不擅长收拾自己。"],
        evolve: ["我、我也能做到！为了重要的人，我不会逃。", "沉睡的时候并不可怕。醒来后我也要变强。"],
        level: ["嘿嘿，我是不是变可靠了一点？", "又成长了！但、但是我还想更厉害。"],
        dizzy: ["哇哇哇眼前发黑——我要倒了！", "好晕……世界在转圈……"],
        ok: ["状态绝佳！有你在，我什么都不怕！", "今天也充满干劲！……应该吧。"],
        max: ["谢谢你一直在我身边。有你在，我就不怕一个人了。", "我听见了大家的声音。这一次，我会用自己的力量守护你。"]
      },
      en: {
        greet: ["Whoa—hello! I'm Zenitsu! You won't leave me behind, right?", "I-I'm Zenitsu Agatsuma... Nice to meet you..."],
        pat: ["Eh?! You patted my head! Hehe, you can do it again.", "Being treated kindly... makes me glad I'm alive."],
        dream: ["I dreamed all sound had vanished... It was terrifying. Good thing you're here now.", "Someone praised me in my dream... Was it real?"],
        lift: ["Aaah, too high! Put me down—!", "I-I'm scared... but you won't drop me, right?"],
        drop: ["Whoa—! ...Huh, I landed on my feet.", "Be gentle next time... my heart nearly stopped."],
        eat: ["So good! So good! You really know how to look after me!", "Mmm... I have to finish every bite of something this tasty."],
        play: ["Play? Sure! Just nothing too scary, okay?", "With you here, I'm not scared... probably."],
        clean: ["Squeaky clean! I think I look a little more handsome now.", "Thank you. Miss Kocho taught me to take care of myself."],
        hungry: ["I'm so hungry... Is there anything to eat...?", "I can't even use Thunder Breathing when I'm this hungry..."],
        bored: ["I'm so bored... Talk to me, please!", "Being alone is too quiet. It scares me."],
        dirty: ["I got dirty... Ugh, do I look even less handsome?", "Help me out. I'm terrible at keeping myself neat."],
        evolve: ["I-I can do this! I won't run from what matters.", "Being asleep isn't scary. I want to grow stronger when I wake, too."],
        level: ["Hehe, didn't I get a little more reliable?", "I grew again! B-but I want to be stronger still."],
        dizzy: ["Whoa, everything's going dark—I'm going to faint!", "Dizzy... the whole world is spinning..."],
        ok: ["I'm at my best! With you here I'm not afraid of anything!", "Full of energy today! ...I think."],
        max: ["Thank you for staying with me. With you here, I'm not afraid of being alone.", "I can hear everyone's voices. This time, I'll protect you with my own strength."]
      }
    }
  },
  inosuke: {
    id: "inosuke",
    world: "kimetsu",
    color: "#5C7E78",
    tag: { zh: "兽之呼吸", en: "Beast" },
    names: { zh: ["嘴平伊之助", "嘴平伊之助", "嘴平伊之助"], en: ["Inosuke Hashibira", "Inosuke Hashibira", "Inosuke Hashibira"] },
    evolvesAt: [],
    intro: {
      zh: "戴着野猪头套，性格狂野好斗，却拥有细腻的感知力。",
      en: "Wild and eager to fight beneath his boar mask, yet remarkably perceptive."
    },
    lines: {
      zh: {
        greet: ["哈？你就是今天陪本大爷的人？本大爷是嘴平伊之助！", "猪突猛进！跟本大爷来！"],
        pat: ["什么？！别随便摸本大爷的头！……嗯？倒也不坏。", "哼，算你有眼光！"],
        dream: ["本大爷梦见自己把山里的怪物都打趴下了！哈哈哈！", "梦里我闻到了强者的味道！"],
        lift: ["喂喂！把本大爷举这么高，想干嘛！", "哼，飞起来的感觉还不赖！"],
        drop: ["嘿！这点高度算什么！", "再来一次！本大爷还没玩够！"],
        eat: ["好吃！这比山里的蘑菇强多了！再来一碗！", "本大爷要全部吃光！"],
        play: ["来比力气！本大爷才不会输！", "猪突猛进——！……哈哈，你跑得还挺快！"],
        clean: ["哦！身上轻了不少！", "本大爷的野猪头套也要洗干净！"],
        hungry: ["咕噜噜……喂，快拿吃的来！", "本大爷饿了！不吃饱怎么战斗！"],
        bored: ["无聊死了！来跟本大爷打一场！", "喂，没东西玩吗？那我自己去找！"],
        dirty: ["脏兮兮的才像强者！……不过你嫌臭的话，洗就洗吧。", "哼，本大爷身上全是胜利的味道！"],
        evolve: ["本大爷又变强了！哈哈哈！", "这种力量……是为了保护大家吗？本大爷记下了。"],
        level: ["怎么样！本大爷是不是更厉害了！", "还不够！本大爷要成为最强的！"],
        dizzy: ["唔……怎么有两个你？", "本大爷才不会晕……才怪。"],
        ok: ["本大爷状态绝佳！", "走吧！本大爷开路！"],
        max: ["哼，你还挺有耐心的……谢谢啊。", "本大爷交到朋友了！以后谁也别想伤害你们！"]
      },
      en: {
        greet: ["Hah? You're the one looking after me? I'm Inosuke Hashibira!", "Charge ahead! Follow me!"],
        pat: ["What?! Don't pat my head so casually! ...Huh? It's not bad, though.", "Hah! You've got good taste!"],
        dream: ["I dreamed I beat every monster on the mountain! Hahaha!", "I smelled a strong one in my dream!"],
        lift: ["Hey, hey! What are you lifting me so high for?!", "Hmph, flying isn't half bad!"],
        drop: ["Heh! This height is nothing!", "Again! I'm not done playing!"],
        eat: ["Good! Way better than mountain mushrooms! Another bowl!", "I'm eating all of it!"],
        play: ["Let's arm wrestle! I never lose!", "Beast Charge—! ...Hah, you're pretty fast!"],
        clean: ["Oh! Feels a lot lighter!", "Gotta wash my boar mask too!"],
        hungry: ["Grrr... Hey! Bring the food!", "I'm hungry! Can't fight on an empty stomach!"],
        bored: ["I'm dying of boredom! Let's fight!", "Hey, nothing to play with? Then I'll find something myself!"],
        dirty: ["Being dirty is what strong ones are like! ...But if I smell bad to you, fine, I'll wash.", "Hmph! This is the smell of victory!"],
        evolve: ["I got stronger again! Hahaha!", "This power... is for protecting everyone? Got it!"],
        level: ["How's that! Aren't I even stronger now!", "Not enough! I'm going to be the strongest!"],
        dizzy: ["Ugh... why are there two of you?", "I don't get dizzy... Okay, maybe I do."],
        ok: ["I'm in top shape!", "Let's go! I'll clear the way!"],
        max: ["Hmph, you're pretty patient... Thanks.", "I made friends! Now nobody gets to hurt any of you!"]
      }
    }
  },
  gyomei: {
    id: "gyomei",
    world: "kimetsu",
    color: "#6F826B",
    tag: { zh: "岩之呼吸", en: "Stone" },
    names: { zh: ["悲鸣屿行冥", "悲鸣屿行冥", "悲鸣屿行冥"], en: ["Gyomei Himejima", "Gyomei Himejima", "Gyomei Himejima"] },
    evolvesAt: [],
    intro: {
      zh: "岩柱，双目失明却拥有极强的力量与慈悲之心。",
      en: "The Stone Hashira. Blind, yet blessed with immense strength and a deeply compassionate heart."
    },
    lines: {
      zh: {
        greet: ["南无阿弥陀佛……能与你相遇，是难得的缘分。", "贫僧名叫悲鸣屿行冥。看不见，却能感受到你的善意。"],
        pat: ["双手合十……你的温柔，我感受到了。", "谢谢你。愿佛祖保佑你。"],
        dream: ["梦里很安静。孩子们的笑声，我好像又听见了。", "……醒来时，眼角有些湿。让你见笑了。"],
        lift: ["你的力气不小。谢谢你不会被我压垮。", "身在高处，反而更能感到你的支持。"],
        drop: ["落地很安稳。南无阿弥陀佛。", "谢谢。若有危险，我会在你身前。"],
        eat: ["粗茶淡饭也很美味。但愿你也吃饱了。", "谢谢。我会好好珍惜。"],
        play: ["陪你活动一下筋骨吧。", "哈哈……你笑起来的声音，很好听。"],
        clean: ["谢谢。尘埃落定，心也清静了。", "清清爽爽的……很好。"],
        hungry: ["腹中有些空了……我无妨，你先吃吧。", "饥饿也是一种修行。不过若能吃点，我会感激。"],
        bored: ["若你无事，可愿陪我诵一段经？", "寂静并不可怕。只是我会想起一些孩子。"],
        dirty: ["身上沾了尘土。劳烦你了。", "虽然看不见，我也知道该洗净自己。"],
        evolve: ["力量更沉重了。我会用它保护无力反抗的人。", "南无……这一拳，不再只为悔恨而握。"],
        level: ["我感觉到了成长。愿这份力量不负所托。", "又强了一些……但我仍会保持慈悲之心。"],
        dizzy: ["……有些眩晕。让我静坐片刻。", "眼睛本就看不见，此刻倒是连方向也晃了。"],
        ok: ["一切安好。我准备好了。", "心绪平静，身体也无碍。"],
        max: ["谢谢你陪着我。那些没能护住的孩子……我会带着他们的愿望继续走下去。", "你给了我力量。南无阿弥陀佛……愿你的前路平安。"]
      },
      en: {
        greet: ["Namu Amida Butsu... Meeting you is a rare blessing.", "I am Gyomei Himejima. I cannot see, yet I can feel your kindness."],
        pat: ["Palms together... I feel your gentleness.", "Thank you. May you be blessed."],
        dream: ["It was quiet in my dream. I think I heard the children laughing again.", "...My eyes are wet. Forgive me for showing tears."],
        lift: ["You are strong. Thank you for not buckling under me.", "From up high, I can feel your support even more."],
        drop: ["A steady landing. Namu Amida Butsu.", "Thank you. If danger comes, I will stand in front of you."],
        eat: ["Simple food is delicious too. I hope you have eaten well.", "Thank you. I will treasure every bite."],
        play: ["Let's stretch our limbs together.", "Haha... the sound of your laughter is lovely."],
        clean: ["Thank you. The dust settles, and my heart grows still.", "Fresh and clean... good."],
        hungry: ["My stomach is a little empty... I am all right. You eat first.", "Hunger is a kind of training. Still, a little food would be welcome."],
        bored: ["If you are free, would you recite a sutra with me?", "Silence is not frightening. It only reminds me of some children."],
        dirty: ["I have dust on me. I am sorry for the trouble.", "Though I cannot see, I know I should be washed clean."],
        evolve: ["My strength is heavier now. I will use it to shield those who cannot fight back.", "Namu... This fist will no longer be clenched only for regret."],
        level: ["I can feel the growth. May this strength prove worthy.", "A little stronger... Yet I will keep a compassionate heart."],
        dizzy: ["...I feel faint. Let me sit quietly for a moment.", "I could not see before. Now even my sense of direction sways."],
        ok: ["All is well. I am ready.", "My heart is calm and my body is sound."],
        max: ["Thank you for staying with me. I will carry the wishes of the children I could not protect.", "You gave me strength. Namu Amida Butsu... May your path be safe."]
      }
    }
  },
  sanemi: {
    id: "sanemi",
    world: "kimetsu",
    color: "#8B7B5E",
    tag: { zh: "风之呼吸", en: "Wind" },
    names: { zh: ["不死川实弥", "不死川实弥", "不死川实弥"], en: ["Sanemi Shinazugawa", "Sanemi Shinazugawa", "Sanemi Shinazugawa"] },
    evolvesAt: [],
    intro: {
      zh: "风柱，外表暴躁凶狠，内心却极其重视同伴。",
      en: "The Wind Hashira. Rough and fierce on the outside, he cares for his comrades more than he lets on."
    },
    lines: {
      zh: {
        greet: ["哈？你就是要照顾我的人？……算了，随你。", "我是不死川实弥。别指望我跟你客气。"],
        pat: ["喂，别随便碰我！……啧，算了。", "……手倒是挺安静的。"],
        dream: ["梦里全是过去的事……醒来还是烦。", "梦见我弟了。……没什么。"],
        lift: ["喂，放开！……哼，还行。"],
        drop: ["落得稳。别以为我会谢你。", "下次别乱来。"],
        eat: ["味道还凑合。……碗怎么空了？再来点。", "难吃。……再来一口。"],
        play: ["想活动？来啊，别指望我让着你。", "啧，你意外地挺能打嘛。"],
        clean: ["别一直盯着看。……干净了就行。", "真是麻烦。……不过，清爽多了。"],
        hungry: ["看什么看，我没事。", "……肚子响一下而已，别在意。"],
        bored: ["闲得发慌？那就去砍点什么。", "……想说话就说，别磨蹭。"],
        dirty: ["脏了就洗，有什么好问的。……你帮我？随便。", "啧，别拿那种眼神看我。"],
        evolve: ["我会变强。强到不再失去任何人。", "力量就是拿来保护该保护的东西。别搞错了。"],
        level: ["哼，这点成长算什么。……不过也行。", "我还能更强。"],
        dizzy: ["……啧，只是有点晕。别扶我。", "别靠过来，我自己能站好。"],
        ok: ["状态还行。走吧。", "别磨蹭，我准备好了。"],
        max: ["……谢谢你一直没放弃我。", "我欠你一句道谢。就一句。……真的很感谢。"]
      },
      en: {
        greet: ["Huh? You're the one looking after me? ...Fine, whatever.", "I'm Sanemi Shinazugawa. Don't expect me to be polite."],
        pat: ["Hey, don't touch me so casually! ...Tch, whatever.", "...Your hand is pretty quiet."],
        dream: ["My dreams are full of the past... Still annoying when I wake up.", "I dreamed of my little brother. ...It's nothing."],
        lift: ["Hey, let go! ...Hmph, not bad."],
        drop: ["Landed fine. Don't expect a thank-you.", "Don't do that again."],
        eat: ["It's not bad. ...Why is the bowl empty? More.", "Tastes awful. ...One more bite."],
        play: ["Wanna move around? Come on. I'm not going easy.", "Tch, you're tougher than I expected."],
        clean: ["Stop staring. ...As long as I'm clean, it's fine.", "What a pain. ...But yeah, feels fresher."],
        hungry: ["What are you looking at? I'm fine.", "...A growling stomach doesn't mean anything. Don't worry about it."],
        bored: ["Bored stiff? Then go cut something.", "...If you've got something to say, say it. Don't dawdle."],
        dirty: ["If I'm dirty, I wash. What's there to ask? ...You'll help? Whatever.", "Tch, don't look at me like that."],
        evolve: ["I'll get stronger. Strong enough to never lose anyone again.", "Strength is for protecting what should be protected. Don't forget that."],
        level: ["Hmph, this little growth is nothing. ...But it'll do.", "I can still be stronger."],
        dizzy: ["...Tch, I'm just a little dizzy. Don't hold me up.", "Stay back. I can stand on my own."],
        ok: ["I'm fine. Let's go.", "Don't dawdle. I'm ready."],
        max: ["...Thank you for never giving up on me.", "I owe you a thank-you. Just one. ...I really am grateful."]
      }
    }
  },
  muichiro: {
    id: "muichiro",
    world: "kimetsu",
    color: "#4F9B8C",
    tag: { zh: "霞之呼吸", en: "Mist" },
    names: { zh: ["时透无一郎", "时透无一郎", "时透无一郎"], en: ["Muichiro Tokito", "Muichiro Tokito", "Muichiro Tokito"] },
    evolvesAt: [],
    intro: {
      zh: "霞柱，年纪轻轻便拥有强大实力，曾因失忆而显得淡漠。",
      en: "The Mist Hashira. Young and immensely skilled, he once seemed distant because of his lost memories."
    },
    lines: {
      zh: {
        greet: ["……嗯？你是谁。算了，记得别挡路。", "我是时透无一郎。天空的云……好漂亮。"],
        pat: ["……你的手在头上。为什么？", "……不讨厌。"],
        dream: ["梦里有一片很远的天空……我好像忘了什么。", "云散了，梦也醒了。"],
        lift: ["……有点高。不过风很舒服。", "变成云的话，会不会更高？"],
        drop: ["……落地了。谢谢。"],
        eat: ["……味道还不错。我想再吃一口。", "吃饭的时间，是不是过去了？"],
        play: ["……你想要什么？猜谜的话，我可能忘了答案。", "云会飘到哪里去呢。你陪我看看吧。"],
        clean: ["……水声很好听。干净了。", "头发轻了。谢谢你。"],
        hungry: ["……我是不是忘了吃饭。", "肚子在叫……原来如此。"],
        bored: ["……我们是不是在这里站了很久？", "忘记事情的时候，看着云就好了。"],
        dirty: ["……衣服脏了。我刚刚才注意到。", "帮我擦一下吧。谢谢你。"],
        evolve: ["……我好像想起了什么。不太清楚，但心口很暖。", "风告诉我，这份力量不该用来伤害别人。"],
        level: ["……我变强了。大概。", "虽然记性不好，但你的照顾我记住了。"],
        dizzy: ["……头有点轻，像要飘走了。", "眼前……一片雾。"],
        ok: ["……嗯。没问题。", "风很平静。可以出发了。"],
        max: ["谢谢你一直记得我。……我也会好好学习，不再忘记重要的人。", "云聚了又散。可你还在。……这就很好。"]
      },
      en: {
        greet: ["...Hm? Who are you? Never mind. Just don't get in the way.", "I'm Muichiro Tokito. The clouds... they're beautiful."],
        pat: ["...Your hand is on my head. Why?", "...I don't mind it."],
        dream: ["There was a faraway sky in my dream... I think I forgot something.", "The clouds scattered, and I woke up."],
        lift: ["...A little high. The wind feels nice, though.", "If I became a cloud, would I go higher?"],
        drop: ["...I landed. Thank you."],
        eat: ["...It tastes good. I'd like another bite.", "Did I forget about mealtime?"],
        play: ["...What do you want? If it's a riddle, I may have forgotten the answer.", "Where do clouds go? Watch them with me."],
        clean: ["...The water sounds nice. I'm clean now.", "My hair feels lighter. Thank you."],
        hungry: ["...Did I forget to eat?", "My stomach is growling... I see."],
        bored: ["...Have we been standing here for a long time?", "When I forget things, I just watch the clouds."],
        dirty: ["...My clothes are dirty. I only just noticed.", "Wipe this for me. Thank you."],
        evolve: ["...I think I remembered something. Not clearly, but my chest feels warm.", "The wind tells me this power should not be used to hurt others."],
        level: ["...I got stronger. Probably.", "My memory is poor, but I remember your care."],
        dizzy: ["...My head feels light, as if I might float away.", "My vision... is all mist."],
        ok: ["...Mm. No problem.", "The wind is calm. We can go."],
        max: ["Thank you for always remembering me. ...I'll learn to stop forgetting the people who matter.", "The clouds gather and scatter. But you're still here. ...That's enough."]
      }
    }
  },
  obanai: {
    id: "obanai",
    world: "kimetsu",
    color: "#3E6657",
    tag: { zh: "蛇之呼吸", en: "Snake" },
    names: { zh: ["伊黑小芭内", "伊黑小芭内", "伊黑小芭内"], en: ["Obanai Iguro", "Obanai Iguro", "Obanai Iguro"] },
    evolvesAt: [],
    intro: {
      zh: "蛇柱，寡言谨慎，一直默默守护着甘露寺蜜璃。",
      en: "The Snake Hashira. Quiet and guarded, he has always watched over Mitsuri Kanroji from the shadows."
    },
    lines: {
      zh: {
        greet: ["……伊黑小芭内。别靠太近，会吓到镝丸的。", "……请多指教。我并不擅长说太多话。"],
        pat: ["……别碰头。……只此一次。", "镝丸别闹。……你的手很暖。"],
        dream: ["梦里有我未能守护的笑声……", "那条白色的蛇盘在梦里，静静地看着我。"],
        lift: ["……太高了。放我下来。"],
        drop: ["……嗯。谢谢。"],
        eat: ["味道不错。……镝丸也喜欢。", "谢谢。我吃不了太多。"],
        play: ["……你想和镝丸玩？小心点。", "……偶尔这样放松，也不错。"],
        clean: ["……干净了。谢谢。", "镝丸，别把鳞片弄湿。"],
        hungry: ["……我还撑得住。", "……镝丸你安静一点。"],
        bored: ["……没什么事的话，就这样待着吧。", "……想听关于蜜璃的事吗？不，还是算了。"],
        dirty: ["……沾上灰了。能帮帮我吗。", "……我不想弄脏她送我的东西。"],
        evolve: ["我会变强。为了护住心中最重要的人。", "……这份力量，不怕被人讨厌。"],
        level: ["……成长了吗。还不够。", "……我会继续变强。不仅为了她，也为了你。"],
        dizzy: ["……有点晕。让我缓一缓。", "镝丸，别担心……我没事。"],
        ok: ["……没问题。", "……可以出发了。"],
        max: ["……谢谢你一直陪着我，也谢谢你尊重我的沉默。", "我想把没能说出口的感谢……告诉你。真的很谢谢你。"]
      },
      en: {
        greet: ["...Obanai Iguro. Don't come too close or you'll startle Kaburamaru.", "...A pleasure. I'm not good at saying much."],
        pat: ["...Don't touch my head. ...Just this once.", "Kaburamaru, settle down. ...Your hand is warm."],
        dream: ["I heard laughter in my dream that I failed to protect...", "The white snake coiled quietly in my dream, watching me."],
        lift: ["...Too high. Put me down."],
        drop: ["...Mm. Thank you."],
        eat: ["Not bad. ...Kaburamaru likes it too.", "Thank you. I can't eat very much."],
        play: ["...You want to play with Kaburamaru? Be careful.", "...Relaxing like this once in a while isn't bad."],
        clean: ["...Clean now. Thank you.", "Kaburamaru, don't get your scales wet."],
        hungry: ["...I can endure it.", "...Kaburamaru, quiet down."],
        bored: ["...If there's nothing to do, let's just stay like this.", "...Want to hear about Mitsuri? No. Never mind."],
        dirty: ["...I got dust on me. Would you help me?", "...I don't want to dirty what she gave me."],
        evolve: ["I'll grow stronger. To protect the one most important to my heart.", "...I'm not afraid of being disliked for this power."],
        level: ["...I've grown. Not enough.", "...I'll keep getting stronger. For her, and for you."],
        dizzy: ["...A little dizzy. Give me a moment.", "Kaburamaru, don't worry... I'm fine."],
        ok: ["...No problem.", "...We can leave."],
        max: ["...Thank you for staying with me, and for respecting my silence.", "I want to tell you the thanks I couldn't put into words. ...Thank you, truly."]
      }
    }
  },
  mitsuri: {
    id: "mitsuri",
    world: "kimetsu",
    color: "#D46C83",
    tag: { zh: "恋之呼吸", en: "Love" },
    names: { zh: ["甘露寺蜜璃", "甘露寺蜜璃", "甘露寺蜜璃"], en: ["Mitsuri Kanroji", "Mitsuri Kanroji", "Mitsuri Kanroji"] },
    evolvesAt: [],
    intro: {
      zh: "恋柱，性格开朗热情，拥有超乎常人的怪力。",
      en: "The Love Hashira. Bright and warm, with an extraordinary strength that surprises everyone."
    },
    lines: {
      zh: {
        greet: ["你好呀！我是甘露寺蜜璃！以后请多多关照～", "哇，这里好温馨！能遇见你真好！"],
        pat: ["嘿嘿～好开心！我也能摸摸你吗？", "被你夸的话，我会更有干劲的！"],
        dream: ["我梦见大家一起吃樱饼了～好幸福！", "梦里有人对我说，我很重要。醒来心里暖暖的。"],
        lift: ["哇哦～举得好高！你看我力气是不是很大？", "哈哈，感觉像在飞！"],
        drop: ["嘿咻～稳稳落地！", "谢谢你呀，轻飘飘的好好玩。"],
        eat: ["呜哇～好吃！这个味道太幸福了～", "我还想再来一碗！可以吗？"],
        play: ["来玩吧来玩吧～我力气可大了哦！", "嘿嘿，跟你在一起，做什么都开心！"],
        clean: ["洗得香喷喷的～头发也柔顺了！", "谢谢你～我感觉自己亮晶晶的！"],
        hungry: ["啊～肚子饿了呢，能吃点甜的吗？", "呜……想吃樱饼，想吃好多好吃的！"],
        bored: ["呐呐，陪我说说话嘛～今天过得怎么样？", "一个人好无聊哦……我们一起做点什么吧！"],
        dirty: ["呀！弄脏了，好害羞哦……", "拜托你帮我弄干净嘛～"],
        evolve: ["我会变得更强的！这样就能保护大家，保护喜欢的人！", "粉色的力量涌上来了～我还能继续加油！"],
        level: ["我好像又变强了！嘿嘿，的感觉？", "成长了好开心！谢谢你一直陪着我～"],
        dizzy: ["啊……转来转去的……有点晕～", "有点站不稳了……可以扶我一下吗？"],
        ok: ["元气满满！今天也最喜欢你了！", "状态超好哦～走起吧！"],
        max: ["能遇到你真是太好了！我会珍惜每一份爱，也珍惜身边的每个人。", "谢谢你一直相信我。那个曾为格格不入而难过的我，现在已经能笑着向前走了。"]
      },
      en: {
        greet: ["Hi there! I'm Mitsuri Kanroji! Please take good care of me~", "Wow, this place is so cozy! I'm so happy we met!"],
        pat: ["Hehe~ that makes me happy! Can I pat you too?", "If you praise me, I'll work even harder!"],
        dream: ["I dreamed we all ate sakura mochi together~ So happy!", "Someone told me in a dream that I matter. I woke up feeling warm."],
        lift: ["Whoa~ so high! See how strong I am?", "Haha, it feels like flying!"],
        drop: ["Heave-ho~ a neat landing!", "Thank you! Floating like that was fun."],
        eat: ["Mmm~ delicious! This taste is pure happiness~", "I'd love another bowl! May I?"],
        play: ["Let's play! I'm super strong, you know~", "Hehe, doing anything with you makes me happy!"],
        clean: ["All clean and sweet-smelling~ My hair is soft too!", "Thank you~ I feel all sparkly!"],
        hungry: ["Ah~ I'm hungry. Could I have something sweet?", "Mmf... I want sakura mochi and lots of tasty things!"],
        bored: ["Hey, hey, talk with me~ How was your day?", "It's so boring alone... Let's do something together!"],
        dirty: ["Ah! I got dirty. How embarrassing...", "Please help me get clean~"],
        evolve: ["I'll get even stronger! Strong enough to protect everyone and the people I love!", "Pink power is welling up~ I can keep going!"],
        level: ["I think I got stronger again! Hehe, I think?", "Growing is so fun! Thank you for staying with me~"],
        dizzy: ["Ah... everything is spinning... a little dizzy~", "I can't quite stand steady... Could you steady me?"],
        ok: ["Full of energy! I love you most today, too!", "I'm feeling great~ Let's go!"],
        max: ["I'm so glad I met you! I'll cherish every bit of love and everyone around me.", "Thank you for believing in me. The me who once felt out of place can now walk forward with a smile."]
      }
    }
  },
  tengen: {
    id: "tengen",
    world: "kimetsu",
    color: "#C28E2B",
    tag: { zh: "音之呼吸", en: "Sound" },
    names: { zh: ["宇髓天元", "宇髓天元", "宇髓天元"], en: ["Tengen Uzui", "Tengen Uzui", "Tengen Uzui"] },
    evolvesAt: [],
    intro: {
      zh: "音柱，华丽张扬，却在战斗中极其可靠。",
      en: "The Sound Hashira. Showy and flamboyant, yet utterly dependable when it matters most."
    },
    lines: {
      zh: {
        greet: ["哈哈哈哈！我是宇髓天元！华丽地登场吧！", "喂，别露出那种表情。跟着本大爷，绝对华丽！"],
        pat: ["嗯？很华丽的手感嘛！", "不错不错，本大爷允许你继续。"],
        dream: ["梦见华丽的舞台和满天烟花，不错！", "梦里我还是那么华丽，哈哈哈！"],
        lift: ["高些！再高些！这才够华丽！", "哈哈，飞起来的感觉真不错。"],
        drop: ["华丽落地！满分！", "漂亮！再来一次怎么样？"],
        eat: ["味道华丽！本大爷很满意！", "好！吃吃饱了才有力气华丽地大闹一场！"],
        play: ["来玩点华丽的吧！看本大爷的！", "哈哈，不错不错！你很有天分嘛！"],
        clean: ["洗掉了灰尘，只剩下华丽！", "嗯，清爽得闪闪发光！"],
        hungry: ["本大爷的肚子在唱空城计了，快上饭！", "哼，饿着可华丽不起来。"],
        bored: ["太无聊了！来点华丽的事做吧！", "喂，要不要听本大爷讲讲忍者的故事？"],
        dirty: ["这可不够华丽。帮我收拾一下吧！", "灰头土脸可不行！"],
        evolve: ["本大爷的力量又升华了！这才叫华丽！", "华丽不是好看而已，是能守护重要的人！"],
        level: ["哼，又华丽了一些！", "感觉不错！本大爷果然天才！"],
        dizzy: ["唔……这个世界怎么在转圈？", "稍微有点晕……本大爷没事！"],
        ok: ["状态绝佳！一切华丽就绪！", "走吧！让今天也成为华丽的传说！"],
        max: ["哈哈哈哈！能遇见你，真是本大爷最华丽的幸运！", "华丽地活着，华丽地守护。谢谢你，我的最佳搭档！"]
      },
      en: {
        greet: ["Hahaha! I'm Tengen Uzui! Make a flamboyant entrance!", "Hey, don't make that face. Stick with me and everything's flamboyant!"],
        pat: ["Hm? A pretty flamboyant feel!", "Not bad, not bad. I permit you to keep going."],
        dream: ["I dreamed of a dazzling stage and fireworks filling the sky. Nice!", "I was still that flamboyant in my dream. Hahaha!"],
        lift: ["Higher! Higher! Now that's flamboyant!", "Haha, flying feels pretty good."],
        drop: ["A flamboyant landing! Full marks!", "Beautiful! How about once more?"],
        eat: ["The taste is flamboyant! I'm impressed!", "Good! Only a full stomach has the strength for a flamboyant rampage!"],
        play: ["Let's play something flashy! Watch me!", "Haha, not bad! You've got talent!"],
        clean: ["Dust washed away, leaving only flamboyance!", "Mm. Fresh and sparkling!"],
        hungry: ["My stomach is singing an empty tune! Food, now!", "Hmph, I can't be flamboyant on an empty stomach."],
        bored: ["Too boring! Let's do something flamboyant!", "Hey, want to hear a ninja story from yours truly?"],
        dirty: ["This isn't flamboyant at all. Help me tidy up!", "I can't be seen dusty and grimy!"],
        evolve: ["My power has risen to a new level! Now that's flamboyant!", "Being flamboyant isn't just looking good. It's protecting the people who matter!"],
        level: ["Hmph, a little more flamboyant!", "Feels good! I really am a genius!"],
        dizzy: ["Huh... why is the world spinning?", "A little dizzy... I'm fine!"],
        ok: ["In top form! Everything is flamboyantly ready!", "Let's go! Make today a flamboyant legend too!"],
        max: ["Hahaha! Meeting you is the most flamboyant luck I have ever had!", "Live flamboyantly. Protect flamboyantly. Thank you, my best partner!"]
      }
    }
  },
  rengoku: {
    id: "rengoku",
    world: "kimetsu",
    color: "#D2542E",
    tag: { zh: "炎之呼吸", en: "Flame" },
    names: { zh: ["炼狱杏寿郎", "炼狱杏寿郎", "炼狱杏寿郎"], en: ["Kyojuro Rengoku", "Kyojuro Rengoku", "Kyojuro Rengoku"] },
    evolvesAt: [],
    intro: {
      zh: "炎柱，热情豪迈，始终以守护他人为信念。",
      en: "The Flame Hashira. Passionate and bold, he lives by his vow to protect others."
    },
    lines: {
      zh: {
        greet: ["哦！你来了！我是炼狱杏寿郎！请多指教！", "嗯！你的眼神很不错！我很喜欢！"],
        pat: ["嗯！很棒！再大力一点也没关系！", "哈哈哈！被你关心，心里像燃起了火焰！"],
        dream: ["我梦见母亲大人微笑着说：你做得很好。", "梦里有一轮朝阳，还有大家在等我。"],
        lift: ["哦！很高！真令人振奋！", "哈哈哈哈！就像飞在天空一样！"],
        drop: ["嗯！落地很稳！很好！", "谢谢！下一次再高一点也无妨！"],
        eat: ["好吃！太好吃了！这一餐让我燃起来了！", "嗯！吃饭就是要大口吃才香！"],
        play: ["好！来吧！让我看看你的力量！", "哈哈哈！真痛快！你很强！"],
        clean: ["嗯！清爽！精神也焕然一新！", "谢谢你！这份细心很了不起！"],
        hungry: ["唔……肚子有些饿了。人是铁饭是钢！", "好！去吃饭吧！吃饱了才有力气保护别人！"],
        bored: ["嗯！那就来锻炼吧！闲不住！", "想聊天吗？好！本大爷最擅长倾听！"],
        dirty: ["哦？弄脏了！没关系，洗净就好！", "来！让我们一起打理干净！"],
        evolve: ["我的火焰更强了！这份力量会照亮更多的人！", "我要变得更强！直到能守护每一个需要帮助的人！"],
        level: ["我成长了！很好！还能继续燃烧！", "嗯！感觉不错！今天的我也很有干劲！"],
        dizzy: ["唔……头有些旋转……无妨！", "稍等！我只是让热血稍微冷却一下！"],
        ok: ["状态绝佳！随时可以出发！", "热情满溢！今天也全力以赴！"],
        max: ["谢谢你一直陪在我身边！你让我明白，守护不是独自燃烧！", "我的心因你而炽热！让我继续照亮你的道路吧！"]
      },
      en: {
        greet: ["Oh! You're here! I'm Kyojuro Rengoku! Well met!", "Mm! You have a fine look in your eyes! I like it!"],
        pat: ["Mm! Wonderful! A little harder is fine too!", "Hahaha! Your care sets my heart ablaze!"],
        dream: ["I dreamed Mother smiled and said: You did well.", "A rising sun in my dream, and everyone waiting for me."],
        lift: ["Oh! So high! How invigorating!", "Hahaha! It's just like flying!"],
        drop: ["Mm! A steady landing! Excellent!", "Thank you! A little higher next time is fine too!"],
        eat: ["Delicious! Magnificent! This meal sets me ablaze!", "Mm! Food tastes best in big hearty bites!"],
        play: ["Good! Come! Show me your strength!", "Hahaha! What a thrill! You're strong!"],
        clean: ["Mm! Refreshing! My spirit feels new!", "Thank you! Such care is admirable!"],
        hungry: ["Ugh... I'm a little hungry. A strong body needs good food!", "Good! Let's eat! Only a full meal gives us strength to protect others!"],
        bored: ["Mm! Then let's train! I can't sit still!", "Want to talk? Good! I'm an excellent listener!"],
        dirty: ["Oh? I got dirty! No matter. A wash will fix that!", "Come! Let's tidy up together!"],
        evolve: ["My flame burns brighter! It will light the way for more people!", "I'll grow stronger! Until I can protect everyone who needs help!"],
        level: ["I've grown! Good! I can keep burning brighter!", "Mm! Feels great! I'm full of drive today too!"],
        dizzy: ["Ugh... the room is swaying... It's nothing!", "One moment! I'm just letting my blood cool a little!"],
        ok: ["At my peak! Ready to go anytime!", "Overflowing with passion! I'll give it my all today too!"],
        max: ["Thank you for staying by my side! You taught me that protecting is not burning alone!", "My heart blazes because of you! Let me keep lighting your path!"]
      }
    }
  },
  shinobu: {
    id: "shinobu",
    world: "kimetsu",
    color: "#8E6EAE",
    tag: { zh: "虫之呼吸", en: "Insect" },
    names: { zh: ["蝴蝶忍", "蝴蝶忍", "蝴蝶忍"], en: ["Shinobu Kocho", "Shinobu Kocho", "Shinobu Kocho"] },
    evolvesAt: [],
    intro: {
      zh: "虫柱，外表温柔优雅，却以毒术和精巧的剑术对抗恶鬼，内心藏着对姐姐的思念。",
      en: "The Insect Hashira. Gentle and graceful, she fights demons with poison and precise swordwork while carrying a quiet longing for her sister."
    },
    lines: {
      zh: {
        greet: ["哎呀，你好呀。我是蝴蝶忍，请多指教哦。", "药和毒，一步之遥。……不过今天先好好相处吧。"],
        pat: ["呵呵，真温柔呢。谢谢你。", "被这样对待，会让我暂时忘记一些事的。"],
        dream: ["梦里姐姐笑着摸我的头……我醒得有些早。", "梦里有蝴蝶落在指尖，然后又飞走了。"],
        lift: ["呀……有点高呢。你可要拿稳了。", "呵，这样的体验也挺新鲜的。"],
        drop: ["嗯，落地很轻巧。谢谢你。", "下次请更小心一点，我可不想摔着。"],
        eat: ["味道很温和呢，谢谢。要多吃点吗？", "呵呵，饭吃完了，药可别忘了。"],
        play: ["来玩个游戏吧？我会手下留情的。", "你的反应很有趣呢，我喜欢。"],
        clean: ["干净了呢。麻烦你了，真是细心。", "这样一来，就能以清爽的心情面对明天了。"],
        hungry: ["肚子有点空了呢……有吃的吗？", "姐姐以前总说，不能饿着肚子。"],
        bored: ["闲着的话，要不要帮我整理一下药？", "呵呵，来聊聊天吧，什么都可以。"],
        dirty: ["哎呀，弄脏了。……能帮我一下吗？", "我可不想带着灰尘去见病人呢。"],
        evolve: ["我会变强。用这双手，去结束那些不该有的悲伤。", "微笑之下，我的决心从未动摇过。"],
        level: ["呵呵，又成长了一点呢。", "力量多一分，能守护的东西也会多一分。"],
        dizzy: ["哎呀……有点晕呢。让我坐一会儿。", "眼前有些模糊……没事的，别担心。"],
        ok: ["状态很好呢，随时可以出发。", "呵呵，放心吧，我没问题的。"],
        max: ["谢谢你一直陪着我。那个人留下的温柔，我会继续守护下去。", "姐姐，你看——现在的我，也能好好地笑出来了呢。"]
      },
      en: {
        greet: ["Oh my, hello there. I'm Shinobu Kocho. A pleasure.", "Medicine and poison are one step apart. ...But today, let's get along."],
        pat: ["Hehe, how gentle. Thank you.", "Being treated like this makes me forget things for a little while."],
        dream: ["My sister patted my head in my dream... I woke up a little early.", "A butterfly landed on my fingertip in the dream, then flew away."],
        lift: ["Oh my... a little high. Do hold on tight.", "Heh, this is quite a new experience."],
        drop: ["Mm, a light landing. Thank you.", "Please be a little more careful. I'd rather not fall."],
        eat: ["It tastes mild and lovely. Thank you. Will you eat more too?", "Hehe, the meal is finished. Don't forget your medicine."],
        play: ["Shall we play a game? I'll go easy on you.", "Your reactions are fun. I like that."],
        clean: ["Clean now. Thank you for being so thorough.", "With this, I can face tomorrow in a fresh mood."],
        hungry: ["My stomach is a little empty... Is there anything to eat?", "My sister always said not to go hungry."],
        bored: ["If you're free, would you help me sort the medicine?", "Hehe, let's talk. About anything at all."],
        dirty: ["Oh dear, I got dirty. ...Could you help me?", "I don't want to meet my patients covered in dust."],
        evolve: ["I'll grow stronger. With these hands, I'll end the sorrow that shouldn't exist.", "Behind this smile, my resolve has never wavered."],
        level: ["Hehe, a little more growth.", "A little more strength means a little more I can protect."],
        dizzy: ["Oh my... a little dizzy. Let me sit down for a moment.", "My vision is blurring... It's all right. Don't worry."],
        ok: ["In good shape. I can leave whenever you are ready.", "Hehe, don't worry. I'm fine."],
        max: ["Thank you for staying by my side. I'll go on protecting the kindness that person left behind.", "Sister, look—I can smile properly now, too."]
      }
    }
  }

};

export function speciesName(sp: Species, stage: 1 | 2 | 3, lang: Lang): string {
  return SPECIES[sp].names[lang][stage - 1];
}
