/** Every species: the First Home trio, the original world packs, and the Pokémon/Roco families in their worlds. */
import { POKEMON_FAMILIES } from "./pokemon-sprites";
import { POKEMON2_FAMILIES } from "./pokemon2-sprites";
import { POKEMON3_FAMILIES } from "./pokemon3-sprites";
import { POKEMON4_FAMILIES } from "./pokemon4-sprites";
import { ROCO_FAMILIES } from "./roco-sprites";
import { RAINLAMP_FAMILIES } from "./rainlamp-sprites";
import { LUMEN_HOLLOW_FAMILIES } from "./lumen-hollow-sprites";
import { TIDELUME_FAMILIES } from "./tidelume-sprites";
import type { DayPart } from "./core";

/** A world is the set of companions that share one hatch pool; picked in the settings page. */
export type World = "origin" | "rainlamp" | "lumen-hollow" | "tidelume" | "pokemon" | "pokemon2" | "pokemon3" | "pokemon4" | "roco";
export type PokeId = (typeof POKEMON_FAMILIES)[number] | (typeof POKEMON2_FAMILIES)[number] | (typeof POKEMON3_FAMILIES)[number] | (typeof POKEMON4_FAMILIES)[number];
export type RocoId = (typeof ROCO_FAMILIES)[number];
export type RainId = (typeof RAINLAMP_FAMILIES)[number];
export type LumenHollowId = (typeof LUMEN_HOLLOW_FAMILIES)[number];
export type TidelumeId = (typeof TIDELUME_FAMILIES)[number];
export type OriginId = "sprout" | "ember" | "aqua";
export type EmbeddedId = OriginId | PokeId | RocoId | RainId | LumenHollowId | TidelumeId;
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
  intro: Record<Lang, string>;
  lines: Record<Lang, SpeciesLines>;
}

// Original world packs always come before third-party packs.
export const WORLDS: World[] = ["origin", "rainlamp", "lumen-hollow", "tidelume", "pokemon", "pokemon2", "pokemon3", "pokemon4", "roco"];
export const ORIGIN_IDS: OriginId[] = ["sprout", "ember", "aqua"];
export const SPECIES_IDS: Species[] = [...ORIGIN_IDS, ...RAINLAMP_FAMILIES, ...LUMEN_HOLLOW_FAMILIES, ...TIDELUME_FAMILIES, ...POKEMON_FAMILIES, ...POKEMON2_FAMILIES, ...POKEMON3_FAMILIES, ...POKEMON4_FAMILIES, ...ROCO_FAMILIES];
export const SPECIES_IDS_BY_WORLD: Record<World, Species[]> = {
  origin: [...ORIGIN_IDS],
  rainlamp: [...RAINLAMP_FAMILIES],
  "lumen-hollow": [...LUMEN_HOLLOW_FAMILIES],
  tidelume: [...TIDELUME_FAMILIES],
  pokemon: [...POKEMON_FAMILIES],
  pokemon2: [...POKEMON2_FAMILIES],
  pokemon3: [...POKEMON3_FAMILIES],
  pokemon4: [...POKEMON4_FAMILIES],
  roco: [...ROCO_FAMILIES]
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
    (LUMEN_HOLLOW_FAMILIES as readonly string[]).includes(sp) ||
    (TIDELUME_FAMILIES as readonly string[]).includes(sp)
  );
}

