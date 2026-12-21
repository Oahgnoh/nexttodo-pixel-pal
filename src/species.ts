/** Every species: the three original starters in the first home, three more original worlds, and the Pokémon families in their worlds. */
import { POKEMON_FAMILIES } from "./pokemon-sprites";
import { POKEMON2_FAMILIES } from "./pokemon2-sprites";
import { POKEMON3_FAMILIES } from "./pokemon3-sprites";
import { POKEMON4_FAMILIES } from "./pokemon4-sprites";
import { ROCO_FAMILIES } from "./roco-sprites";
import { STARREST_FAMILIES } from "./starrest-sprites";
import { SUGARJAR_FAMILIES } from "./sugarjar-sprites";
import { SHANHAI_FAMILIES } from "./shanhai-sprites";
import type { DayPart } from "./core";

/** A world is the set of companions that share one hatch pool; picked in the settings page. */
export type World = "origin" | "starrest" | "sugarjar" | "shanhai" | "pokemon" | "pokemon2" | "pokemon3" | "pokemon4" | "roco";
export type PokeId = (typeof POKEMON_FAMILIES)[number] | (typeof POKEMON2_FAMILIES)[number] | (typeof POKEMON3_FAMILIES)[number] | (typeof POKEMON4_FAMILIES)[number];
export type RocoId = (typeof ROCO_FAMILIES)[number];
export type StarId = (typeof STARREST_FAMILIES)[number];
export type SugarId = (typeof SUGARJAR_FAMILIES)[number];
export type ShanId = (typeof SHANHAI_FAMILIES)[number];
export type OriginId = "sprout" | "ember" | "aqua";
export type EmbeddedId = PokeId | RocoId | StarId | SugarId | ShanId;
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

export const WORLDS: World[] = ["origin", "starrest", "sugarjar", "shanhai", "pokemon", "pokemon2", "pokemon3", "pokemon4", "roco"];
export const ORIGIN_IDS: OriginId[] = ["sprout", "ember", "aqua"];
export const SPECIES_IDS: Species[] = [...ORIGIN_IDS, ...STARREST_FAMILIES, ...SUGARJAR_FAMILIES, ...SHANHAI_FAMILIES, ...POKEMON_FAMILIES, ...POKEMON2_FAMILIES, ...POKEMON3_FAMILIES, ...POKEMON4_FAMILIES, ...ROCO_FAMILIES];
export const SPECIES_IDS_BY_WORLD: Record<World, Species[]> = {
  origin: [...ORIGIN_IDS],
  starrest: [...STARREST_FAMILIES],
  sugarjar: [...SUGARJAR_FAMILIES],
  shanhai: [...SHANHAI_FAMILIES],
  pokemon: [...POKEMON_FAMILIES],
  pokemon2: [...POKEMON2_FAMILIES],
  pokemon3: [...POKEMON3_FAMILIES],
  pokemon4: [...POKEMON4_FAMILIES],
  roco: [...ROCO_FAMILIES]
};

/** True for species backed by embedded sprite frames (every world except the original home). */
export function hasSpriteFrames(sp: Species): sp is EmbeddedId {
  return (
    (POKEMON_FAMILIES as readonly string[]).includes(sp) ||
    (POKEMON2_FAMILIES as readonly string[]).includes(sp) ||
    (POKEMON3_FAMILIES as readonly string[]).includes(sp) ||
    (POKEMON4_FAMILIES as readonly string[]).includes(sp) ||
    (ROCO_FAMILIES as readonly string[]).includes(sp) ||
    (STARREST_FAMILIES as readonly string[]).includes(sp) ||
    (SUGARJAR_FAMILIES as readonly string[]).includes(sp) ||
    (SHANHAI_FAMILIES as readonly string[]).includes(sp)
  );
}

