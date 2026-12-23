/** Every species: the First Home trio, the original world packs, and the Pokémon/Roco families in their worlds. */
import { POKEMON_FAMILIES } from "./pokemon-sprites";
import { POKEMON2_FAMILIES } from "./pokemon2-sprites";
import { POKEMON3_FAMILIES } from "./pokemon3-sprites";
import { POKEMON4_FAMILIES } from "./pokemon4-sprites";
import { ROCO_FAMILIES } from "./roco-sprites";
import { RAINLAMP_FAMILIES } from "./rainlamp-sprites";
import { WINDLOOM_FAMILIES } from "./windloom-sprites";
import type { DayPart } from "./core";

/** A world is the set of companions that share one hatch pool; picked in the settings page. */
/** Hatch worlds. The four Poke families share one world since v2.21.0; older saves map through normalizeWorld(). */
export type World = "origin" | "rainlamp" | "windloom" | "pokemon" | "roco";
export type PokeId = (typeof POKEMON_FAMILIES)[number] | (typeof POKEMON2_FAMILIES)[number] | (typeof POKEMON3_FAMILIES)[number] | (typeof POKEMON4_FAMILIES)[number];
export type RocoId = (typeof ROCO_FAMILIES)[number];
export type RainId = (typeof RAINLAMP_FAMILIES)[number];
export type WindloomId = (typeof WINDLOOM_FAMILIES)[number];
export type OriginId = "sprout" | "ember" | "aqua";
export type EmbeddedId = OriginId | PokeId | RocoId | RainId | WindloomId;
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
export const WORLDS: World[] = ["origin", "rainlamp", "windloom", "pokemon", "roco"];
export const ORIGIN_IDS: OriginId[] = ["sprout", "ember", "aqua"];
export const SPECIES_IDS: Species[] = [...ORIGIN_IDS, ...RAINLAMP_FAMILIES, ...WINDLOOM_FAMILIES, ...POKEMON_FAMILIES, ...POKEMON2_FAMILIES, ...POKEMON3_FAMILIES, ...POKEMON4_FAMILIES, ...ROCO_FAMILIES];
export const SPECIES_IDS_BY_WORLD: Record<World, Species[]> = {
  origin: [...ORIGIN_IDS],
  rainlamp: [...RAINLAMP_FAMILIES],
  windloom: [...WINDLOOM_FAMILIES],
  pokemon: [...POKEMON_FAMILIES, ...POKEMON2_FAMILIES, ...POKEMON3_FAMILIES, ...POKEMON4_FAMILIES],
  roco: [...ROCO_FAMILIES]
};

/** The three first-meeting silhouettes shown on a world's cover and in the world picker.
 *  Later evolutions are deliberately left for the player to discover in the dex. */
export const WORLD_COVERS: Record<World, Species[]> = {
  origin: [...ORIGIN_IDS],
  rainlamp: [...RAINLAMP_FAMILIES],
  windloom: [...WINDLOOM_FAMILIES],
  pokemon: ["bulba", "char", "squirtle"],
  roco: ["miao", "spark", "bubbl"]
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
    (RAINLAMP_FAMILIES as readonly string[]).includes(sp) ||
    (WINDLOOM_FAMILIES as readonly string[]).includes(sp)
  );
}

export function isWorld(v: unknown): v is World {
  return v === "origin" || v === "rainlamp" || v === "windloom" || v === "pokemon" || v === "roco";
}

/** v2.20 and earlier stored four separate Poke worlds. All map to the merged Poke World on read. */
export function normalizeWorld(v: unknown): World | null {
  if (v === "pokemon2" || v === "pokemon3" || v === "pokemon4") return "pokemon";
  return isWorld(v) ? v : null;
}