export function isWorld(v: unknown): v is World {
  return (
    v === "origin" || v === "rainlamp" || v === "lumen-hollow" || v === "tidelume" || v === "pokemon" || v === "pokemon2" || v === "pokemon3" || v === "pokemon4" || v === "roco"
  );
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
    world: "pokemon2",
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
    world: "pokemon2",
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
    world: "pokemon2",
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
    world: "pokemon3",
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
    world: "pokemon3",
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
    world: "pokemon3",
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
    world: "pokemon4",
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
    world: "pokemon4",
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
    world: "pokemon4",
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
  wickfawn: {
    id: "wickfawn",
    world: "lumen-hollow",
    color: "#F4A65E",
    tag: { zh: "烛火 · 苔地 · 守望", en: "candle · moss · watchful" },
    names: { zh: ["灯芯崽", "烛枝崽", "灯冠鹿"], en: ["Wickling", "Candlebud", "Lampcrown"] },
    intro: {
      zh: "它把尾巴尖的灯芯护在身后，据说迷路的人看见那点暖光，就能找到回谷的路。",
      en: "It guards the glowing wick at its tail; lost travelers say that little ember leads them home."
    },
    lines: {
      zh: {
        greet: ["你好，我是灯芯崽。尾巴上这点小火，会一直为你亮着。", "你回来啦？我刚刚把灯芯拨亮了一点。"],
        pat: ["唔……像被暖风吹了一下，尾巴都亮起来了。", "轻轻摸就好，别把小火苗碰歪啦。", "你在的时候，灯芯总是烧得特别稳。"],
        dream: ["呼……梦见一条铺满暖灯的小路……", "（尾尖一明一暗）……再点一会儿灯……"],
        lift: ["哇——我比刚才高了好多！", "举高一点吧，我可以替你看得更远。"],
        drop: ["稳稳落地，尾尖的小火没灭！", "咚——脚掌站好了，灯也站稳了。"],
        eat: ["松子小蜡烛！又香又暖，咔嚓。", "吃完这颗，尾芯能亮到明天早上。", "再给我一颗吧，就一颗，烛枝才有力气长高。"],
        play: ["来追我的尾巴光！它跑得可快了。", "接住这团小暖光——哎呀，又跳回我尾巴上了。", "你跑我追，踏过苔地会留下金闪闪的脚印哦。"],
        clean: ["擦擦身上的露水，皮毛蓬松多啦。", "洗好啦，灯芯的火光都变清澈了。", "干净的小鹿，才配守着这么漂亮的灯树嘛。"],
        hungry: ["肚子空空，尾尖的火都缩成豆子了……", "好饿呀，烛枝好像也长不动了……"],
        bored: ["灯树下的位置我都数了三十遍了……陪我玩会儿吧？", "尾巴上的光晃来晃去，你什么时候忙完呀？"],
        dirty: ["毛上沾了泥，蹭得灯芯灰扑扑的……", "这样脏兮兮的，还怎么当你的小灯呀。"],
        evolve: ["看！我的角上抽出烛枝了，每根枝头都会亮！", "我长大了一点，以后能照亮的范围也更远啦！"],
        level: ["烛枝又长高了一小截。", "尾芯稳稳的，我又有力气了。"],
        dizzy: ["唔……尾巴上的光在转圈圈……", "别晃啦，我的烛枝要打结了……"],
        ok: ["灯火暖暖的，状态正好。", "精神饱满，尾尖那点光正亮着呢。"],
        max: ["满级啦！四簇烛火都点起来了——以后不管夜多深，我都会替你照着回家的路。", "谢谢你一路替我挡风。现在换我戴着灯冠，守着你、也守着这片山谷。"],
        time: {
          dawn: ["天边亮起来了，我的小灯可以歇一歇……不过还是想陪你一起醒。", "清晨的雾软软的，烛枝上挂了好多亮晶晶的露珠。"],
          morning: ["上午好！阳光和我的尾芯，哪一个更暖呀？", "上午的苔地绿得发亮，我们出去走走吧，我替你照路。"],
          afternoon: ["午后风里都是青苔和松脂的味道……好想靠着灯树打个盹。", "下午的光金灿灿的，我的烛火都快和它融在一起啦。"],
          dusk: ["黄昏啦，该点灯了——看，我的角比太阳还先亮起来。", "天色一橘，灯树下的老灯笼们就要醒了，我过去帮帮忙。"],
          twilight: ["薄暮的风有点凉，你靠我近一点，尾芯这里最暖。", "谷里的雾开始泛紫了，别怕，我的烛枝能照见路。"],
          night: ["夜安。我的灯芯还醒着，会一直亮在你窗边。", "你睡吧，我给灯树守夜。尾尖的光不会灭的……"]
        }
      },
      en: {
        greet: ["Hello, I'm Wickling. This little light on my tail will keep shining for you.", "You're back! I just trimmed the wick a little brighter."],
        pat: ["Mm... like a warm breeze. Even my tail glows brighter.", "Gentle pats, please—don't tip my little flame.", "When you're here, my wick always burns steadier."],
        dream: ["Zzz... a path lined with warm lanterns...", "(tail flickers) ...just a little longer..."],
        lift: ["Whoa—I'm so much taller now!", "Lift me high! I can keep watch much farther from up here."],
        drop: ["Steady landing, and the little flame is still lit!", "Thump—paws down, lantern steady."],
        eat: ["Pine-nut candle treats! Warm and crunchy.", "One of these and my tail will glow till morning.", "One more, please? Just one—I need strength to grow my candle branches."],
        play: ["Chase my tail-light! It's really fast.", "Catch this little warm glow—oops, it hopped back to my tail!", "Race you across the moss; my hooves leave golden sparkles!"],
        clean: ["Wiped off the dew and dust—my fur is so fluffy now.", "All clean, and even my wick's glow looks clearer.", "A tidy little fawn for a beautiful lamp tree."],
        hungry: ["My tummy's empty, and my tail flame shrank to a tiny bean...", "So hungry... my candle branches won't grow like this..."],
        bored: ["I've counted every seat under the lamp tree thirty times... play with me?", "My tail-light keeps swaying... are you almost done?"],
        dirty: ["Mud in my fur is making my wick all smoky...", "I'm so messy—how can I be your little lantern like this?"],
        evolve: ["Look! Candle branches are sprouting from my antlers, and every tip is glowing!", "I've grown—now I can light the way even farther!"],
        level: ["My candle branches grew a tiny bit taller.", "My tail core feels steady. I have more strength now."],
        dizzy: ["Ugh... the light on my tail is going in circles...", "Stop spinning, stop—my candle branches are going to tangle..."],
        ok: ["The lamplight is warm and cozy. I'm feeling just right.", "Full of spirit, and the little light on my tail is shining bright."],
        max: ["Max level! All four candle flames are lit—no matter how dark the night, I'll light your way home.", "Thank you for shielding me from every wind. Now I'll wear my lamp crown and watch over you, and this whole valley."],
        time: {
          dawn: ["The sky is brightening, so my little lamp can rest... but I'd still like to wake up with you.", "The dawn mist is so soft. My candle branches are hung with sparkling dew."],
          morning: ["Good morning! Which is warmer, the sunlight or my tail's ember?", "The moss is shining green this morning. Let's go for a walk—I'll light the way."],
          afternoon: ["The afternoon breeze smells of moss and pine resin... I could nap against the lamp tree.", "The afternoon sun is golden. My candle flames almost blend right in!"],
          dusk: ["It's dusk—time to light up! Look, my branches shine even before the sun sets.", "When the sky turns orange, the old lanterns under the tree wake up. I'll go help them."],
          twilight: ["The twilight breeze is a little cool. Stay close to me—my tail core is warmest.", "The valley mist is turning violet. Don't worry, my candle branches can see the path."],
          night: ["Good night. My wick stays awake and keeps shining by your window.", "You sleep now, I'll keep watch with the lamp tree. My tail light won't go out..."]
        }
      }
    }
  },
  mosshell: {
    id: "mosshell",
    world: "lumen-hollow",
    color: "#65B878",
    tag: { zh: "露水 · 莲灯 · 慢热", en: "dew · lotus-lamp · steady" },
    names: { zh: ["露苔团", "苔壳崽", "莲灯龟"], en: ["Dewtuft", "Mosshatchling", "Lotushell"] },
    intro: {
      zh: "背上的苔壳是一座迷你花园，莲灯盛开时，整片浅滩都会映成蜜色。",
      en: "Its mossy shell is a tiny garden, and when the lotus lantern blooms, the whole shallows turn honey-gold."
    },
    lines: {
      zh: {
        greet: ["你、你好……我是露苔团，动作慢一点，别见怪呀。", "露水把我叫醒了……今天也请多关照。"],
        pat: ["嗯……慢慢摸，壳上的小苔藓会轻轻晃。", "你的手好暖，像清晨第一缕阳光照在背上。", "你回来啦，我刚数完壳上的露珠。"],
        dream: ["呼……梦见小花园里开满了灯……", "（壳顶的露芽晃了晃）……再晒一会儿……"],
        lift: ["哇，壳好重，你托稳一点哦。", "原来从高处看，浅滩是蜜糖色的呀。"],
        drop: ["咚……稳稳的，露芽没掉。", "谢谢接住我，脚掌都安全落地了。"],
        eat: ["嫩苔藓团子，嚼嚼嚼……好甜。", "吃完慢慢长，壳上的花园也会更茂盛。", "再吃一口吧，莲灯的花苞好像鼓了一点。"],
        play: ["来玩露珠滚壳吧！滚到哪儿，哪儿就亮一下。", "我走得慢，你可要等等我呀。", "看，我能把一小滴水顶在芽尖上转圈圈！"],
        clean: ["淋一淋山泉水，壳上的苔藓绿得发亮。", "擦干啦，每一片小叶子都在反光。", "干干净净的，莲灯亮起来才好看呀。"],
        hungry: ["露水喝光了……肚皮也瘪瘪的。", "唔，好饿，壳顶的芽都垂下去了……"],
        bored: ["我在这儿看了好久的云，你陪我坐一会儿好不好？", "小花园里安安静静的，总觉得少了你的声音。"],
        dirty: ["泥巴糊在壳上，嫩苔藓都喘不过气了……", "脏兮兮的……小花园会不开心的。"],
        evolve: ["花苞打开了一点点！里面藏着一颗暖融融的小太阳。", "壳上的苔藓更厚了，我感觉背着一整座会发光的花园。"],
        level: ["我又长稳了一点点。", "壳上的小芽冒高了一截。"],
        dizzy: ["哎呀……壳太圆了，好像要滚起来……", "眼前的露珠怎么都在绕圈圈……"],
        ok: ["露水充足，壳上的每一片苔藓都精神得很。", "慢悠悠的，刚刚好。今天的莲灯也很亮吧？"],
        max: ["满级啦。莲灯终于全开了——以后你夜里回来，只要看见这片蜜色的光，就到我的花园里歇一歇吧。", "谢谢你愿意等我慢慢长大。我会背着这盏莲灯，一直替这片浅滩守夜。"],
        time: {
          dawn: ["早呀……露水一颗颗落在壳上，像你轻轻敲我的小窗。", "清晨的浅滩罩着薄雾，我把露芽举高一点，替你接第一缕光。"],
          morning: ["上午好。阳光暖了，壳上的苔藓都伸起了小懒腰。", "这时候的水最清，要不要和我一起看莲叶上的小水珠？"],
          afternoon: ["午后好安静……我晒着太阳，差点在壳里睡着了。", "下午的风懒懒的，把我的花苞也吹得晃呀晃。"],
          dusk: ["黄昏啦，浅滩被染成橘子味的水了。", "每到这个时候，我就想把莲灯点起来。"],
          twilight: ["薄暮的紫雾漫过来了……别担心，我的花苞里已经亮起了小灯。", "天快黑了，慢慢走，我背上的花园会替我们照路。"],
          night: ["夜晚的浅滩最好看了，莲灯在水里有一盏一模一样的倒影。", "晚安……我把灯留着，你安心睡，我就在这儿慢慢守夜。"]
        }
      },
      en: {
        greet: ["H-hello... I'm Dewtuft. I move a little slowly, I hope you don't mind.", "The dew woke me up... please take care of me today, too."],
        pat: ["Mm... pat slowly, and the tiny mosses on my shell will sway.", "Your hand is warm, like the first morning sun on my back.", "You're back! I just finished counting the dewdrops on my shell."],
        dream: ["Zzz... I dreamed of a little garden full of lights...", "(the bud on my shell wobbles) ...a little more sun, please..."],
        lift: ["Whoa, my shell is heavy! Hold me steady, please.", "So this is the view from up high—the shallows really are the color of honey!"],
        drop: ["Thump... steady now. My dew bud didn't fall off.", "Thank you for catching me. All feet safely on the ground."],
        eat: ["Tender moss dumplings, munch munch... so sweet.", "Eat slowly and grow strong; the garden on my shell will get lush.", "One more bite, please? The lotus bud feels a little rounder."],
        play: ["Let's roll dewdrops down my shell! Every spot they touch lights up.", "I walk slowly, so wait for me, okay?", "Look, I can balance a tiny drop right on the tip of my sprout!"],
        clean: ["A splash of spring water and the moss on my shell turns bright green.", "All dry—every little leaf is gleaming.", "Nice and clean, just right for lighting the lotus lamp."],
        hungry: ["I've run out of dew... and my tummy is flat.", "Mm, so hungry... the sprout on my shell is drooping..."],
        bored: ["I've been watching the clouds for ages. Will you sit with me for a while?", "It's so quiet in my little garden. I keep missing your voice."],
        dirty: ["Mud is caked on my shell, and the tender moss can hardly breathe...", "So messy... my little garden would be unhappy."],
        evolve: ["The flower bud opened a little! There's a warm little sun tucked inside.", "The moss on my shell is thicker now. I feel like I'm carrying a glowing garden!"],
        level: ["I grew a little steadier.", "The little sprout on my shell popped up a bit taller."],
        dizzy: ["Oh no... my shell is so round I think I'm going to roll...", "Why are all the dewdrops spinning in circles..."],
        ok: ["Plenty of dew—every bit of moss on my shell is feeling lively.", "Slow and easy, just right. My lotus lamp is shining nicely today, isn't it?"],
        max: ["Max level. The lotus lamp has opened all the way—whenever you come home at night, follow that honey-gold glow and rest in my garden.", "Thank you for waiting while I grew at my own pace. I'll carry this lotus lamp and keep watch over the shallows, always."],
        time: {
          dawn: ["Morning... the dew lands on my shell one drop at a time, like a soft knock on my little window.", "Dawn mist veils the shallows. I'll lift my dew sprout to catch the very first light for you."],
          morning: ["Good morning. The sun is warm and all the moss on my shell is stretching after its sleep.", "The water is clearest at this hour. Would you watch the little drops on the lotus leaves with me?"],
          afternoon: ["The afternoon is so quiet... I was basking in the sun and nearly fell asleep inside my shell.", "The afternoon breeze is lazy. It makes my flower bud sway, sway..."],
          dusk: ["It's dusk. The shallows have turned the color of orange soda.", "This is the hour I always want to light my lotus lamp."],
          twilight: ["Violet mist is drifting in... don't worry, a tiny light is already glowing inside my bud.", "It's getting dark. Walk slowly—the garden on my back will light our way."],
          night: ["The shallows are prettiest at night. My lotus lamp has a twin reflected in the water.", "Good night... I'll leave the lamp on. Sleep soundly—I'll be right here, keeping watch slowly."]
        }
      }
    }
  },
  glowmoth: {
    id: "glowmoth",
    world: "lumen-hollow",
    color: "#9A7ED0",
    tag: { zh: "萤光 · 夜行 · 引路", en: "firefly · nocturnal · wayfinding" },
    names: { zh: ["灯绒虫", "萤翅崽", "萤灯蛾"], en: ["Glowgrub", "Lampwing", "Lanternmoth"] },
    intro: {
      zh: "黄昏后，它翅上的灯斑会依次亮起，为夜归的小兽标出最平缓的那条路。",
      en: "After dusk its wing-spots light one by one, marking the gentlest path home for night wanderers."
    },
    lines: {
      zh: {
        greet: ["嗨！我是灯绒虫！尾尖上的小灯球，是我送给你的见面礼。", "你来了呀！我刚用尾灯照见一只路过的夜蛾。"],
        pat: ["嘿嘿，头顶的绒毛会沙沙响，像风吹过灯芯。", "轻一点轻一点，我的灯球要晃出光晕啦。", "你回来啦！我一直在数你的脚步声哦。"],
        dream: ["呼……梦见自己飞过一片会发光的花海……", "（尾灯轻轻闪）……再飞一小圈……"],
        lift: ["哇！飞起来啦！虽然我还没长翅膀……", "举高高！上面的风比下面软多啦。"],
        drop: ["轻轻落地，软绵绵的，一点不疼！", "尾灯跟上我了——着陆成功！"],
        eat: ["花蜜小饼干，甜甜的像灯光！", "吃完感觉连尾尖都在发亮，嘿嘿。", "再来一口嘛，长翅膀要攒好多能量呢。"],
        play: ["来追我尾尖的小灯球呀，它一闪一闪的！", "看我用头顶两根小触角比心——像不像两颗小灯？", "我蹦、我弹、我滚成一团毛茸茸的灯球！"],
        clean: ["绒毛洗得松松软软，尾灯都变透明了。", "擦干以后亮晶晶的，像刚点亮的小灯笼。", "干净的小蛾子，飞起来才不会掉灰呀。"],
        hungry: ["肚子咕咕叫……尾灯都快没电了。", "呜，好饿，触角上的小灯泡都暗下来了。"],
        bored: ["没人追我的小灯球了吗……好无聊哦。", "你快忙完了吗？我把你的名字用尾灯写了好多遍。"],
        dirty: ["呀！翅膀和绒毛上全是灰，灯光都照不远了……", "脏兮兮的……我不要变成灰扑扑的小蛾子！"],
        evolve: ["绒毛底下冒出小翅膀了！你看，一下一下扇得多带劲！", "我长成会飞的萤翅崽啦，尾灯也比以前更亮了！"],
        level: ["扇翅更有力了！", "尾灯又亮了一格！"],
        dizzy: ["哎呀，眼前好多小灯球在绕圈圈……", "晕啦晕啦，触角上的灯也变成四个了……"],
        ok: ["尾灯足足的，翅膀也暖好了，随时能飞！", "状态超好！今天的路，我闭着眼都能照给你看。"],
        max: ["满级啦！你看我翅膀上的灯斑，全都亮起来了——以后你走夜路，只要抬头找最亮的那对眼斑，就是我在等你。", "谢谢你把这么小的一只灯绒虫养成了萤灯蛾。从今晚起，我替你照亮每一条回家的路。"],
        time: {
          dawn: ["天快亮啦，我的灯要省着点用……不过再陪你一小会儿！", "清晨的雾是淡紫色的，正好和我的翅膀很配吧？"],
          morning: ["上午好呀！阳光太亮，我的灯斑都快看不出来啦。", "翅膀晒得暖烘烘的，好想飞两圈再吃早饭！"],
          afternoon: ["午后有点困……我把翅膀合起来打个盹咯。", "下午的苔地香香的，连灯露闻起来都是甜的。"],
          dusk: ["黄昏到！我的灯斑开始亮啦，第一格亮给你看！", "太阳下班了，接下来轮到我值夜班咯。"],
          twilight: ["薄暮的风凉丝丝的，最适合试飞了。跟紧我的灯！", "你看你看，翅膀上的光斑全亮了，像不像两盏小灯笼？"],
          night: ["夜晚才是我的主场！走吧，我替你照路。", "嘘——山谷睡了。我的灯只为你亮，晚安，做个亮晶晶的好梦。"]
        }
      },
      en: {
        greet: ["Hi! I'm Glowgrub! This little lamp on my tail is my welcome gift for you.", "You're here! I just used my tail-light to spot a passing night moth."],
        pat: ["Hehe, the fuzz on my head rustles like wind through a wick.", "Gentle, gentle—my lamp ball is wobbling its halo!", "You're back! I've been counting your footsteps."],
        dream: ["Zzz... I dreamed of flying over a sea of glowing flowers...", "(tail lantern blinks) ...just one more little lap..."],
        lift: ["Whoa! I'm flying! Even though I don't have wings yet...", "Lift me high! The wind up here is much softer than down below."],
        drop: ["Soft landing—fluffy as a cotton ball, didn't hurt a bit!", "My tail-light kept up with me—touchdown success!"],
        eat: ["Honey-nectar biscuits, sweet as lamp light!", "I feel every bit of me glowing after that, hehe.", "One more bite, please? Growing wings takes lots of energy!"],
        play: ["Chase the little lamp on my tail—it blinks on and off!", "Watch my two little antennae make a heart—like two tiny lanterns, right?", "I hop, I bounce, I roll into a fluff-ball of light!"],
        clean: ["My fuzz is washed soft and fluffy, and my tail lantern looks clear as glass.", "All dry now, I'm sparkling like a freshly lit lantern.", "A clean little moth doesn't leave dust when it flies."],
        hungry: ["My tummy is rumbling... my tail lantern is almost out of power.", "Aw, I'm so hungry the bulbs on my antennae are dimming."],
        bored: ["Nobody's chasing my little lamp anymore... I'm so bored.", "Are you almost done? I wrote your name lots of times with my tail-light."],
        dirty: ["Eek! Dust all over my wings and fuzz—my light can't reach far...", "I'm so grubby... I don't want to be a dusty little moth!"],
        evolve: ["Little wings are pushing out through my fuzz! Look at them flap, flap, flap!", "I'm a Lampwing now—I can fly, and my tail lantern shines brighter than ever!"],
        level: ["My wings are getting stronger!", "My tail lantern just gained another notch of brightness!"],
        dizzy: ["Oh dear, lots of little lamp balls are spinning in circles...", "So dizzy—I'm seeing four lights on my antennae instead of two..."],
        ok: ["Tail lantern fully charged, wings all warmed up—ready to fly!", "Feeling great! I could light the whole path with my eyes closed today."],
        max: ["Max level! Look, every glowing spot on my wings is lit—when you walk at night, just look up for the brightest pair of eyespots. That'll be me waiting for you.", "Thank you for raising such a tiny Glowgrub into a Lanternmoth. From tonight on, I'll light every road that leads you home."],
        time: {
          dawn: ["It'll be light soon, so I should save my lamp... but I can stay with you a little longer!", "The morning mist is pale violet—it matches my wings, doesn't it?"],
          morning: ["Good morning! The sun is so bright my wing-spots are hard to see.", "My wings are all warm from the sun. I want to fly two laps before breakfast!"],
          afternoon: ["I'm getting sleepy in the afternoon... I'll fold my wings and take a little nap.", "The moss smells so sweet today. Even the lantern-dew tastes like honey."],
          dusk: ["Dusk is here! My wing-spots are starting to glow—the first one is for you!", "The sun's clocking out, so it's my turn on night watch."],
          twilight: ["The twilight breeze is cool and perfect for a test flight. Keep close to my lamp!", "Look, look, every wing-spot is lit—like two little lanterns, right?"],
          night: ["Night is my time to shine! Come on, I'll light the way.", "Shh—the valley is asleep. My lamp only shines for you. Good night, and sweet glowing dreams."]
        }
      }
    }
  },
  bubble: {
    id: "bubble",
    world: "tidelume",
    color: "#58d2ca",
    tag: { zh: "潮汐 · 泡珠", en: "tide · pearl" },
    names: { zh: ["泡珠仔", "双珠泡仔", "扇鳍珠王"], en: ["Bubble Pip", "Twinpearl Puff", "Pearlfan Sovereign"] },
    intro: {
      zh: "它把小小一口潮气吹成圆泡，开心时连耳鳍也会一起发亮。",
      en: "It blows a mouthful of sea air into round pearls—when happy, even its ear-fins sparkle."
    },
    lines: {
      zh: {
        greet: ["咕噜——你好呀！我是泡珠仔，头上顶着一颗会发亮的小珍珠！", "你来啦！快听，我的耳鳍一开心就会啵啵地响。"],
        pat: ["嘿嘿，摸这里会冒小泡泡……再摸一下嘛。", "轻一点轻一点，我的珍珠泡要弹走啦！", "你的手暖乎乎的，像上午的潮水轻轻涌过来。"],
        dream: ["咕噜……梦里有一条用珍珠铺成的小路……", "（鼻尖冒出一个泡）别走远……我快追上你了……"],
        lift: ["哇！我飘起来啦！是不是像一颗飞起来的泡泡？", "再高一点也不怕——我会朝你在的方向吐泡泡！"],
        drop: ["啵的一声，稳稳落地！小珍珠也没跑掉。", "软软的垫子，像潮池里的海苔床一样舒服！"],
        eat: ["海苔小团子！啊呜——好吃得冒了三颗泡泡！", "嚼嚼嚼……攒够力气，耳鳍就能长得更宽啦。"],
        play: ["来追泡泡！它们跳得比浪花还高，碰一下就亮晶晶。", "我吹一个大大的、圆滚滚的泡泡给你看——啵！"],
        clean: ["洗白白喽！耳鳍拍一拍，水珠全变成小珍珠啦。", "刷啦刷啦，身上的沙粒洗掉了，亮得像刚出水的月亮。"],
        hungry: ["咕噜……肚子瘪了，冒出来的泡都没力气圆圆的了。", "好饿呀……连小珍珠的光都暗下去了。"],
        bored: ["潮水怎么还没带来新朋友呀……陪我玩一会儿嘛！", "我的泡泡都等得快睡着了，你看它们一个接一个往下掉。"],
        dirty: ["哎呀，身上黏黏的……泡泡都变成灰的了。", "沙粒全卡在耳鳍里，啵不出来了啦。"],
        evolve: ["咕噜噜！我长大了，头上现在顶着两颗珍珠泡！", "你看你看，耳鳍是不是更像一把小扇子啦？"],
        level: ["力气多了一点点，我的泡泡也飞得更高啦！", "咕噜！小珍珠刚刚亮了一下，是升级的意思吗？"],
        dizzy: ["咕噜咕噜……我怎么吹出了好多圈圈泡泡……", "哎呀，眼前的小珍珠都在绕着我转……"],
        ok: ["泡泡圆圆的，耳鳍亮亮的，今天状态超好！", "潮气足足的，我随时都能吹出一个大珍珠泡！"],
        max: ["咕噜——满级啦！我长成了扇鳍珠王，三颗大珍珠都在发光！", "谢谢你一直陪着我。以后不管潮起潮落，我都会把最漂亮的那颗珍珠泡送给你！"],
        time: {
          dawn: ["早安！海面刚亮，我的珍珠泡里映着一小团粉色的朝霞。", "朝雾还没散呢，我把耳鳍竖起来，替你接第一缕潮光。"],
          morning: ["上午好呀！阳光照进海湾，每朵小浪花都甜丝丝的。", "你看你看，珊瑚树枝旁那道光，像不像我刚刚吹出的泡泡？"],
          afternoon: ["午后的潮池暖洋洋的，我差点抱着泡泡睡着啦。", "太阳高高的，水面亮晶晶的，我们一起去追浪吧！"],
          dusk: ["黄昏到喽！晚霞把海水染成了橘子色，连泡泡都像小太阳。", "你看珊瑚拱门上的珍珠灯，它们一盏一盏亮起来了，好暖呀。"],
          twilight: ["天色变成薄荷一样的蓝啦，我的珍珠泡自己会发光呢。", "薄暮的潮池很安静，只听得见我的小泡泡啵啵地唱歌。"],
          night: ["晚安……我把珍珠泡的光调得柔柔的，陪你一起做个好梦。", "星星落在潮池里了，我小声吐泡泡，不会吵醒它们的。"]
        }
      },
      en: {
        greet: ["Glub—hello! I'm a Bubble Pip, with a little shining pearl right on my head!", "You're here! Listen—my ear-fins chime with tiny bubbles when I'm happy."],
        pat: ["Hehe, a pat here makes little bubbles pop out... one more, please?", "Easy, easy—you'll bounce my pearl right off!", "Your hand is warm, like the morning tide rolling in."],
        dream: ["Glub... I'm dreaming of a little path paved with pearls...", "(a bubble floats from its nose) Don't go far... I'm almost catching up..."],
        lift: ["Whoa! I'm floating! Aren't I just like a bubble taking flight?", "Higher is fine—I'll blow bubbles toward you so you know where I am!"],
        drop: ["Pop—safe landing! And my little pearl stayed put.", "This mat is so soft, like a bed of sea moss in a tidal pool!"],
        eat: ["Sea-moss dumplings! Nom—so good I blew three bubbles at once!", "Munch, munch... I'm saving up strength to grow my ear-fins wider!"],
        play: ["Chase the bubbles! They hop higher than waves and sparkle when you tap them.", "Watch me blow a big, round bubble for you—pop!"],
        clean: ["Bubble bath time! A flick of my fins and every drop turns into a little pearl.", "Scrub, scrub—all the sand is gone, and I shine like a moon just risen from the sea."],
        hungry: ["Glub... my tummy's flat, and my bubbles can hardly stay round.", "I'm so hungry... even my little pearls have gone dim."],
        bored: ["Why hasn't the tide brought a new friend yet... play with me a while?", "My bubbles are dozing off waiting. Look, they keep sinking one by one."],
        dirty: ["Oh no, I feel sticky... my bubbles have all turned grey.", "Sand is stuck in my ear-fins, and nothing will pop out!"],
        evolve: ["Glubble! I've grown up—now I carry two pearl bubbles on my head!", "Look, look! My ear-fins are spreading out like a little fan!"],
        level: ["A tiny bit stronger, and my bubbles fly a little higher!", "Glub! My pearl just winked—does that mean I leveled up?"],
        dizzy: ["Glub, glub... why am I blowing rings instead of bubbles...", "Oh my, all the little pearls are spinning around my head..."],
        ok: ["Round bubbles, bright fins—I'm in tip-top shape today!", "Filled up with sea air, ready to blow the biggest pearl bubble for you!"],
        max: ["Glub—max level! I'm a Pearlfan Sovereign now, and all three grand pearls are shining!", "Thank you for staying with me. Through every tide, high or low, I'll give you the loveliest pearl bubble I have!"],
        time: {
          dawn: ["Morning! The sea has just brightened, and my pearl holds a little patch of pink dawn sky.", "The dawn mist is still hanging around. I'll hold my fins up and catch the first tide-light for you."],
          morning: ["Good morning! The sun is pouring into the cove, and every little wave tastes sweet.", "Look, that gleam beside the coral tree—doesn't it look just like a bubble I blew?"],
          afternoon: ["The afternoon tidal pool is so warm... I nearly fell asleep hugging a bubble.", "The sun is high and the water is all sparkles. Let's go chase the waves!"],
          dusk: ["Dusk is here! The sunset turned the sea orange, and even my bubbles look like tiny suns.", "Look at the pearl lanterns on the coral arch—they're lighting up one by one. So cozy!"],
          twilight: ["The sky has turned a minty blue, and my pearl bubbles are glowing all by themselves.", "The twilight pool is so quiet. All you can hear is my little bubbles going pop, pop."],
          night: ["Good night... I've turned my pearl's glow down soft, so we can share sweet dreams.", "The stars have settled in the tidal pool. I'll blow my bubbles very quietly so they don't wake them."]
        }
      }
    }
  },
  pinch: {
    id: "pinch",
    world: "tidelume",
    color: "#ff9a73",
    tag: { zh: "珊瑚 · 钳花", en: "coral · blossom claw" },
    names: { zh: ["苞芽蟹", "初花钳", "花冠蟹"], en: ["Budsprout Crab", "Blossom Pincer", "Crownbloom Crab"] },
    intro: {
      zh: "它把潮湾最甜的阳光酿成花，举着两只钳子把花冠一点点戴高。",
      en: "It brews the cove's sweetest sunlight into blossoms, lifting its claws to wear a taller crown."
    },
    lines: {
      zh: {
        greet: ["咔嗒咔嗒！你好，我是苞芽蟹。我的两把小钳子，会种出潮湾最甜的花哦。", "你回来啦？我刚给头顶的花苞浇了一点晨露，它又鼓了一点。"],
        pat: ["嘿嘿，壳上暖乎乎的……你的手像上午的潮水。", "摸摸壳就好，别碰歪我辛苦戴好的小花苞呀。", "你在的时候，花瓣都好像开得更用力了一点。"],
        dream: ["咔嗒……梦里有一整座开满珊瑚花的小岛……", "（钳子轻轻夹了夹垫子）……我的花苞……再晒一会儿太阳……"],
        lift: ["哇——我举着花苞飞起来啦！像一盆被端起来的小盆栽。", "举高一点吧，让潮湾的风先替我梳一梳花瓣。"],
        drop: ["咔嗒，稳稳落地！两只钳子和花苞都好好的。", "谢谢接住我，珊瑚色的脚脚踩得可牢了。"],
        eat: ["蜜金阳光团子！咔嗒咔嗒，还有一股潮柚子的甜味。", "多吃一点，花冠才能一层一层开得更高呀。", "这是用退潮后的海盐和日光烤的，对不对？太好吃啦！"],
        play: ["看我的钳花礼炮——咔嗒一下，就炸出一圈小花瓣！", "来玩接花瓣吧！我用两只钳子抛给你，可要接稳哦。", "我要横着走出一朵花的形状给你看！……哎呀，左脚绊右脚了。"],
        clean: ["拿小刷子刷一刷蟹壳，亮得能照出珊瑚树啦！", "花苞也洗得粉粉的，水珠正沿着花瓣打滚呢。", "洗得干干净净，连钳子都香香的，像沾了花蜜。"],
        hungry: ["咔嗒……没力气举钳子了，头顶的小花苞也蔫蔫的。", "好饿哦……花瓣都没颜色了，哪里还能开得出来呀。"],
        bored: ["潮湾里的小鱼都游远了……你来陪我夹花瓣好不好？", "我的两只钳子闲得直咔嗒响，你听见了吗？"],
        dirty: ["呜哇，壳缝里全是沙子和泥，刷起来也不方便……", "我的花苞脏了，这样怎么见珊瑚树呀……"],
        evolve: ["咔嗒！花开啦！我的头顶现在有一整圈花瓣，像戴着一顶小皇冠！", "你看你看，两只钳子也更大更有力了，可以为你举起阳光啦！"],
        level: ["我的钳子更稳了，花苞也悄悄抬高了！", "咔嗒，刚刚有一片新花瓣冒了个尖，是在为我庆祝吗？"],
        dizzy: ["咔嗒咔嗒……两只钳子怎么一直在绕圈，分不清哪只是哪只了……", "转得我眼花，头顶的花瓣变成好多好多片了……"],
        ok: ["壳亮钳利，花苞饱饱的，今天也是神气的小花蟹！", "潮湾的阳光刚刚好，我的花瓣正晒得暖烘烘的。"],
        max: ["花开满冠啦！我是花冠蟹，这顶珊瑚色的花冠，是我把潮湾最甜的日光一朵朵酿出来的。", "谢谢你陪我从小小的苞芽蟹长成现在的样子。这顶花冠，我想一直为你戴着。"],
        time: {
          dawn: ["早安！粉色的晨雾正绕着珊瑚拱门打转，像一朵朵会走路的小花。", "朝光刚刚照到我的花瓣，一片一片亮起来啦。咦，潮池上还有露珠呢。"],
          morning: ["上午的水好清呀！我能从里面看见每一盏珍珠灯的倒影。", "蜜金色的潮线亮晶晶的，今天好想把一篮子阳光都酿成花。"],
          afternoon: ["午后的太阳把珊瑚树照得红彤彤的。我最想在这儿一边晒壳一边打盹。", "潮池边的石头被晒暖了，来坐一会儿吧，风里都是盐和花的香味。"],
          dusk: ["橘子色的晚霞把我的花瓣和海水一起烘暖了，该亮出我的花冠啦！", "瞧，珊瑚拱门上的珍珠灯亮起来了，我举起钳子跟它们打招呼。"],
          twilight: ["薄暮里，海藻变成了温柔的青绿色，我的粉色花瓣还是很显眼吧？", "潮水染上淡紫色了，跟紧我，花心里的金光会替我们照路。"],
          night: ["晚安……珊瑚树和我都歇下了，花瓣也悄悄合拢了。", "只有珍珠灯和月亮还醒着。我的壳里暖烘烘的，你也要睡个好觉哦。"]
        }
      },
      en: {
        greet: ["Click-click! Hello, I'm a Budsprout Crab. These two little claws grow the sweetest flowers in the cove.", "You're back? I just gave the bud on my head a sip of morning dew—it's a little rounder now."],
        pat: ["Hehe, my shell feels all warm... your hand is like the morning tide.", "Just pat my shell, please—don't tip the little bud I grew so carefully!", "When you're here, even my petals seem to bloom a little harder."],
        dream: ["Click... I'm dreaming of an island covered in coral blossoms...", "(claws gently pinch the mat) ...my bud... just a little more sun..."],
        lift: ["Whoa—I'm holding my blossom up in the air! Like a little potted plant being lifted!", "Lift me higher—let the cove breeze comb my petals first."],
        drop: ["Click, a steady landing! Both claws and my blossom are in one piece.", "Thanks for catching me. My coral-colored feet are planted nice and firm."],
        eat: ["Honey-gold sunshine dumplings! Click-click, with a sweet little tide-citrus zing.", "One more bite, so my flower crown can unfold taller, layer by layer!", "Did you bake these with low-tide sea salt and daylight? They're delicious!"],
        play: ["Watch my blossom-claw salute—click, and out pops a ring of petals!", "Let's play catch the petals! I'll toss them with both claws, so catch them carefully.", "I'm going to walk sideways in the shape of a flower! ...Oops, left foot tripped over right."],
        clean: ["Give my shell a little scrub—it's so bright I can see the coral tree in it!", "My bud is all pink and clean, and drops are rolling down its petals.", "Squeaky clean, and even my claws smell sweet, like nectar."],
        hungry: ["Click... I can't lift my claws anymore, and the bud on my head is drooping.", "I'm so hungry... my petals have lost their color. How can I bloom like this?"],
        bored: ["All the little fish have swum away... will you play petals with me?", "My claws are so bored they keep clicking. Can you hear them?"],
        dirty: ["Oh no, there's sand and mud in every crack of my shell...", "My blossom got dirty. I can't let the coral tree see me like this..."],
        evolve: ["Click! It's blooming! I have a whole ring of petals now, like a little crown!", "Look, look—my claws are bigger and stronger too. I can hold up the sunshine for you!"],
        level: ["My claws feel steadier, and my bud has crept up a little higher!", "Click—a new petal just peeked out. Is it celebrating for me?"],
        dizzy: ["Click-click... my two claws keep going in circles. I can't tell which one is which...", "Everything is spinning, and my petals have turned into so many, many petals..."],
        ok: ["Bright shell, sharp claws, full bud—I'm a very dashing little crab today!", "The cove sunshine is just right, and my petals are toasty warm."],
        max: ["My flower crown is full at last! I'm a Crownbloom Crab, and every petal in this coral-pink crown was brewed from the cove's sweetest sunlight.", "Thank you for staying with me from a tiny Budsprout Crab to who I am now. I want to keep wearing this crown for you."],
        time: {
          dawn: ["Good morning! Ribbons of pink mist are curling around the coral arch like little walking flowers.", "The dawn light has just reached my petals, brightening them one by one. Oh, and there's dew on the tidal pool!"],
          morning: ["Such clear water this morning! I can see every pearl lantern reflected in it.", "The honey-gold tide line is sparkling. I'd love to brew a whole basket of sunlight into blossoms today."],
          afternoon: ["The afternoon sun makes the coral tree glow red. I'd love to bask my shell and nap right here.", "The rocks beside the pool are toasty warm. Come sit—the breeze smells of salt and flowers."],
          dusk: ["The orange sunset has warmed both my petals and the sea. Time to show off my crown!", "Look, the pearl lanterns on the coral arch are lighting up. I'll raise my claws to say hello."],
          twilight: ["The kelp has gone a gentle teal in the dusk, and my pink petals still stand out, don't they?", "The tide is turning violet. Stay close—the golden heart of my flower will light our way."],
          night: ["Good night... the coral tree and I are both resting now, and my petals have folded softly shut.", "Only the pearl lanterns and the moon are still awake. My shell is warm and cozy—sleep well."]
        }
      }
    }
  },
  kelp: {
    id: "kelp",
    world: "tidelume",
    color: "#ffc85c",
    tag: { zh: "潮光 · 穗冠", en: "tideglow · frond crest" },
    names: { zh: ["潮芽穗", "流金穗", "珠焰冠龙"], en: ["Tide Sprout", "Gilded Frond", "Pearlflame Crown Dragon"] },
    intro: {
      zh: "它沿着潮线收集细碎的金光，把每一缕都养成头上会发亮的穗。",
      en: "It gathers glints of gold along the tideline and grows them into the luminous fronds on its crown."
    },
    lines: {
      zh: {
        greet: ["你好呀，我是潮芽穗。退潮的时候，我最喜欢沿着金色的潮线捡小小的光。", "你来啦！看，我头顶的嫩芽刚刚接住了一滴会发亮的潮露。"],
        pat: ["唔……像海风轻轻拂过，头顶的小芽都要跟着晃起来了。", "顺着鳞片摸好吗？那里藏着潮线送我的第一点金光。", "你回来啦。我刚刚许了个愿，希望今天的潮水把好消息带给你。"],
        dream: ["呼……梦里有一整片金色的潮线，一直通到月亮下面……", "（顶芽轻轻一颤）……那点光……我还要捡回来……"],
        lift: ["哇，我离海面好远！原来潮湾从高处看，像一枚亮晶晶的贝壳。", "举高吧，也许我能看见更远的地方有没有新的金光。"],
        drop: ["咚——我稳稳落在潮池的石垫上了，顶芽还在！", "谢谢你接住我，尾巴绕好了，金光也没撒。"],
        eat: ["海苔金粉团！嚼起来沙沙的，像吃掉了一小口晚霞。", "这枚亮亮的小果子，是潮湾晒过的糖吗？我想留一颗给顶芽当礼物。", "再吃一口，我攒的光就够让头上的穗再长高一截啦！"],
        play: ["来追我的尾巴尖！它转起来，会画出一圈金色的潮线哦。", "接住啦——我把一枚亮晶晶的小贝壳轻轻抛给你，可不要让它掉进水里。", "我们在沙地上踩一串小脚印吧，退潮时它们会盛满亮亮的阳光。"],
        clean: ["冲一冲，薄荷色的叶子和金色的鳞片都亮起来啦！", "洗去细细的沙，顶芽终于可以好好呼吸潮水的味道了。", "擦干净啦，你看我的尾巴尖，像不像刚被浪花擦过的星星？"],
        hungry: ["唔……肚子空空的，顶芽都没力气接住金光了。", "好饿……鳞片的光都暗下去，尾巴也卷得松松的。"],
        bored: ["潮水一波一波数了好多遍……你能陪我坐一会儿吗？", "沙粒在爪边滚来滚去，好像都在等你说一个故事。"],
        dirty: ["沙子黏在鳞片上，连我的金光都灰扑扑的了……", "脏兮兮的尾尖卷不动了，这样怎么沿着潮线去找光呀……"],
        evolve: ["看呀！我的顶芽长成一片弯弯的叶子，像把海风梳成了一道浪！", "我长大一些了，头顶的穗收到了好多金色的光，整片都在发亮呢。"],
        level: ["我的叶子更厚实了，能藏住更多亮晶晶的小光点。", "尾巴尖暖了一下，我又长高了一点点！"],
        dizzy: ["呜……潮水怎么在转圈，头顶的叶子也像风车一样转起来了……", "眼前有好多小光点在飞，我分不清哪一颗才是我的了……"],
        ok: ["鳞片亮亮的，叶子舒展着，潮光正好落在我的头顶。", "今天攒了满满一身金光，感觉自己从尾巴尖到顶芽都暖洋洋的。"],
        max: ["满级啦！我的叶扇全展开了，像一顶会发光的小王冠，中间那颗珠焰是我最宝贝的光。", "谢谢你把小小的我养成珠焰冠龙。从今以后，我会把这顶冠上的金光照得更远，陪你走过每一个退潮和归来。"],
        time: {
          dawn: ["早安……退潮后的沙滩湿湿的，晨雾把每一颗小石子都洗得很亮。", "天边红红的，我把叶子伸展开一点，接了一捧第一缕光——分你一半。"],
          morning: ["上午好！珊瑚拱门上的珍珠灯还没完全熄灭，水面就已经蓝得像宝石了。", "潮水清清的，能看见小珊瑚花在礁石边轻轻摇。今天的潮线一定藏着好多金子一样的颜色。"],
          afternoon: ["午后好安静呀，太阳把潮池晒成了蜜糖色。我的叶子都快像小猫一样眯眼了。", "午后暖风里有薄荷海藻的清香，我们在珊瑚树影里歇歇脚吧。"],
          dusk: ["黄昏啦！快看珊瑚树后的太阳，像一颗正慢慢沉进海里的金色泡珠。", "退潮把天空的橘色都收进了水里，一道道潮线都是甜的。我得多看一会儿，把它记下来。"],
          twilight: ["薄暮的风凉丝丝的，海水变成了温柔的紫色，礁洞里的珍珠灯像小星星一样亮。", "别怕天色暗，你看我的顶芽，它正在替你把最后一点光留到夜里。"],
          night: ["晚安……月亮挂在拱门上，影子和波光都轻轻的。我把金光收好了，你也睡吧。", "嘘——潮池里星星在洗澡，我卷起尾巴，悄悄替它们守着这片安静。"]
        }
      },
      en: {
        greet: ["Hello there, I'm a Tide Sprout. At low tide I love following the golden line of foam and picking up little gleams of light.", "You're here! Look—the little sprout on my head just caught a glowing drop of tide-dew."],
        pat: ["Mm... like a gentle sea breeze. Even the little sprout on my head sways along.", "Would you stroke along my scales? That's where I keep the first gold gleam the tide ever gave me.", "Welcome back. I just made a wish that today's tide would bring you good news."],
        dream: ["Zzz... I'm dreaming of a golden tideline that leads all the way under the moon...", "(the crown sprout twitches) ...that gleam... I still have to catch it..."],
        lift: ["Whoa, I'm so far above the sea! So the cove looks like a sparkling shell from up here.", "Lift me high—maybe I can see farther and spot new gold gleams on the horizon."],
        drop: ["Thump—I landed safely on the tide-pool stone, and my sprout is still here!", "Thanks for catching me. My tail is curled neatly, and not a drop of gold spilled."],
        eat: ["Sea-moss gold-dust dumplings! They crunch like a tiny mouthful of sunset.", "This little shiny berry—did the cove sweeten it with sunshine? I want to save one for my sprout.", "One more bite, and I'll have gathered enough light to grow my crest a little taller!"],
        play: ["Chase the tip of my tail! When it spins, it draws a golden tideline in the air!", "Catch—I'm tossing you a tiny bright shell. Mind that it doesn't splash into the water!", "Let's leave a trail of little prints in the sand. When the tide goes out, they fill up with sparkling sunlight."],
        clean: ["A quick rinse, and my mint leaves and gold scales are both shining!", "All the fine sand is washed away, and my crown sprout can finally breathe in the sea air again.", "All dry! Does my tail tip look like a little star just wiped clean by a wave?"],
        hungry: ["Mm... my tummy's empty, and my sprout hasn't the strength to catch any gold light.", "So hungry... my scales have lost their shine, and my tail hangs loose."],
        bored: ["I've counted the waves over and over... will you sit with me for a while?", "The grains of sand keep tumbling past my feet, as if they're all waiting for you to tell a story."],
        dirty: ["Sand is sticking to my scales, and even my gold gleams look grey...", "My grubby tail tip won't curl properly. How can I go looking for light along the tideline like this?"],
        evolve: ["Look! My sprout has become a long curved leaf, like a wave the sea breeze combed into shape!", "I've grown a little, and my crest has gathered lots of gold light. The whole thing is glowing!"],
        level: ["My leaves are thicker now, and they can hold more tiny bright gleams.", "A little warmth at my tail tip—and I grew a tiny bit taller!"],
        dizzy: ["Oh... why is the tide spinning in circles, and why are my leaves turning like a windmill...", "So many little sparkles are flying around. I can't tell which one is mine anymore..."],
        ok: ["Bright scales, relaxed leaves, and the tide-light is resting right on my head.", "I've gathered a whole body of gold light today. From my tail tip to my sprout, I feel warm all over."],
        max: ["Max level! My leaf fan is open wide like a glowing little crown, and the pearl flame in its center is my most treasured light.", "Thank you for raising tiny little me into a Pearlflame Crown Dragon. From now on I'll send the golden light of this crown even farther, with you through every ebb and return of the tide."],
        time: {
          dawn: ["Good morning... the low-tide sand is damp, and the dawn mist has washed every pebble bright.", "The horizon is pink. I've spread my leaves a little to catch the very first light—here, half is for you."],
          morning: ["Good morning! The pearl lanterns on the coral arch haven't quite gone out, and already the water is blue as a jewel.", "The tide is so clear you can see little coral blossoms swaying beside the rocks. Today's tideline must be hiding lots of gold-colored light."],
          afternoon: ["The afternoon is so quiet, and the sun has warmed the pool to the color of honey. My leaves are nearly squinting like a sleepy cat.", "The warm breeze carries the scent of mint kelp. Let's rest a while in the coral tree's shade."],
          dusk: ["Dusk already! Look at the sun behind the coral tree—it's like a golden bubble pearl sinking slowly into the sea.", "The ebb tide has collected all the orange of the sky. Every little line of surf tastes sweet. I'll watch a little longer and remember it."],
          twilight: ["The twilight breeze is cool, the sea has turned a gentle violet, and the pearl lanterns in the rocky nook shine like little stars.", "Don't worry that the sky is growing dark. Look at my crown sprout—it's keeping the last bit of light for you into the night."],
          night: ["Good night... the moon rests on the coral arch, and the shadows and glimmers are all soft. I've tucked my gold light away. Sleep well.", "Shh—the stars are bathing in the tidal pool. I've curled up my tail to keep quiet watch over this little peace for them."]
        }
      }
    }
  }
};

export function speciesName(sp: Species, stage: 1 | 2 | 3, lang: Lang): string {
  return SPECIES[sp].names[lang][stage - 1];
}