export function isWorld(v: unknown): v is World {
  return (
    v === "origin" || v === "starrest" || v === "sugarjar" || v === "shanhai" || v === "pokemon" || v === "pokemon2" || v === "pokemon3" || v === "pokemon4" || v === "roco"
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
  star: {
    id: "star",
    world: "starrest",
    color: "#E2AE3C",
    tag: { zh: "星", en: "Star" },
    names: { zh: ["星团", "星芒兽", "星冠兽"], en: ["Starlet", "Starhorn", "Starcrest"] },
    intro: { zh: "爱数星星的小不点，头顶那颗星会跟着心情一闪一闪。", en: "A tiny star-counter; the star on its head twinkles with its mood." },
    lines: {
      zh: {
        greet: ["一闪一闪……我是星团，请多关照！", "你好呀，今晚的星星我替你数好了。"],
        pat: ["嗯！摸得我头顶的星都亮了一点。", "再摸一下嘛，像流星划过一样舒服。", "你回来啦！我等得星星都困了。"],
        dream: ["呼……梦里我在星河里游泳……", "（头顶的星一闪一闪）……再睡一小会儿。"],
        lift: ["哇！离星星更近了！", "举高高！我能碰到月亮吗？"],
        drop: ["稳稳落地，星星没掉！", "嘿，落地满分！"],
        eat: ["星屑一样的小饼干！", "唔，甜甜的，吞下去会发光吗？", "再来一小口，就一口！"],
        play: ["来比赛数星星吧！", "接住我的小星光——接住啦！", "看，我刚刚又亮了一下！"],
        clean: ["擦得亮晶晶的，比星星还亮。", "洗好啦，光都变干净了。", "香香的，这样才配得上夜空嘛。"],
        hungry: ["星星都暗下去了……肚子好饿。", "饿得连光都闪不动了……"],
        bored: ["没人陪我数星星，好无聊……", "给我讲个故事嘛，要关于星星的。"],
        dirty: ["身上灰扑扑的，星都照不亮了。", "脏兮兮的……光都闷住了。"],
        evolve: ["看！我的星芒长出来了！", "我变得更亮了，能照得更远啦！"],
        level: ["光又亮了一点点。", "我又长大一点啦！"],
        dizzy: ["眼……眼前全是转圈的小星星……", "晕乎乎的，星星都在打转……"],
        ok: ["闪闪发亮，今天的夜空最棒！", "精神满满，星光全开！"],
        max: ["满级啦！从今以后，我替你守着每一个夜晚。", "谢谢你一直陪我看星星，我会一直为你亮着。"]
      },
      en: {
        greet: ["Twinkle, twinkle... I'm Starlet, nice to meet you!", "Hello! I counted tonight's stars for you already."],
        pat: ["Mm! The star on my head glows a little brighter.", "One more pat, it feels like a shooting star.", "You're back! I waited so long I almost dozed off."],
        dream: ["Zzz... I'm swimming in a river of stars...", "(the star twinkles) ...just a little longer."],
        lift: ["Whoa! I'm closer to the stars!", "Higher! Can I touch the moon?"],
        drop: ["Landed steady, didn't lose my star!", "Hey, a perfect landing!"],
        eat: ["Little star-dust biscuits!", "Mm, so sweet. Will I glow after eating this?", "One more tiny bite, just one!"],
        play: ["Let's count stars together!", "Catch my little starlight - caught it!", "Look, I just twinkled again!"],
        clean: ["All polished, brighter than a star.", "All washed, even my light is cleaner.", "Sweet-smelling. That's how to match the night sky."],
        hungry: ["My star is dimming... I'm so hungry.", "Too hungry to twinkle..."],
        bored: ["Nobody to count stars with, so bored...", "Tell me a story, about stars please."],
        dirty: ["All dusty, my light can't shine through.", "So dirty... even my glow feels stuffy."],
        evolve: ["Look! My star rays have grown!", "I shine brighter, I can light the way farther!"],
        level: ["My light got a little brighter.", "I grew a little more!"],
        dizzy: ["My eyes... full of swirling little stars...", "So dizzy, the stars are spinning..."],
        ok: ["Sparkling bright, tonight's sky is the best!", "Full of energy, starlight at full power!"],
        max: ["Maxed out! From now on, I'll keep watch over every night for you.", "Thank you for stargazing with me. I'll always shine for you."]
      }
    }
  },
  luna: {
    id: "luna",
    world: "starrest",
    color: "#C9B26B",
    tag: { zh: "月", en: "Moon" },
    names: { zh: ["月团", "月牙兽", "月轮兽"], en: ["Moonlet", "Moonhorn", "Mooncrest"] },
    intro: { zh: "抱着月牙打盹，慢吞吞的；长大了身后会升起一整轮圆月。", en: "Naps hugging a crescent moon; when grown, a full moon rises behind it." },
    lines: {
      zh: {
        greet: ["唔……我是月团，请多指教，我先打个哈欠。", "晚上好呀，今天的月光刚刚好。"],
        pat: ["再摸一摸……我就快睡着了。", "慢一点也没关系，慢慢摸。", "你回来啦……我刚打了个盹。"],
        dream: ["呼……梦里的月亮是甜的……", "（抱着月牙翻了个身）……别吵。"],
        lift: ["哇，月亮被举起来了。", "慢些、慢些，我有点沉。"],
        drop: ["安全着陆，月牙还在怀里。", "嗯……落地了。"],
        eat: ["糯糯的月团子！", "唔，凉丝丝的，像月光一样。", "再来一点点，剩下的留到晚上吃。"],
        play: ["来追我的月光吧。", "捉迷藏？我躲进月影里。", "陪你玩一会儿，然后一起打盹。"],
        clean: ["洗得白白软软的，像月亮一样。", "洗好啦，月光都亮了几分。", "嗯，干净了，抱起来更舒服。"],
        hungry: ["肚子饿的时候，月牙都瘪了……", "好饿呀，月光都变淡了……"],
        bored: ["有点无聊，能陪我发发呆吗？", "月牙挂不住了，想和你待着。"],
        dirty: ["身上沾了灰，月光都灰了。", "脏了，月牙也暗沉沉的……"],
        evolve: ["看……我头顶的月牙变大了！", "身后好像亮起了什么，是月光吗？"],
        level: ["又长大了一点点。", "月牙又饱满了一点。"],
        dizzy: ["头晕……眼前有两轮月亮……", "转圈圈……月亮也在转吗……"],
        ok: ["清清爽爽的，正好赏月。", "精神不错，月光也温柔。"],
        max: ["满级了……我身后有一整轮圆月，会照着你的每个夜晚。", "谢谢你一直陪着我，月光和你都在，真好。"]
      },
      en: {
        greet: ["Mm... I'm Moonlet, nice to meet you. I'll yawn first.", "Good evening, the moonlight is just right tonight."],
        pat: ["One more... I'm about to fall asleep.", "No rush, pat slowly.", "You're back... I just took a little nap."],
        dream: ["Zzz... in my dream the moon tastes sweet...", "(hugs its crescent and turns over) ...let me sleep."],
        lift: ["Whoa, the moon is being lifted!", "Slow, I'm a little heavy."],
        drop: ["Safe landing, the crescent is still in my arms.", "Mm... landed."],
        eat: ["Squishy moon rice balls!", "Mm, cool and soft, like moonlight.", "Just a bit more, save the rest for tonight."],
        play: ["Chase my moonlight.", "Hide and seek? I'll hide in the moon shadow.", "Play a while, then nap together."],
        clean: ["Washed white and soft, like the moon.", "All washed, my moonlight got a bit brighter.", "Mm, clean now. Nicer to hug."],
        hungry: ["When I'm hungry even my crescent deflates...", "So hungry, my moonlight is fading..."],
        bored: ["A bit bored, would you daydream with me?", "My crescent can't hang on... I want to be with you."],
        dirty: ["Dust on me, the moonlight turns grey.", "So dirty, my crescent looks dull too..."],
        evolve: ["Look... the crescent on my head grew!", "Something lights up behind me - is that moonlight?"],
        level: ["A little bigger again.", "My crescent is fuller now."],
        dizzy: ["Dizzy... I see two moons...", "Spinning... is the moon spinning too..."],
        ok: ["Fresh and calm, perfect for moon watching.", "Feeling good, and the moonlight is gentle."],
        max: ["Maxed out... A full moon rises behind me and will light every night for you.", "Thank you for staying with me. The moonlight and you are both here."]
      }
    }
  },
  cloud: {
    id: "cloud",
    world: "starrest",
    color: "#9C92DB",
    tag: { zh: "云", en: "Cloud" },
    names: { zh: ["云团", "云绒兽", "云海兽"], en: ["Cloudlet", "Cloudwool", "Skycrest"] },
    intro: { zh: "软绵绵地飘着，走两步就打个哈欠；成体身边会落下几滴小水珠。", en: "Light and fluffy, yawns after two steps; grown ones leave little raindrops behind." },
    lines: {
      zh: {
        greet: ["飘呀飘……我是云团，你好呀～", "嗨，我飘过来找你啦。"],
        pat: ["软乎乎的吧？我也喜欢被你摸。", "唔……像躺在棉花里一样。", "你回来啦，我等得像朵乌云了。"],
        dream: ["呼……梦到自己在天上飘……", "（蜷成一小团云）……再飘一会儿。"],
        lift: ["哇！我好像更轻了！", "举高高的话，会不会飞走呀？"],
        drop: ["落地……咦，我怎么一点都不疼？", "我是一朵云，落地也是软软的。"],
        eat: ["像露水一样的小零食！", "唔，凉丝丝的，云都要化开了。", "再来一口，我在长身体呢。"],
        play: ["一起在草地上滚一滚吧！", "看我能飘多高！", "接住我，我是一朵云！"],
        clean: ["洗了个云朵澡，蓬松极了。", "洗好啦，白得能反光。", "湿湿的也没关系，我会自己晾干。"],
        hungry: ["饿得连飘都飘不动了……", "肚子空空的，乌云要来了……"],
        bored: ["没人陪我飘，好无聊呀。", "我想出去转转，陪我好不好？"],
        dirty: ["灰扑扑的，快变成乌云了。", "身上脏脏的，要下雨的前兆吗……"],
        evolve: ["看，我的云绒更蓬松啦！", "我好像能飘得更高、更远了！"],
        level: ["又轻快了一点。", "我长高了一点点哦。"],
        dizzy: ["晕……我转成一团旋涡云了……", "转圈转得我要下雨了……"],
        ok: ["飘飘悠悠，心情晴朗。", "状态超棒，随时可以起飞！"],
        max: ["满级啦！我是一整片云海，会为你遮阳，也会为你落几滴小雨。", "谢谢你一直陪着我飘，以后我们就一起在天空里散步吧。"]
      },
      en: {
        greet: ["Floating along... I'm Cloudlet, hello~", "Hi, I drifted over to see you."],
        pat: ["Fluffy, right? I like being patted too.", "Mm... like lying in cotton.", "You're back! I waited so long I almost turned into a grey cloud."],
        dream: ["Zzz... I dreamt I was floating in the sky...", "(curls into a tiny cloud) ...float a little longer."],
        lift: ["Whoa! I feel even lighter!", "If you lift me high, will I float away?"],
        drop: ["Landing... huh, it doesn't hurt at all?", "I'm a cloud, even my landing is soft."],
        eat: ["Snacks like dewdrops!", "Mm, cool and fresh, I'm about to melt.", "One more bite, I'm growing!"],
        play: ["Let's roll on the grass together!", "Look how high I can float!", "Catch me, I'm a cloud!"],
        clean: ["Had a cloud bath, so fluffy now.", "All washed, white enough to reflect light.", "A bit wet is fine, I'll dry off on my own."],
        hungry: ["Too hungry to even float...", "Empty tummy, a dark cloud is coming..."],
        bored: ["Nobody to float with, so bored.", "I want to go out and drift, come with me?"],
        dirty: ["All grey, I'm turning into a storm cloud.", "So dusty... is it about to rain on me?"],
        evolve: ["Look, my cloud wool got fluffier!", "I think I can float higher and farther!"],
        level: ["A little lighter on my feet.", "I grew a tiny bit taller."],
        dizzy: ["Dizzy... I spun into a swirl cloud...", "Spinning so fast I'm about to rain..."],
        ok: ["Drifting along, sunny mood.", "In great shape, ready to take off!"],
        max: ["Maxed out! I'm a whole sea of clouds now; I'll shade you from the sun and drop a little rain for you.", "Thank you for floating along with me. Let's stroll across the sky together."]
      }
    }
  },
  cream: {
    id: "cream",
    world: "sugarjar",
    color: "#D9B96A",
    tag: { zh: "奶", en: "Cream" },
    names: { zh: ["奶团", "奶旋兽", "奶油王"], en: ["Creamlet", "Creamwhirl", "Buttercrest"] },
    intro: { zh: "奶香奶香的，头顶总顶着一朵小奶油；成体顶着布丁杯和一颗樱桃。", en: "Smells of cream; always balancing a dollop of whipped cream on its head." },
    lines: {
      zh: {
        greet: ["奶香奶香的奶团报到！", "你好呀，我刚从奶油罐里探出头来。"],
        pat: ["摸头可以，别把奶油蹭掉哦。", "轻轻的，奶油会晃的～", "你回来啦！我头顶的奶油等你很久了。"],
        dream: ["呼……梦里有好多好多奶油……", "（头顶的奶油歪了一点）……嗯，再睡一下。"],
        lift: ["哇！奶油要掉啦！", "举高可以，稳一点、稳一点！"],
        drop: ["安全落地，奶油没歪！", "完美！奶油还稳稳顶着呢。"],
        eat: ["甜甜的糖霜！我最爱了！", "嗯……奶味浓浓的，好幸福。", "再来一口，奶油会更蓬松的。"],
        play: ["来玩奶油大战吧！……开玩笑的。", "转圈圈！看我的奶油会不会晃。", "陪我玩嘛，我分你一口奶油。"],
        clean: ["洗得干干净净，更香了。", "洗好啦，奶油又要重新打发了。", "清爽多了，奶油更白了。"],
        hungry: ["饿得头顶的奶油都塌了……", "肚子好空，奶油旋都打不起来……"],
        bored: ["好无聊，奶油都要化掉了。", "陪我玩一会儿嘛，或者给我加点糖。"],
        dirty: ["奶油沾灰了……不好看了。", "身上脏脏的，快帮我洗洗嘛。"],
        evolve: ["看！我的奶油旋变大了！", "我好像越来越像甜点店的主角了！"],
        level: ["奶味更浓了一点！", "奶油更蓬松啦。"],
        dizzy: ["晕乎乎的……奶油旋出来了……", "转得我奶油都分家了……"],
        ok: ["香香甜甜，状态满分！", "蓬松柔软，刚刚好。"],
        max: ["满级啦！我现在是奶油王，头顶布丁杯和一颗红樱桃！", "谢谢你把我养得这么甜，以后每天都给你加点甜。"]
      },
      en: {
        greet: ["Creamlet, smelling sweet, reporting in!", "Hello! I just poked my head out of the cream jar."],
        pat: ["You can pat my head, just don't knock the cream off.", "Gently, the cream will wobble~", "You're back! The cream on my head has been waiting for you."],
        dream: ["Zzz... so much cream in my dream...", "(the cream tilts a bit) ...mm, a little longer."],
        lift: ["Whoa! The cream is going to fall!", "You can lift me, just go steady!"],
        drop: ["Safe landing, the cream didn't tilt!", "Perfect! The cream is still balanced."],
        eat: ["Sweet icing! My favorite!", "Mm... rich and creamy, so happy.", "One more bite and my cream will be fluffier."],
        play: ["Cream fight! ...Just kidding.", "Spin around! Watch my cream wobble.", "Play with me, I'll share a bite of cream."],
        clean: ["All clean and even sweeter.", "All washed, time to whip the cream again.", "So refreshed, my cream is whiter now."],
        hungry: ["So hungry the cream on my head collapsed...", "Tummy's empty, I can't even whip a swirl..."],
        bored: ["So bored, my cream is about to melt.", "Play with me a while, or add some sugar."],
        dirty: ["Dust got on my cream... it looks bad.", "All dirty, please wash me."],
        evolve: ["Look! My cream swirl got bigger!", "I think I'm becoming the star of the dessert shop!"],
        level: ["The cream tastes richer!", "My cream is fluffier now."],
        dizzy: ["Dizzy... my cream swirl is flying off...", "Spinning so much my cream split apart..."],
        ok: ["Sweet and fragrant, in top shape!", "Fluffy and soft, just right."],
        max: ["Maxed out! I'm the Buttercrest now, with a pudding cup and a red cherry on top!", "Thank you for raising me so sweet. I'll add a little sweetness to your every day."]
      }
    }
  },
  berry: {
    id: "berry",
    world: "sugarjar",
    color: "#E26A86",
    tag: { zh: "莓", en: "Berry" },
    names: { zh: ["莓团", "莓叶兽", "莓果王"], en: ["Berrybun", "Berryleaf", "Berrycrest"] },
    intro: { zh: "酸甜可口，一害羞就脸红；成体戴上草莓叶冠和奶油花边。", en: "Sweet and tangy, blushes at the slightest shyness." },
    lines: {
      zh: {
        greet: ["我、我是莓团……请多关照。", "你好呀……别、别一直盯着我看啦。"],
        pat: ["唔……脸要红了。", "摸吧摸吧……其实我很喜欢。", "你回来啦……我等你好久了。"],
        dream: ["呼……梦见自己泡在糖水里……", "（缩成一小团）……甜甜的梦。"],
        lift: ["哇！我、我会不会掉下去……", "举高高……有点害羞。"],
        drop: ["落地啦……还好没摔到。", "嗯！稳稳的。"],
        eat: ["酸酸甜甜的！好喜欢！", "唔，是糖霜的味道！", "再吃一颗……就一颗。"],
        play: ["来玩捉迷藏吧！", "一起晒太阳吧，甜甜的最配太阳了。", "别、别追我啦……哈哈哈。"],
        clean: ["洗得红扑扑的，亮晶晶！", "洗好啦，叶子上还挂着水珠呢。", "干净了……闻起来酸酸甜甜的。"],
        hungry: ["饿得都要瘪掉了……", "肚子咕咕叫……好丢脸。"],
        bored: ["好无聊……能陪我晒晒太阳吗？", "没人理我，我要变酸了。"],
        dirty: ["身上沾了泥点子……", "脏兮兮的，叶子都蔫了。"],
        evolve: ["看！我头上的叶子长大了！", "我是不是变得更甜、更可爱了？"],
        level: ["糖分又多了一点点！", "我变得更饱满啦。"],
        dizzy: ["晕……眼前全是小草莓……", "转得我叶子都打卷了……"],
        ok: ["红扑扑，甜滋滋，状态满分！", "精神好极了，酸酸甜甜就是我！"],
        max: ["满级啦！我戴上了草莓叶冠和奶油花边！", "谢谢你一直照顾我，我会一直甜甜地陪着你。"]
      },
      en: {
        greet: ["I-I'm Berrybun... nice to meet you.", "Hello... d-don't stare at me like that."],
        pat: ["Mm... my face is turning red.", "Go ahead... I actually like it.", "You're back... I waited so long."],
        dream: ["Zzz... I dreamt I was soaking in syrup...", "(curls into a tiny ball) ...sweet dreams."],
        lift: ["Whoa! W-will I fall?", "Lifted high... a little shy."],
        drop: ["Landed... good thing I didn't fall.", "Mm! Steady."],
        eat: ["Sweet and tangy! I love it!", "Mm, it tastes like icing sugar!", "One more... just one."],
        play: ["Let's play hide and seek!", "Let's sunbathe, sweet things go best with the sun.", "D-don't chase me... haha."],
        clean: ["All rosy and shiny!", "All washed, there are still dewdrops on my leaves.", "Clean now... smells sweet and sour."],
        hungry: ["So hungry I'm shriveling...", "My tummy is rumbling... how embarrassing."],
        bored: ["So bored... will you bask in the sun with me?", "Nobody's here... I'm turning sour."],
        dirty: ["Mud spots on me...", "So dirty, my leaves are drooping."],
        evolve: ["Look! The leaves on my head grew!", "Am I sweeter and cuter now?"],
        level: ["A little more sugar!", "I'm getting rounder and fuller."],
        dizzy: ["Dizzy... little strawberries everywhere...", "Spinning so much my leaves curled up..."],
        ok: ["Rosy and sweet, in top shape!", "Feeling great - sweet and tangy, that's me!"],
        max: ["Maxed out! I'm wearing a strawberry leaf crown and a cream frill!", "Thank you for taking care of me. I'll stay sweetly by your side."]
      }
    }
  },
  cocoa: {
    id: "cocoa",
    world: "sugarjar",
    color: "#7A4E31",
    tag: { zh: "巧", en: "Cocoa" },
    names: { zh: ["巧团", "巧卷兽", "可可王"], en: ["Cocoa", "Cocoacurl", "Cocoacrest"] },
    intro: { zh: "浓浓郁郁，开心就撒一把彩色糖粒；成体戴着巧克力酱王冠和威化棒。", en: "Rich and mellow; sprinkles rainbow sprinkles when happy." },
    lines: {
      zh: {
        greet: ["巧团，浓浓郁郁，请多指教！", "你好，说来你可能不信，我闻起来是甜的。"],
        pat: ["轻点摸，别把我蹭化了。", "唔，舒服……像在可可里打了个滚。", "你回来啦，我等得都快融化了。"],
        dream: ["呼……梦里有一条巧克力河……", "（翻了个身）……嗯，浓浓的。"],
        lift: ["哇，别、别松手，我有点紧张。", "举高！我好像闻到云的味道了。"],
        drop: ["稳稳落地，一点没磕着。", "落地漂亮！"],
        eat: ["苦甜苦甜的！真好吃！", "唔，有脆脆的饼干粒！", "再来一块，我还没尝够呢。"],
        play: ["来撒糖粒玩吧！", "看我能滚多远！", "一起玩吧，我心情好就给你撒一把糖。"],
        clean: ["洗得亮亮的，像巧克力酱一样有光泽。", "洗干净了，香得我自己都想咬一口。", "清爽！可可味更纯了。"],
        hungry: ["饿得都要凝固了……", "肚子空空的，苦味都变重了……"],
        bored: ["有点无聊……能陪我待会儿吗？", "再没人理我，我就要苦着脸了。"],
        dirty: ["身上灰灰的，可可都不亮了。", "脏了……快帮我洗洗吧。"],
        evolve: ["看！我头上的卷卷变大了！", "我好像变得更沉稳、更浓郁了！"],
        level: ["可可味更浓了一点！", "我变结实了一点。"],
        dizzy: ["唔……眼前一片褐色漩涡……", "转得我都要化开了……"],
        ok: ["浓郁顺滑，状态极佳！", "心情好，来撒一把糖粒！"],
        max: ["满级啦！我戴上了巧克力酱王冠和威化棒！", "谢谢你把我养成这样浓郁的样子，以后的日子也要甜甜的。"]
      },
      en: {
        greet: ["Cocoa, rich and mellow, nice to meet you!", "Hello - you may not believe it, but I smell sweet."],
        pat: ["Pat gently, don't rub me into melting.", "Mm, nice... like rolling in cocoa.", "You're back, I waited so long I almost melted."],
        dream: ["Zzz... a river of chocolate in my dream...", "(turns over) ...mm, so rich."],
        lift: ["Whoa, d-don't let go, I'm a bit nervous.", "Higher! I think I can smell the clouds."],
        drop: ["Landed steady, not a single bruise.", "What a landing!"],
        eat: ["Bittersweet! Delicious!", "Mm, crunchy cookie bits!", "One more piece, I'm not done tasting."],
        play: ["Let's sprinkle some rainbow sugar!", "Look how far I can roll!", "Play with me, when I'm happy I'll sprinkle sugar for you."],
        clean: ["Washed shiny, glossy like chocolate sauce.", "Cleaned up - smells so good I could bite myself.", "So fresh! The cocoa flavour is purer."],
        hungry: ["So hungry I'm about to set solid...", "Empty tummy makes the bitter taste stronger..."],
        bored: ["A bit bored... will you stay with me?", "If nobody comes, I'll turn bitter."],
        dirty: ["All grey, even my cocoa lost its shine.", "So dirty... please wash me."],
        evolve: ["Look! The curl on my head grew!", "I think I've become deeper and richer!"],
        level: ["The cocoa flavour got richer!", "I got a little sturdier."],
        dizzy: ["Ugh... a brown swirl in front of my eyes...", "Spinning so much I'm about to melt..."],
        ok: ["Rich and smooth, in top shape!", "Feeling good - time to sprinkle some sugar!"],
        max: ["Maxed out! I'm wearing a chocolate sauce crown and a wafer stick!", "Thank you for raising me so rich. Here's to sweet days ahead."]
      }
    }
  },
  koi: {
    id: "koi",
    world: "shanhai",
    color: "#E0603C",
    tag: { zh: "鲤", en: "Koi" },
    names: { zh: ["鲤团", "锦鳞兽", "龙门兽"], en: ["Koipup", "Scalefin", "Dragoncrest"] },
    intro: { zh: "爱在小水洼里打转，梦想跳过龙门；成体生出金角和鳞片。", en: "Spins in little puddles, dreaming of the dragon gate." },
    lines: {
      zh: {
        greet: ["扑通！我是鲤团，请多关照！", "你好呀！我刚在小水洼里转了三圈。"],
        pat: ["摸摸头……鳞片还没长齐呢。", "凉丝丝的吧？我刚从水里出来。", "你回来啦！我等你等得水花都静了。"],
        dream: ["呼……梦见我跳过龙门了……", "（尾巴轻轻摆了一下）……再游一会儿。"],
        lift: ["哇！我、我离开水了！", "举高一点！我想看看龙门在哪儿！"],
        drop: ["扑通！……嘿，稳稳落地。", "落地满分，水花都没溅起来！"],
        eat: ["红红的小果子！我最爱吃了！", "唔，甜甜的，吃完想再游两圈。", "再来一口，我要攒力气跳龙门！"],
        play: ["来玩水吧！", "看我的神龙摆尾！", "陪我转圈圈，我能转一整天！"],
        clean: ["洗得鳞片都发亮了。", "洗好啦，滑溜溜的真舒服。", "干干净净，水里最自在。"],
        hungry: ["饿得尾巴都摆不动了……", "肚子空空的，连水花都打不起来……"],
        bored: ["好无聊，能陪我去水边吗？", "没人陪我游，我要发呆吐泡泡了。"],
        dirty: ["身上灰扑扑的，鳞片都不亮了。", "脏了……快帮我洗洗吧。"],
        evolve: ["看！我长出金角了！", "我好像离龙门更近了一步！"],
        level: ["尾巴更有力气了！", "我游得更快了！"],
        dizzy: ["咕噜咕噜……眼前全是泡泡……", "转得我分不清东南西北了……"],
        ok: ["神清气爽，随时准备跃龙门！", "鳞片发亮，状态极佳！"],
        max: ["满级啦！我生出了金角和鳞片，终于跃过了龙门！", "谢谢你一直给我加水打气，以后我化作龙来守护你。"]
      },
      en: {
        greet: ["Splash! I'm Koipup, nice to meet you!", "Hello! I just swam three laps in the puddle."],
        pat: ["Pat my head... my scales aren't all grown yet.", "Cool, right? I just came out of the water.", "You're back! I waited so long the water went still."],
        dream: ["Zzz... I dreamed I jumped over the dragon gate...", "(tail flicks) ...swim a little longer."],
        lift: ["Whoa! I-I'm out of the water!", "Higher! I want to see where the dragon gate is!"],
        drop: ["Splash! ...Hey, landed steady.", "Perfect landing, not even a splash!"],
        eat: ["Little red berries! My favorite!", "Mm, sweet. Makes me want to swim two more laps.", "One more bite, I need strength to jump the gate!"],
        play: ["Let's play with water!", "Watch my dragon tail sweep!", "Spin with me, I can spin all day!"],
        clean: ["Washed until my scales shine.", "All clean, so smooth and nice.", "Fresh and clean, water is where I belong."],
        hungry: ["So hungry my tail can't wag...", "Empty tummy, I can't even splash..."],
        bored: ["So bored, will you take me to the water?", "Nobody to swim with, I'll just blow bubbles."],
        dirty: ["All dusty, my scales lost their shine.", "So dirty... please wash me."],
        evolve: ["Look! I grew golden horns!", "I feel one step closer to the dragon gate!"],
        level: ["My tail is stronger!", "I swim faster now!"],
        dizzy: ["Glub glub... bubbles everywhere...", "Spinning so much I can't tell up from down..."],
        ok: ["Fresh and clear, ready to leap the dragon gate!", "Scales shining, in top shape!"],
        max: ["Maxed out! I grew golden horns and scales, and I finally leapt the dragon gate!", "Thank you for cheering me on. Now I'll guard you as a dragon."]
      }
    }
  },
  deer: {
    id: "deer",
    world: "shanhai",
    color: "#4EA276",
    tag: { zh: "鹿", en: "Deer" },
    names: { zh: ["鹿团", "茸角兽", "麒麟兽"], en: ["Fawnlet", "Antlerhorn", "Qilincrest"] },
    intro: { zh: "角还没长齐，走路就爱昂着头；成体角上绕着祥云，像只小麒麟。", en: "Antlers are barely grown, yet holds its head high." },
    lines: {
      zh: {
        greet: ["你好，我是鹿团，请多指教。", "初次见面，我头上的角还小小的呢。"],
        pat: ["嗯……摸头可以，别碰我的角哦。", "轻一些，角还在长呢。", "你回来啦，我一直在这儿等你。"],
        dream: ["呼……梦见我在云上散步……", "（竖起耳朵）……嗯，再睡一会儿。"],
        lift: ["哇，我、我恐高！", "举高高……好吧，其实有点喜欢。"],
        drop: ["稳稳落地，姿态好看吧？", "落地也昂着头。"],
        eat: ["嫩嫩的小草叶！", "唔，清甜清甜的。", "再来一口，我要长角呢。"],
        play: ["来比谁跳得高！", "看我的小跳跃！", "陪我跑一跑，风很好闻。"],
        clean: ["洗得清清爽爽，毛都顺了。", "洗好啦，身上有青草的味道。", "干干净净，走路都带风。"],
        hungry: ["饿得连角都软了……", "肚子空空的，草叶在哪儿……"],
        bored: ["有点无聊，能陪我散散步吗？", "没事做……我去数数云吧。"],
        dirty: ["身上脏脏的，毛都打结了。", "沾了泥点，角也灰灰的。"],
        evolve: ["看！我的角长出来了！", "我好像有了瑞兽的气度！"],
        level: ["角又长了一点点。", "我站得更稳了。"],
        dizzy: ["晕……眼前有好多小星星……", "转得我耳朵都耷拉了……"],
        ok: ["神清气爽，抬头挺胸！", "状态极佳，像只小麒麟。"],
        max: ["满级啦！我的角上绕着祥云，像不像一只小麒麟？", "谢谢你一路照顾我，以后换我为你带来好运。"]
      },
      en: {
        greet: ["Hello, I'm Fawnlet, nice to meet you.", "Nice to meet you. My antlers are still tiny."],
        pat: ["Mm... you can pat my head, just not my antlers.", "Gently, my antlers are still growing.", "You're back, I've been waiting right here."],
        dream: ["Zzz... I dreamed I was walking on clouds...", "(ears perk up) ...mm, a little longer."],
        lift: ["Whoa, I-I'm afraid of heights!", "Lifted high... okay, I actually kind of like it."],
        drop: ["Landed steady. Graceful, right?", "Even my landing holds its head high."],
        eat: ["Tender little grass leaves!", "Mm, fresh and sweet.", "One more bite, I need it for my antlers."],
        play: ["Who can jump higher!", "Watch my little hop!", "Run with me, the wind smells nice."],
        clean: ["All clean and fresh, my fur is smooth.", "All washed, I smell like green grass.", "Clean and tidy, walking with the breeze."],
        hungry: ["So hungry even my antlers feel soft...", "Empty tummy... where are the leaves..."],
        bored: ["A bit bored, will you take a walk with me?", "Nothing to do... I'll go count the clouds."],
        dirty: ["All dirty, my fur is tangled.", "Mud spots on me, even my antlers look grey."],
        evolve: ["Look! My antlers grew!", "I think I have the air of an auspicious beast!"],
        level: ["My antlers grew a little.", "I stand steadier now."],
        dizzy: ["Dizzy... lots of little stars in front of my eyes...", "Spinning so much my ears drooped..."],
        ok: ["Fresh and clear, head held high!", "In top shape, like a little qilin."],
        max: ["Maxed out! Auspicious clouds curl around my antlers - do I look like a little qilin?", "Thank you for caring for me all along. From now on, I'll bring you good luck."]
      }
    }
  },
  swift: {
    id: "swift",
    world: "shanhai",
    color: "#2C3E8B",
    tag: { zh: "燕", en: "Swallow" },
    names: { zh: ["燕团", "剪尾兽", "玄鸟兽"], en: ["Swiftlet", "Forktail", "Xuanbird"] },
    intro: { zh: "尾巴像把小剪刀，飞起来像一阵风；成体冠羽金黄，化作玄鸟。", en: "A tail like tiny scissors, flies like a gust of wind." },
    lines: {
      zh: {
        greet: ["啾！我是燕团，请多关照！", "你好！我刚绕着小院飞了一圈。"],
        pat: ["啾……再摸摸嘛。", "摸轻一点，羽毛才理好呢。", "你回来啦！我第一时间就飞过来了。"],
        dream: ["呼……梦见我飞得好高好高……", "（把小脑袋埋进翅膀）……再睡一会儿。"],
        lift: ["哇！飞、飞起来了！", "举高一点！我要试试风！"],
        drop: ["啾，落地稳稳的。", "安全着陆，翅膀没乱！"],
        eat: ["小果子！我最喜欢了！", "唔，甜甜的，吃完有力气飞啦。", "再来一口，我要快点长大。"],
        play: ["来追我呀！", "看我的小剪刀尾！", "一起在院子里转圈飞吧！"],
        clean: ["羽毛梳得整整齐齐。", "洗好啦，羽毛亮亮的。", "干干净净，飞起来更轻了。"],
        hungry: ["饿得翅膀都抬不起来了……", "肚子空空，飞不动了……"],
        bored: ["有点无聊，能陪我飞一会儿吗？", "没事做，我数数屋檐上的瓦片吧。"],
        dirty: ["羽毛乱糟糟的……", "身上脏脏的，飞起来都沉了。"],
        evolve: ["看！我的尾巴分叉了！", "我好像飞得更快了！"],
        level: ["翅膀更有力了！", "我飞得更稳啦。"],
        dizzy: ["啾……眼前天旋地转的……", "转得我羽毛都炸起来了……"],
        ok: ["精神抖擞，随时可以起飞！", "羽毛顺滑，状态超好！"],
        max: ["满级啦！我的冠羽变成金黄色，终于化作玄鸟了！", "谢谢你一直看着我飞，以后我会一直为你带来好消息。"]
      },
      en: {
        greet: ["Chirp! I'm Swiftlet, nice to meet you!", "Hello! I just flew a lap around the yard."],
        pat: ["Chirp... one more pat.", "Pat gently, I just preened my feathers.", "You're back! I flew over the moment I saw you."],
        dream: ["Zzz... I dreamed I flew so high...", "(tucks its head under a wing) ...a little longer."],
        lift: ["Whoa! I-I'm flying!", "Higher! Let me test the wind!"],
        drop: ["Chirp, landed steady.", "Safe landing, feathers still neat!"],
        eat: ["Little berries! My favorite!", "Mm, sweet. Now I have strength to fly.", "One more bite, I want to grow fast."],
        play: ["Catch me if you can!", "Watch my little scissor tail!", "Let's loop around the yard together!"],
        clean: ["Feathers combed neat and tidy.", "All washed, my feathers are shiny.", "Clean and light, I fly even easier."],
        hungry: ["So hungry I can't lift my wings...", "Empty tummy, I can't fly..."],
        bored: ["A bit bored, will you fly with me a while?", "Nothing to do, I'll count the roof tiles."],
        dirty: ["My feathers are a mess...", "So dirty, flying feels heavy."],
        evolve: ["Look! My tail forked!", "I think I fly faster now!"],
        level: ["My wings are stronger!", "I fly steadier now."],
        dizzy: ["Chirp... everything is spinning...", "Spinning so much my feathers puffed up..."],
        ok: ["Bright and perky, ready to take off!", "Feathers sleek, in top shape!"],
        max: ["Maxed out! My crest turned golden - I've become a Xuanbird!", "Thank you for watching me fly all this time. I'll bring you good news always."]
      }
    }
  },
};

export function speciesName(sp: Species, stage: 1 | 2 | 3, lang: Lang): string {
  return SPECIES[sp].names[lang][stage - 1];
}