export function speciesIdsForWorld(world: World): Species[] {
  return SPECIES_IDS_BY_WORLD[world] || SPECIES_IDS_BY_WORLD.origin;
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
    color: "#7A4D8F",
    tag: { zh: "恶+翼", en: "Dark+Wing" },
    names: { zh: ["恶魔叮", "恶魔叮", "恶魔叮"], en: ["Demon Ding", "Demon Ding", "Demon Ding"] },
    evolvesAt: [],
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
  dingdemon: {
    id: "dingdemon",
    world: "roco",
    color: "#3D78D0",
    tag: { zh: "恶+翼", en: "Dark+Wing" },
    names: { zh: ["叮叮恶魔", "叮叮恶魔", "叮叮恶魔"], en: ["Ding Demon", "Ding Demon", "Ding Demon"] },
    evolvesAt: [],
    intro: { zh: "爱恶作剧，却十分看重许下的约定", en: "Loves a good prank, but prizes a promise above all" },
    lines: {
      zh: {
        greet: ["叮叮——恶魔叮……不对，是叮叮恶魔来啦！恶作剧可以，但约好的事，我一定做到。", "你好呀！我是叮叮恶魔。要不要和我来一场绝对不会反悔的小恶作剧？"],
        pat: ["叮叮~ 摸摸头，约好了哦，只许你一个人这样摸我。", "嗯……再摸一下也没关系。反正我答应过不跑开的。"],
        dream: ["呼呼……叮叮……梦里我把所有恶作剧都变成了惊喜……", "（耳朵一抖）……说好了要分你一半的……不能忘……"],
        lift: ["哇——叮叮叮，我要飞到半空去啦！", "高一点，再高一点！放心，我会牢牢记住飞回来的路线。"],
        drop: ["稳稳落地！叮叮——刚才说好会接住我的，你没忘吧？", "呼——老实说，刚刚还是有点紧张的。"],
        eat: ["哇，好吃！吃饱了，力气和鬼点子都叮叮地冒出来啦。", "这口说好要分给你的……唔，我改主意了，我们一人一半！", "谢谢你，我会全部吃光，一点也不会浪费的。"],
        play: ["来玩飞行比赛！我数到三，谁先到那朵云就算赢，不许赖皮哦！", "叮叮——你的东西藏起来了！别急，玩完捉迷藏我就还给你。", "说好了玩到太阳下山，那我就要玩到最后一秒！"],
        clean: ["哗啦啦，叮叮一声变干净！答应过你要香喷喷的，我做到啦。", "唔……被洗得这么干净，好像连恶作剧的计划都印在脸上了？不许看！"],
        hungry: ["肚子在叮叮地叫呢……不是恶作剧的声音啦，是真的饿了。", "喂喂，别假装没听见！我饿得连翅膀都快扑不动了。"],
        bored: ["喂，说好了要陪我玩的，该不会忘了吧？", "一个人数灰尘好无聊……快来快来，我想到新的恶作剧了！"],
        dirty: ["翅膀灰扑扑的，叮叮的声音都不清脆了……", "呜……弄脏了。帮我擦擦好不好？我保证下次尽量小心。"],
        evolve: ["叮叮——我没变坏吧？只是想成为更可靠的伙伴。说好了，以后也要一起走哦。", "翅膀更有力了！不管飞多远，我都会记得和你约好的事。"],
        level: ["我又长大了一点！变得更厉害，算不算是个惊喜呀？", "叮叮——升级啦！变强了，爱恶作剧……好像也没变多少？"],
        dizzy: ["叮……叮……怎么连脑袋里都在回响……", "转啊转……不行了，我找不到哪边是天空了……"],
        ok: ["叮叮当当，状态满分！今天的恶作剧，一定是惊喜不是惊吓！", "心情超好！要不要现在就许个约定？我一定做到。"],
        max: ["走到最顶啦！谢谢你一直相信我。哪怕我总爱开玩笑，对你的每一个约定，我都是认真的。", "叮叮——这是我最珍贵的约定了：以后，也请让我留在你身边吧。"]
      },
      en: {
        greet: ["Ding-ding—Demon Ding... no, wait, it's Ding Demon! Pranks are fine, but what I promise, I always keep.", "Hi there! I'm Ding Demon. Care to join me in a little prank we absolutely won't regret?"],
        pat: ["Ding-ding~ a head pat. Promise you'll only do that to me.", "Mm... you can do it once more. After all, I promised not to run away."],
        dream: ["Zzz... ding-ding... in my dream I turned every prank into a lovely surprise...", "(one ear twitches)... I promised to share it with you... don't forget..."],
        lift: ["Whoa—ding-ding-ding, I'm going to fly up into the air!", "Higher, a little higher! Don't worry, I'll remember the way back down."],
        drop: ["A neat landing! Ding-ding—you promised to catch me, right? You didn't forget?", "Phew... To be honest, I was a tiny bit nervous just now."],
        eat: ["Wow, yummy! With a full tummy, my strength and ideas both come out ding-ding!", "This bite was meant to be yours... Mm, I changed my mind. Let's split it!", "Thank you—I'll eat every bit. Not a crumb wasted!"],
        play: ["Let's have a flying race! I'll count to three; first one to that cloud wins. No cheating!", "Ding-ding—I've hidden your things! Don't worry, I'll give them back once hide-and-seek is over.", "We promised to play until sunset, so I'm playing until the very last second!"],
        clean: ["Splish-splash, one ding-ding and I'm clean! I promised to get nice and fresh, and I did.", "Mm... I'm so clean you can probably read my next prank right off my face! Don't look!"],
        hungry: ["My tummy is going ding-ding... That's not a prank, I'm really hungry.", "Hey, don't pretend you didn't hear that! I'm so hungry my wings barely flap."],
        bored: ["Hey, you promised to play with me. You didn't forget, did you?", "Counting dust bunnies alone is boring... Come quick, I've got a new prank!"],
        dirty: ["My wings are all grey, and even my ding-ding sounds dull...", "Oh no... I got dirty. Will you help me clean up? I promise to be more careful next time."],
        evolve: ["Ding-ding—I'm not turning bad, am I? I just want to be a more reliable pal. It's a promise: let's keep walking together.", "My wings feel stronger! No matter how far I fly, I'll remember what I promised you."],
        level: ["I've grown a little! Getting stronger—is that a nice surprise?", "Ding-ding—level up! Stronger, and just as fond of pranks... well, maybe not much has changed."],
        dizzy: ["Ding... ding... why is my head echoing too...?", "Spinning and spinning... I can't tell which way is up anymore..."],
        ok: ["Ding-ding-dong, top condition! Today's prank is sure to be a pleasant surprise, not a scare!", "In a great mood! Want to make a promise right now? I'll keep it for sure."],
        max: ["I've reached the very top! Thank you for always believing in me. I love a good joke, but every promise I make to you is serious.", "Ding-ding—here's my most precious promise: let me stay by your side, always."]
      }
    }
  },
};

export function speciesName(sp: Species, stage: 1 | 2 | 3, lang: Lang): string {
  return SPECIES[sp].names[lang][stage - 1];
}
