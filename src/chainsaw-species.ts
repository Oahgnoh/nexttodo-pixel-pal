/**
 * Chainsaw Man World: ten standalone companions. Every roaster member has exactly one form;
 * their dialogue is original, in-world flavour written for First Home, not copied from the source work.
 */
import type { ChainsawId, SpeciesInfo } from "./species";

export const CHAINSAW_SPECIES: Record<ChainsawId, SpeciesInfo> = {
  denji: {
    id: "denji",
    world: "chainsaw",
    color: "#D9772B",
    tag: { zh: "电", en: "Volt" },
    names: { zh: ["电次", "电次", "电次"], en: ["Denji", "Denji", "Denji"] },
    evolvesAt: [],
    intro: { zh: "只要有一片吐司和一张能睡的床，今天就算不错。", en: "A slice of toast and a warm bed are enough for a good day." },
    lines: {
      zh: {
        greet: ["喂，今天也一起回去吧。", "我还留了半片面包，分你一半。"],
        pat: ["摸头可以，别碰我后脑的拉绳。", "被这样摸着……好像也不坏。"],
        dream: ["梦里有一整桌热腾腾的饭。", "啵奇塔说，它也想吃吐司。"],
        lift: ["哇，举这么高，我能看见屋顶了。", "等一下，我的鞋会不会掉下去？"],
        drop: ["落地了，脚底有点麻。", "下次轻一点，我还没吃饭呢。"],
        eat: ["有肉吗？没有也行，我不挑。", "唔，好香，比昨天那顿强多了。"],
        play: ["比谁先从这头跑到那头？我可不认输。", "球给我，看我一脚踢飞它。"],
        clean: ["洗掉一身灰，终于像个人了。", "水有点凉，不过干净的感觉不坏。"],
        hungry: ["肚子叫得像拉链，快给我一口吃的。", "喂，分我点东西吧，真的快没力气了。"],
        bored: ["没事干？那我们去屋顶晒太阳。", "要不数一数电线杆，我先来，一。"],
        dirty: ["身上全是灰，回去得好好洗洗。", "这样蹭着你的袖子，会把你也弄脏的。"],
        evolve: ["我不用变成别的样子，现在这样就挺好。", "不管有没有新形态，我还是我。"],
        level: ["感觉力气又大了一点。", "今天能多帮你跑一趟了。"],
        dizzy: ["天和地怎么换位置了……", "别晃了，我的拉绳都要打结了。"],
        ok: ["一切正常，随时可以出发。", "有我在，这点小事没问题。"],
        max: ["走到这里全靠你，以后也请多指教。", "我还是那个爱吃面包的电次，只是更可靠了。"],
        time: {
          dawn: ["早啊，先吃饱再开始今天吧。", "天刚亮，街上的面包店还没开门呢。"],
          morning: ["上午最适合出门了，街道也醒了。", "今天想做很多事，先从陪你开始。"],
          afternoon: ["阳光照得人暖洋洋的，想打个盹。", "午后有点困，但我还能撑住。"],
          dusk: ["傍晚了，街灯一盏盏亮起来。", "这个时间最想吃一顿热乎的。"],
          twilight: ["天快黑了，我们该往回走了。", "晚风好凉，幸好有你在旁边。"],
          night: ["这么晚还不睡？明天也要有精神才行。", "夜深了，把灯关小一点吧。"]
        }
      },
      en: {
        greet: ["Hey, let's head back together today.", "I saved half a slice of bread. We can share it."],
        pat: ["Head pats are fine, just leave the cord at my back alone.", "Being patted like this... isn't so bad."],
        dream: ["There was a whole table of hot food in my dream.", "Pochita says it wants toast too."],
        lift: ["Whoa, this high? I can see the rooftops!", "Wait, are my shoes going to fall off?"],
        drop: ["Back on the ground. My feet are tingling.", "Easy next time. I haven't eaten yet."],
        eat: ["Is there meat? Doesn't matter if not. I'm not picky.", "Mmm, so good. Way better than yesterday's meal."],
        play: ["Race to the other end? I'm not losing.", "Pass me the ball. Watch me kick it sky-high."],
        clean: ["All that dust is gone. I finally feel human.", "The water's cold, but being clean feels nice."],
        hungry: ["My stomach is growling like a zipper. Food, please!", "Hey, spare me a bite? I'm really running low."],
        bored: ["Nothing to do? Let's nap on the roof in the sun.", "Let's count utility poles. I'll start: one."],
        dirty: ["I'm covered in dust. Need a proper wash when we get back.", "I'll get your sleeve dirty if I lean on you like this."],
        evolve: ["I don't need another form. This one suits me fine.", "New shape or not, I'm still me."],
        level: ["I feel a little stronger now.", "I can run one more errand for you today."],
        dizzy: ["Why did the sky and ground trade places...", "Stop spinning. My cord is going to knot up."],
        ok: ["All good here. Ready to go anytime.", "Leave this little job to me."],
        max: ["I made it this far because of you. Keep looking after me, okay?", "Still the same toast-loving Denji, just a little more dependable."],
        time: {
          dawn: ["Morning! Let's eat first, then start the day.", "The bakery down the street isn't even open yet."],
          morning: ["The morning is perfect for going out. The street is waking up.", "Lots to do today, starting with keeping you company."],
          afternoon: ["The sun is so warm I want to doze off.", "I'm a bit sleepy after lunch, but I can keep going."],
          dusk: ["Evening already. The lamps are coming on one by one.", "This is the hour for something hot to eat."],
          twilight: ["Getting dark. We should head back.", "The evening breeze is chilly. Good thing you're here."],
          night: ["Still awake? We need our energy for tomorrow.", "It's late. Let's turn the lights down low."]
        }
      }
    }
  },
  power: {
    id: "power",
    world: "chainsaw",
    color: "#D9BC69",
    tag: { zh: "血", en: "Blood" },
    names: { zh: ["帕瓦", "帕瓦", "帕瓦"], en: ["Power", "Power", "Power"] },
    evolvesAt: [],
    intro: { zh: "自称伟大的血之魔人，其实会为了一只猫认真起来。", en: "The self-proclaimed great blood fiend who gets serious for a cat." },
    lines: {
      zh: {
        greet: ["本大爷来了！还不快迎接帕瓦大人？", "哼，你今天看起来还挺顺眼。"],
        pat: ["大胆！……不过再轻一点，本大爷允许了。", "别弄乱我的角。只许摸一下。"],
        dream: ["梦到猫猫王国，本大爷是国王。", "梦里有人偷了我的布丁，气死我了！"],
        lift: ["高！再高！本大爷要看得比所有人都远。", "喂，抓稳了，别把伟大的帕瓦摔了。"],
        drop: ["落地满分！本大爷果然厉害。", "哼，这种高度对本大爷来说不算什么。"],
        eat: ["这个好吃！再来一份，不，来三份！", "本大爷才没有吃那么快，是它自己消失的。"],
        play: ["比赛？本大爷绝对不会输！", "你当鬼，本大爷数到十就来抓你。"],
        clean: ["洗得香香的，才配得上本大爷。", "别碰角！其他地方可以洗。"],
        hungry: ["本大爷饿了！快献上好吃的！", "喂，有没有肉？还有布丁，最好两个都有。"],
        bored: ["好无聊！快想点好玩的事情。", "我们去看看猫吧。只是顺路，不是我想它们。"],
        dirty: ["啊啊，本大爷高贵的毛上都是灰！", "快帮我弄干净，不然不跟你走。"],
        evolve: ["本大爷已经是最完美的形态了，不需要进化！", "帕瓦大人从头到尾都是帕瓦大人。"],
        level: ["本大爷又变强了，快崇拜我！", "哼哼，这点成长对本大爷来说轻而易举。"],
        dizzy: ["喂，别转……本大爷的角快飞出去了。", "可恶，怎么有两个你？"],
        ok: ["本大爷状态绝佳！", "放心吧，有帕瓦大人在，没问题的。"],
        max: ["你竟然能陪本大爷这么久，勉强算你合格吧。", "本大爷会一直记得你的好。只记住一点点哦。"],
        time: {
          dawn: ["天亮了！本大爷要吃早饭！", "早上好。先声明，本大爷不是刚睡醒。"],
          morning: ["上午精神满满，正适合本大爷大显身手。", "喂，今天跟本大爷一起去冒险吧。"],
          afternoon: ["午后好热，本大爷要找个阴凉的地方。", "本大爷有点困了，但绝对不是懒。"],
          dusk: ["肚子饿了，晚饭还没好吗？", "傍晚的天空红红的，像草莓果酱。"],
          twilight: ["天快黑了，本大爷允许你牵着我。", "喂，别走太快，本大爷的角会撞到东西。"],
          night: ["这么晚还不睡？本大爷可要先休息了。", "晚安。猫猫们也都睡了。"]
        }
      },
      en: {
        greet: ["The great Power has arrived! Bow before me!", "Hmph. You look almost tolerable today."],
        pat: ["How dare you! ...A little softer. I, Power, permit it.", "Don't mess up my horns. Only one pat."],
        dream: ["I dreamed of the Cat Kingdom, and I was its queen.", "Someone stole my pudding in a dream. Outrageous!"],
        lift: ["Higher! Higher! I want to see farther than anyone!", "Hey, hold on tight. Don't drop the great Power."],
        drop: ["A perfect landing! Naturally, I am amazing.", "Hmph. That height is nothing to someone like me."],
        eat: ["This is delicious! Another! No, three more!", "I did not eat that fast. It simply disappeared."],
        play: ["A contest? I, Power, never lose!", "You're it. I'll count to ten and come find you."],
        clean: ["Only the sweetest-smelling bath suits me.", "Careful with the horns! Everywhere else is fine."],
        hungry: ["Power is hungry! Bring me something delicious!", "Hey, got meat? And pudding? Best bring both."],
        bored: ["So bored! Think of something fun, quickly.", "Let's go see the cats. Only passing by. I don't miss them or anything."],
        dirty: ["Aagh, dust on my noble fur!", "Clean me up at once, or I won't come with you."],
        evolve: ["I, Power, am already perfection. I need no evolution!", "Great Power is Great Power, beginning to end."],
        level: ["Stronger again! Adore me!", "Hmph. This much growth is effortless for me."],
        dizzy: ["Hey, stop spinning... My horns are about to fly off.", "Ugh, why are there two of you?"],
        ok: ["Great Power is in top form!", "Relax. With me here, nothing will go wrong."],
        max: ["You stayed with me this long. I suppose you barely pass.", "I'll always remember your kindness. Just a little bit, though."],
        time: {
          dawn: ["It's morning! Time for breakfast!", "Good morning. I was NOT just asleep, for the record."],
          morning: ["I'm full of energy. A fine time for my grand exploits.", "Hey, come adventuring with me today."],
          afternoon: ["Hot afternoon. I need a shady spot.", "I'm a little sleepy, but I am definitely not lazy."],
          dusk: ["I'm starving. Isn't dinner ready yet?", "The evening sky is red, like strawberry jam."],
          twilight: ["Getting dark. I give you permission to hold my hand.", "Hey, slow down. My horns will bump into things."],
          night: ["Still awake? Well, I am going to rest first.", "Good night. The cats are all asleep too."]
        }
      }
    }
  },
  himeno: {
    id: "himeno",
    world: "chainsaw",
    color: "#49638D",
    tag: { zh: "幽灵", en: "Ghost" },
    names: { zh: ["姬野", "姬野", "姬野"], en: ["Himeno", "Himeno", "Himeno"] },
    evolvesAt: [],
    intro: { zh: "独眼的可靠前辈，爱逗人，也总会在关键时刻伸出手。", en: "A dependable one-eyed senior who teases, yet always lends a hand when it matters." },
    lines: {
      zh: {
        greet: ["哟，来啦。要不要坐我旁边？", "今天也辛苦了，前辈请你喝点东西吧。"],
        pat: ["摸头？胆子不小嘛。", "呵呵，偶尔被当成小孩也不坏。"],
        dream: ["梦到和大家一起热热闹闹地聚餐。", "我梦到一只看不见的手替我盖好了毯子。"],
        lift: ["这么高，我是不是该说句‘放我下来’？", "从这个角度看，你还挺可爱的。"],
        drop: ["稳稳的。前辈可不会轻易站不稳。", "下次抱之前先说一声哦。"],
        eat: ["这个不错，配点小酒就更好了。", "你也吃一点，别光看着我。"],
        play: ["玩什么？输的人可要请客。", "前辈我认真起来可是很厉害的。"],
        clean: ["清爽多了。眼罩我自己来就好。", "别把水溅到眼罩上，免得看不清你。"],
        hungry: ["有点饿了，要不要一起找点夜宵？", "工作可以等，空着肚子可不行。"],
        bored: ["无聊的话，来听我讲个故事？", "要不要猜猜我现在有几只手？"],
        dirty: ["哎呀，弄脏了。得赶紧拍一拍。", "前辈这样出门，会被人笑话的。"],
        evolve: ["我这样就挺好，没必要换副模样。", "别担心，我还是你认识的那个姬野。"],
        level: ["又进步了一点，前辈也要加把劲了。", "看来今天可以多照顾你一点。"],
        dizzy: ["啊……眼前有点花。别晃哦。", "两只手都抓不住方向了。"],
        ok: ["没问题，交给前辈吧。", "状态不错，随时能出发。"],
        max: ["能陪你走到这里，真是件开心的事。", "以后也让我继续当那个可靠的前辈吧。"],
        time: {
          dawn: ["早啊，清晨的风还挺舒服。", "这么早就醒了？前辈都还没完全清醒呢。"],
          morning: ["上午好。要不要一起把今天的事做完？", "阳光正好，适合出门转一转。"],
          afternoon: ["午后慵懒一点也没关系。", "来杯茶吧，顺便歇歇脚。"],
          dusk: ["傍晚了。今天要奖励自己一下吗？", "夕阳不错，可惜有点刺眼。"],
          twilight: ["天色暗下来了。别离我太远。", "这个时候最适合慢慢走回去。"],
          night: ["晚上好。还不睡的话，我陪你坐一会儿。", "睡前聊聊天吗？就当是今天的收尾。"]
        }
      },
      en: {
        greet: ["Yo, you're here. Want to sit next to me?", "Good work today. Your senior will buy you a drink."],
        pat: ["A head pat? You've got nerve.", "Hehe. Being treated like a kid now and then isn't bad."],
        dream: ["I dreamed of everyone gathered for a lively meal.", "I dreamed a hand I couldn't see tucked a blanket around me."],
        lift: ["This high? Should I say, put me down?", "You look pretty cute from this angle."],
        drop: ["Steady. Your senior doesn't lose her footing easily.", "Give me some warning before picking me up next time."],
        eat: ["This is good. Even better with a little drink.", "Have some too. Don't just watch me."],
        play: ["What are we playing? The loser treats.", "I'm pretty formidable when I get serious."],
        clean: ["Much fresher. I'll handle the eyepatch myself.", "Don't splash my eyepatch. I want to see you clearly."],
        hungry: ["Getting hungry. Shall we look for a late snack?", "Work can wait. An empty stomach can't."],
        bored: ["Bored? Want me to tell you a story?", "Care to guess how many hands I have right now?"],
        dirty: ["Oops, got dirty. Need a quick dust-off.", "A senior shouldn't be seen like this outside."],
        evolve: ["I'm fine as I am. No need to change.", "Don't worry. I'm still the Himeno you know."],
        level: ["A bit more progress. Your senior had better keep up.", "Looks like I can look after you a little more today."],
        dizzy: ["Ah... my sight is swimming. Don't wobble.", "Neither hand can find which way is up."],
        ok: ["No problem. Leave it to your senior.", "In good shape. Ready whenever."],
        max: ["Walking this far with you has been a real joy.", "Let me keep being that dependable senior for you."],
        time: {
          dawn: ["Morning. The early breeze feels nice.", "Up this early? Your senior isn't even fully awake yet."],
          morning: ["Good morning. Shall we finish today's tasks together?", "Perfect sun for a little outing."],
          afternoon: ["It's fine to be a little lazy after lunch.", "Let's have tea and rest our feet."],
          dusk: ["Evening already. Should we reward ourselves today?", "Lovely sunset. A little too bright, though."],
          twilight: ["Getting dark. Don't wander too far from me.", "The perfect hour for a slow walk back."],
          night: ["Evening. If you can't sleep, I'll sit with you a while.", "A bedtime chat? A good way to close the day."]
        }
      }
    }
  },
  kobeni: {
    id: "kobeni",
    world: "chainsaw",
    color: "#C97888",
    tag: { zh: "惊", en: "Nerve" },
    names: { zh: ["东山小红", "东山小红", "东山小红"], en: ["Kobeni Higashiyama", "Kobeni Higashiyama", "Kobeni Higashiyama"] },
    evolvesAt: [],
    intro: { zh: "总是紧张兮兮的新人，却会在最害怕的时候咬牙坚持。", en: "A nervous rookie who somehow digs in her heels when she's most afraid." },
    lines: {
      zh: {
        greet: ["啊，你好！今天也请多指教……我没说错什么吧？", "你来啦。我、我正好没什么事。"],
        pat: ["诶？可、可以吗……谢谢。", "呜，被摸头好像就没那么紧张了。"],
        dream: ["梦见发了工资，给家里买了好多东西。", "梦里没有任务，只有一张软软的床。"],
        lift: ["哇啊，太高了！我、我不会掉下去吧？", "请一定抓稳我，拜托了！"],
        drop: ["呼……安全落地了。太好了。", "下次能先提醒我一下吗？"],
        eat: ["这个很好吃……可以再要一点吗？", "热热的饭菜，吃着就安心了。"],
        play: ["我玩得不太好……但我会努力的！", "诶，我赢了吗？真的吗？"],
        clean: ["谢、谢谢，我自己来也可以的。", "洗干净之后，感觉能重新开始了。"],
        hungry: ["肚、肚子饿了……我是不是吃太多了？", "如果有多余的，可以分我一点点吗？"],
        bored: ["没事做反而有点紧张……", "那个，要不要一起整理东西？"],
        dirty: ["对、对不起，我马上弄干净！", "呜，今天怎么这么倒霉……"],
        evolve: ["我这样就好！变来变去会更紧张……", "不用变成别的样子，我会努力保持现在的自己。"],
        level: ["我、我好像进步了一点点。", "今天也没有拖后腿，太好了。"],
        dizzy: ["眼前的字都变成小圈圈了……", "对不起，我能先坐一下吗？"],
        ok: ["没、没问题！我可以的！", "我检查过了，都准备好了。"],
        max: ["谢谢你没有放弃我……真的非常感谢。", "我能坚持到现在，是因为你一直都在。"],
        time: {
          dawn: ["早、早上好！今天也请多关照。", "起这么早，是有什么重要的事吗？"],
          morning: ["上午好……今天的工作我能做好吗？", "深呼吸，深呼吸，没问题的。"],
          afternoon: ["下午有点困……但我会撑住的。", "要不要喝点茶？我去准备！"],
          dusk: ["天要黑了，今天总算顺利结束了。", "晚饭吃什么？我希望是热乎乎的。"],
          twilight: ["天暗下来了，我们快点回去吧。", "有你在旁边，我就没那么怕黑了。"],
          night: ["这么晚还没睡吗？要好好休息哦。", "晚安……明天也请多指教。"]
        }
      },
      en: {
        greet: ["Ah, hello! Please look after me today... Did I say something wrong?", "You're here. I-I happened to have nothing to do."],
        pat: ["Eh? A-are you sure... thank you.", "Aw, a head pat makes me less nervous."],
        dream: ["I dreamed of payday and buying lots of things for my family.", "No missions in my dream, just a very soft bed."],
        lift: ["Whoa, too high! I-I won't fall, will I?", "Please hold on tight. Please!"],
        drop: ["Phew... safely down. Thank goodness.", "Could you warn me first next time?"],
        eat: ["This is really good... may I have a little more?", "A hot meal is so comforting."],
        play: ["I'm not very good... but I'll do my best!", "Eh, I won? Really?"],
        clean: ["Th-thank you, but I could do it myself.", "After washing up, I feel like I can start over."],
        hungry: ["M-my stomach is growling... Have I been eating too much?", "If there's any extra, could I have just a tiny bit?"],
        bored: ["Having nothing to do makes me more nervous...", "Um, would you like to tidy up together?"],
        dirty: ["S-sorry! I'll clean it up right away!", "Ugh, why is today going so badly..."],
        evolve: ["I'm fine like this! Changing would make me even more nervous...", "I don't need another shape. I'll do my best as I am."],
        level: ["I-I think I improved a tiny bit.", "I didn't hold anyone back today. Thank goodness."],
        dizzy: ["All the words are turning into little circles...", "Sorry, may I sit down for a moment?"],
        ok: ["N-no problem! I can do it!", "I checked everything. All ready."],
        max: ["Thank you for never giving up on me... truly.", "I made it this far because you were always there."],
        time: {
          dawn: ["G-good morning! Please take care of me today.", "Up so early? Is something important happening?"],
          morning: ["Good morning... Can I really do today's work?", "Deep breath, deep breath. It'll be fine."],
          afternoon: ["A little sleepy after lunch... but I'll hang in there.", "Shall we have tea? I'll prepare it!"],
          dusk: ["Getting dark. We made it through today somehow.", "What's for dinner? I hope it's something warm."],
          twilight: ["It's getting dark. Let's head back quickly.", "With you beside me, the dark is less scary."],
          night: ["Still awake this late? Please rest properly.", "Good night... Please look after me again tomorrow."]
        }
      }
    }
  },
  kishibe: {
    id: "kishibe",
    world: "chainsaw",
    color: "#626A75",
    tag: { zh: "猎魔", en: "Veteran" },
    names: { zh: ["岸边", "岸边", "岸边"], en: ["Kishibe", "Kishibe", "Kishibe"] },
    evolvesAt: [],
    intro: { zh: "经验老到的恶魔猎人，话不多，酒和训练却一样不少。", en: "A veteran devil hunter of few words, many drinks, and even more drills." },
    lines: {
      zh: {
        greet: ["来了？先站好，让我看看今天有没有长进。", "别磨蹭。今天想练什么？"],
        pat: ["谁教你的？……算了，下不为例。", "哼，还算有点胆量。"],
        dream: ["梦见以前带过的那群新人，一个个都还活着。", "梦里没有酒，也没有敌人，倒是难得清静。"],
        lift: ["放我下来。像什么样子。", "啧，这么高，你是想让我看看你的臂力？"],
        drop: ["站稳了。动作还算利落。", "下次别这么突然，老骨头经不起折腾。"],
        eat: ["下酒菜不错。你也坐下来吃。", "吃饱才有力气。别学那些不吃饭的。"],
        play: ["想赢我？先练个几年再说。", "行，陪你活动一下筋骨。"],
        clean: ["干净点好。猎人不能满身尘土。", "伤口我处理过了，不必担心。"],
        hungry: ["饿着肚子没法思考。去找点吃的。", "随便弄点下酒菜来，我不挑。"],
        bored: ["闲着就去训练。挥拳一千次。", "来，我教你几招真正有用的。"],
        dirty: ["这点灰算什么，拍拍就掉了。", "衣服脏了能洗，别把心也弄脏了。"],
        evolve: ["经验才是本事，换不换样子没什么差别。", "我这一把年纪，不需要弄出新花样。"],
        level: ["今天还像点样子。", "别骄傲，明天继续练。"],
        dizzy: ["啧……酒喝多了。别晃。", "老了。让我靠一会儿。"],
        ok: ["还行。继续保持。", "准备好了就出发，别让我等。"],
        max: ["能走到今天，不只是运气。你做得不错。", "以后也照这样走下去。我在后面看着。"],
        time: {
          dawn: ["天刚亮，最适合锻炼。", "起这么早，还算有点自觉。"],
          morning: ["上午脑子清醒，来练几招吧。", "别光站着，把动作做扎实。"],
          afternoon: ["午后犯困就喝杯浓茶。", "太阳不错，适合出去走两圈。"],
          dusk: ["傍晚了。收工，喝一杯？", "今天没受伤吧？让我看看。"],
          twilight: ["天色暗了。回去把装备检查一遍。", "夜里视线差，走路多留个心眼。"],
          night: ["夜深了。明天还得早起。", "少熬夜。睡足了才有精神。"]
        }
      },
      en: {
        greet: ["You're here? Stand straight. Let's see if you've improved.", "Don't dawdle. What do you want to practice today?"],
        pat: ["Who taught you that? ...Fine. Not again.", "Hmph. You've got some nerve."],
        dream: ["I dreamed of the rookies I used to train, every one still alive.", "No booze, no enemies in my dream. Unusually quiet."],
        lift: ["Put me down. What kind of sight is this?", "Tch. So high. Showing off your arm strength?"],
        drop: ["Steady on your feet. Neat enough.", "Give some warning next time. These old bones can't take it."],
        eat: ["Good snack to go with a drink. Sit and eat too.", "Eat well if you want strength. Don't skip meals."],
        play: ["Beat me? Train a few more years first.", "Fine. I'll help you work up a sweat."],
        clean: ["Clean is good. A hunter shouldn't be covered in dust.", "I've dealt with the wound. Don't worry about it."],
        hungry: ["You can't think on an empty stomach. Go find food.", "Bring whatever snack you like with a drink. I'm not picky."],
        bored: ["Idle? Go train. A thousand punches.", "Come. I'll teach you a few moves that actually matter."],
        dirty: ["This much dust is nothing. A pat and it's gone.", "Dirty clothes can be washed. Don't dirty your heart."],
        evolve: ["Experience is what counts. A new shape makes no difference.", "At my age, I don't need new tricks."],
        level: ["You look halfway decent today.", "Don't get cocky. Keep practicing tomorrow."],
        dizzy: ["Tch... too much to drink. Stop wobbling.", "Getting old. Let me lean on you a while."],
        ok: ["Not bad. Keep it up.", "Ready when you are. Don't keep me waiting."],
        max: ["Getting this far isn't just luck. You did well.", "Keep walking like this. I'll be watching from behind."],
        time: {
          dawn: ["Just after dawn. Best time to train.", "Up this early. You've got some discipline after all."],
          morning: ["The morning mind is clear. Let's practice a few moves.", "Don't just stand there. Do the movements properly."],
          afternoon: ["Sleepy after lunch? Drink some strong tea.", "Good sun. A fine time for a couple of laps."],
          dusk: ["Evening. Work's over. Care for a drink?", "You weren't hurt today, were you? Let me see."],
          twilight: ["Getting dark. Go back and check your gear.", "Poor visibility at night. Keep your wits about you."],
          night: ["Late. Early start tomorrow.", "Don't stay up. Get enough sleep to function."]
        }
      }
    }
  },
  katana: {
    id: "katana",
    world: "chainsaw",
    color: "#8B8C92",
    tag: { zh: "刀", en: "Blade" },
    names: { zh: ["武士刀", "武士刀", "武士刀"], en: ["Katana Man", "Katana Man", "Katana Man"] },
    evolvesAt: [],
    intro: { zh: "把头发梳得一丝不苟的刀之魔人，讲究规矩，也讲究胜负。", en: "A blade fiend with immaculate hair, strict manners, and a taste for a clean duel." },
    lines: {
      zh: {
        greet: ["报上名来。……罢了，今天只是来见你。", "哼，你终于来了。我等你有一会儿了。"],
        pat: ["把手拿开。发型会乱。", "……只准碰头顶，不准碰刀。"] ,
        dream: ["梦见一场堂堂正正的决斗，对手值得尊敬。", "我梦到刀锋映出一轮很亮的月。"],
        lift: ["举高也无妨，我的姿势不会乱。", "从高处俯视，倒有几分居合的气势。"],
        drop: ["落地无声，这是基本。", "下次请提前知会，我不喜欢意外。"],
        eat: ["味道尚可。用餐时也应保持仪态。", "给我来份清淡的。重口味会钝了感觉。"],
        play: ["点到为止。我不会真的伤你。", "想比试？先学会站稳再说。"],
        clean: ["刀要常拭，人也要整洁。", "头发不能乱。这是规矩。"],
        hungry: ["腹中空空，出手便会迟缓。", "时候不早了。请准备饭食吧。"],
        bored: ["闲来无事，正好来一场切磋。", "让我看看，你的刀练到哪里了。"],
        dirty: ["失态了。请容我整理仪容。", "沾上尘土无妨。心不可乱。"],
        evolve: ["我的刀只有一把，形态也只有一个。", "不假外物，不改其形，方为正道。"],
        level: ["刀势比昨日更稳了。", "这份精进，值得记下。"],
        dizzy: ["唔……视线摇晃。让我定一定神。", "竟会失衡，实在惭愧。"],
        ok: ["气息平稳，刀已在手。", "准备好了。请赐教。"],
        max: ["你是我认可的对手，也是值得同行的人。", "此生刀不离手，今日起，也愿护你周全。"],
        time: {
          dawn: ["晨起练刀，一日之始。", "天光初现，正是静心的时候。"],
          morning: ["上午神清气爽，适合钻研刀法。", "日头渐高，还请记得饮水。"],
          afternoon: ["午后宜静坐，调息养神。", "阳光斜照，刀身微暖。"],
          dusk: ["日暮收刀，今日辛苦了。", "黄昏风起，回去路上且慢些。"],
          twilight: ["天将入夜，街灯如星。", "夜色渐深，我先替你探路。"],
          night: ["夜已深，请早些安歇。", "万籁俱寂，正是磨刀的好时候——说笑而已。"]
        }
      },
      en: {
        greet: ["State your name. ...Never mind. I came only to see you today.", "Hmph. You're finally here. I've been waiting a while."],
        pat: ["Hands off. My hair will get messy.", "...Only the top of my head. Not near the blade."],
        dream: ["I dreamed of an honorable duel against a worthy opponent.", "I dreamed my blade reflected a very bright moon."],
        lift: ["Lifting me high is fine. My posture stays perfect.", "From above, it has a certain dignity of the drawn blade."],
        drop: ["A silent landing is basic form.", "Please give notice next time. I dislike surprises."],
        eat: ["The taste is acceptable. One should keep manners at table.", "Something light, please. Strong flavours dull the senses."],
        play: ["To first touch. I won't truly hurt you.", "A match? Learn to stand steady first."],
        clean: ["A blade should be wiped often, and a person kept neat.", "My hair must not be out of place. That is the rule."],
        hungry: ["An empty stomach slows the hand.", "It is getting late. Please prepare a meal."],
        bored: ["Nothing to do? Then a friendly match is in order.", "Show me how far your blade work has come."],
        dirty: ["How undignified. Allow me to compose myself.", "Dust is no matter. The heart must stay clear."],
        evolve: ["I carry one blade, and I have only this one form.", "No borrowed shape, no change of form. That is the way."],
        level: ["My blade is steadier than yesterday.", "This progress is worth noting."],
        dizzy: ["Ugh... my vision sways. Let me steady myself.", "To lose my balance is truly shameful."],
        ok: ["Breath calm. Blade in hand.", "Ready. Show me what you've got."],
        max: ["You are an opponent I respect, and a companion worth walking with.", "My blade stays with me for life. From today, I'll shield you too."],
        time: {
          dawn: ["Rising to practise with the blade. So begins the day.", "First light. The best hour to quiet the mind."],
          morning: ["A clear morning for studying swordsmanship.", "The sun is rising. Do remember to drink water."],
          afternoon: ["The afternoon favours quiet sitting and steady breathing.", "Sunlight slants warm across the blade."],
          dusk: ["The day ends and the blade rests. Well done today.", "The evening wind rises. Take the road home slowly."],
          twilight: ["Night approaches, the street lamps like stars.", "The dark deepens. I'll scout the path ahead."],
          night: ["The night is deep. Please rest soon.", "All is still. A fine hour to sharpen a blade—merely a jest."]
        }
      }
    }
  },
  pochita: {
    id: "pochita",
    world: "chainsaw",
    color: "#E26836",
    tag: { zh: "锯", en: "Chainsaw" },
    names: { zh: ["啵奇塔", "啵奇塔", "啵奇塔"], en: ["Pochita", "Pochita", "Pochita"] },
    evolvesAt: [],
    intro: { zh: "小小的链锯犬，最喜欢吐司和被人抱在怀里。", en: "A tiny chainsaw pup who loves toast and warm hugs." },
    lines: {
      zh: {
        greet: ["汪！今天也见到你啦。", "咕噜咕噜——听到我的引擎声了吗？"],
        pat: ["呜……好舒服，再摸一下。", "轻一点，我的拉环会痒的。"],
        dream: ["梦到一大片吐司田。", "梦里我跑得比风还快，汪！"],
        lift: ["哇，飞起来了，耳朵都飘啦。", "高一点，高一点，我能看到云！"],
        drop: ["软软地落地了，没有摔疼。", "下次我坐你肩膀上好不好？"],
        eat: ["吐司！我最喜欢吐司了！", "啊呜，好吃得尾巴都停不下来。"],
        play: ["球滚过来了，我来追！", "你丢远一点，我一定能叼回来。"],
        clean: ["泡泡好多，咕噜咕噜。", "洗完香喷喷的，可以蹭你啦。"],
        hungry: ["呜……肚子扁扁的，想吃吐司。", "有没有一点点吃的？一口就好。"],
        bored: ["陪我玩嘛，我已经绕了三圈了。", "要不我们一起去闻闻街角的面包香？"],
        dirty: ["毛上沾灰了，抖一抖……还是脏。", "呜，变成灰扑扑的小狗了。"],
        evolve: ["汪？我不用变，我就是最好的啵奇塔。", "小小的也很好，能一直待在你身边。"],
        level: ["汪！我好像更精神了。", "今天的我比昨天跑得更快一点。"],
        dizzy: ["呜……世界在转圈圈。", "我的尾巴和脑袋分不清方向了。"],
        ok: ["汪！状态满分。", "随时出发，我会跟紧你的。"],
        max: ["谢谢你一直陪着我，这是最棒的吐司。", "不管多大，我都会守在你脚边，汪。"],
        time: {
          dawn: ["早上的空气香香的，像刚烤好的面包。", "汪！天亮啦，起床起床。"],
          morning: ["上午好！我们去街上散步吧。", "阳光暖暖的，晒得我直眯眼。"],
          afternoon: ["下午有点懒懒的，想趴在你脚边。", "呜，打个小小的哈欠。"],
          dusk: ["傍晚啦，肚子也开始叫了。", "影子拉得好长，我们一起回家吧。"],
          twilight: ["天变蓝蓝的，街灯亮起来了。", "有点怕黑，可以靠近你一点吗？"],
          night: ["晚安……我先蜷成一个小团子。", "夜里也要做个有吐司的梦。"]
        }
      },
      en: {
        greet: ["Woof! I get to see you again today.", "Brrrr—did you hear my little engine?"],
        pat: ["Mmm... that feels nice. One more, please.", "Gentle. My pull-ring tickles."],
        dream: ["I dreamed of a whole field of toast.", "I ran faster than the wind in my dream. Woof!"],
        lift: ["Whoa, I'm flying! My ears are floating.", "Higher, higher! I can see the clouds!"],
        drop: ["A soft landing. Didn't hurt at all.", "Can I ride on your shoulder next time?"],
        eat: ["Toast! Toast is my favorite!", "Nom nom. So good my tail won't stop wagging."],
        play: ["The ball is rolling! I'll catch it!", "Throw it farther. I'll bring it right back."],
        clean: ["So many bubbles. Bubble, bubble.", "Now I smell nice and can cuddle up to you."],
        hungry: ["Mmm... my tummy is flat. I want toast.", "Just a tiny bit of food? One bite is enough."],
        bored: ["Play with me? I've already circled three times.", "Shall we go sniff the bread shop on the corner?"],
        dirty: ["Dust on my fur. Shake, shake... still dusty.", "Aww, I turned into a gray little pup."],
        evolve: ["Woof? I don't need to change. I'm already the best Pochita.", "Being small is nice. I can stay right beside you."],
        level: ["Woof! I feel more energetic.", "I can run a little faster than yesterday."],
        dizzy: ["Mmm... the world is spinning in circles.", "My tail and my head can't agree on which way is up."],
        ok: ["Woof! Feeling great.", "Ready to go. I'll stay close behind you."],
        max: ["Thank you for staying with me. This is the best toast ever.", "No matter how big I get, I'll guard your feet. Woof."],
        time: {
          dawn: ["The morning air smells like fresh bread.", "Woof! It's light out. Wake up, wake up!"],
          morning: ["Good morning! Let's take a walk down the street.", "The sun is warm. I'm squinting happily."],
          afternoon: ["A lazy afternoon. I want to lie by your feet.", "Mmm, a tiny yawn."],
          dusk: ["It's evening, and my tummy is starting to rumble.", "Our shadows stretch so long. Let's walk home together."],
          twilight: ["The sky is turning blue and the lamps are coming on.", "I'm a little scared of the dark. Can I stay close?"],
          night: ["Good night... I'll curl up into a little ball first.", "May we both dream of toast tonight."]
        }
      }
    }
  },
  chainsaw: {
    id: "chainsaw",
    world: "chainsaw",
    color: "#C9483D",
    tag: { zh: "链锯", en: "Chainsaw" },
    names: { zh: ["电锯人", "电锯人", "电锯人"], en: ["Chainsaw Man", "Chainsaw Man", "Chainsaw Man"] },
    evolvesAt: [],
    intro: { zh: "拉下拉绳就现身的链锯恶魔，吵闹却格外护短。", en: "The chainsaw devil who answers the cord. Loud, fierce, and fiercely loyal." },
    lines: {
      zh: {
        greet: ["轰隆隆——我来了！今天要做什么？", "别怕，我的引擎只对坏东西响。"],
        pat: ["小心点，别把手伸到锯齿旁边。", "嗯……原来被摸头是这种感觉。"],
        dream: ["梦里我在一片很安静的树林里跑。", "那里没有噪音，只有啵奇塔的呼吸声。"],
        lift: ["举高也能站稳，我的平衡感不错吧？", "好高！不过我喜欢从上面看街道。"],
        drop: ["咚的一声，稳稳落地。", "下次放轻点，地板会抗议的。"],
        eat: ["肉！有肉就更有力气了。", "咔嚓咔嚓——别担心，我在嚼面包干。"],
        play: ["接住这个球！……好像踢得太用力了。", "来追我，保证不拉引擎。"],
        clean: ["水冲在铁上凉凉的，很清爽。", "把灰尘都甩掉，我要亮闪闪地出场。"],
        hungry: ["引擎声都变小了，我需要能量。", "给我点吃的，不然我只能啃纸箱。"],
        bored: ["安静得让我不习惯，我们出去走走吧。", "要不要听我给你表演一段引擎和声？"],
        dirty: ["我身上卡了好多灰，快帮我拍拍。", "这样出门可不够威风。"],
        evolve: ["我不需要改变形态，拉下拉绳就是最强的我。", "从第一次到最后一次，我的样子都不会变。"],
        level: ["引擎运转得更顺畅了。", "这份力量，我会用来保护你。"],
        dizzy: ["锯齿转得没有方向了……", "地面在晃？还是我的引擎在打转？"],
        ok: ["轰鸣正常，可以出发。", "有我在前面开路，放心走吧。"],
        max: ["我会一直记得，是你让我有了可以回去的地方。", "电锯人不需要别的形态，只需要你在终点等我。"],
        time: {
          dawn: ["清晨的街道很安静，引擎先小声一点。", "天亮了，我们去把昨天没做完的事做完。"],
          morning: ["上午好，今天也让我走在前面。", "阳光照在链齿上，亮得刚刚好。"],
          afternoon: ["午后有点安静，我在这儿守着。", "想打个盹就靠着我吧，我替你挡风。"],
          dusk: ["黄昏的街灯一盏盏亮起来了。", "肚子饿了……晚饭吃什么？"],
          twilight: ["天暗下来时，我会把引擎声放轻。", "别怕，牵着我就不会迷路。"],
          night: ["夜里要守着这片安静，交给我吧。", "晚安。我就在这儿，哪儿也不去。"]
        }
      },
      en: {
        greet: ["BRRRR—here I am! What are we doing today?", "Don't worry. My engine only roars at trouble."],
        pat: ["Careful, keep your hand away from the teeth.", "Hmm... so this is what a head pat feels like."],
        dream: ["I was running through a very quiet forest.", "No noise there, only Pochita breathing."],
        lift: ["I can stay balanced up high. Not bad, right?", "So high! But I like looking down at the street."],
        drop: ["Thump. A solid landing.", "Easy next time, or the floor will complain."],
        eat: ["Meat! Meat gives me even more strength.", "Crunch, crunch—relax, it's just toast."],
        play: ["Catch the ball! ...Maybe I kicked it too hard.", "Chase me. I promise not to start the engine."],
        clean: ["Cool water on metal feels fresh.", "Let's shake off the dust. I want to shine on my entrance."],
        hungry: ["My engine is getting quiet. I need fuel.", "Give me something to eat, or I'll be chewing cardboard."],
        bored: ["It's so quiet I'm not used to it. Let's go out.", "Want to hear a duet of me and my engine?"],
        dirty: ["Dust is stuck in my parts. Give me a pat to shake it off.", "I can't make a proper entrance looking like this."],
        evolve: ["I don't need another form. Pull my cord and I'm at my strongest.", "From first meeting to last, this is the only me."],
        level: ["My engine is running smoother now.", "I'll use this strength to protect you."],
        dizzy: ["The teeth are spinning with no direction...", "Is the ground moving, or is it my engine going in circles?"],
        ok: ["Engine roaring as usual. Ready to go.", "I'll clear the way. Walk safely behind me."],
        max: ["I'll always remember you gave me somewhere to come back to.", "Chainsaw Man needs no other form. Only you waiting at the end."],
        time: {
          dawn: ["The street is quiet at dawn. I'll keep my engine low.", "It's morning. Let's finish what we left from yesterday."],
          morning: ["Good morning. Let me walk in front again today.", "The sun catches my teeth just right."],
          afternoon: ["It's quiet this afternoon. I'll keep watch.", "If you want a nap, lean on me. I'll block the wind."],
          dusk: ["The street lamps are lighting up one by one.", "My stomach is growling... What's for dinner?"],
          twilight: ["When it gets dark, I'll soften my engine.", "Don't be afraid. Hold on to me and you won't get lost."],
          night: ["Leave the quiet watch tonight to me.", "Good night. I'll be right here, going nowhere."]
        }
      }
    }
  },
  makima: {
    id: "makima",
    world: "chainsaw",
    color: "#C9564B",
    tag: { zh: "支配", en: "Control" },
    names: { zh: ["玛奇玛", "玛奇玛", "玛奇玛"], en: ["Makima", "Makima", "Makima"] },
    evolvesAt: [],
    intro: { zh: "总把一切安排得恰到好处的上司，偶尔会露出孩子气的笑。", en: "A supervisor who plans everything to perfection, with a rare childish smile." },
    lines: {
      zh: {
        greet: ["你来了。今天也请多关照。", "我已经替你安排好了，照着做就好。"],
        pat: ["这样做的人可不多。不过，我允许了。", "被摸头的感觉，比预想中更温暖一点。"],
        dream: ["梦里有一片很开阔的院子，大家都在。", "我梦到自己在看一部很久的电影。"],
        lift: ["从这里看出去，整条街都很听话。", "再举高一些，我想看清远处的灯。"],
        drop: ["平安落地。这个结果也在计划之中。", "下次请先告诉我，我好有个准备。"],
        eat: ["热茶配点心，是很好的休息。", "我不挑食，不过请保持桌面整洁。"],
        play: ["规则由我来定，你没有意见吧？", "偶尔输一次也无妨，只要你开心。"],
        clean: ["整洁会让人心情变好。", "谢谢你，连这些小事也替我留意。"],
        hungry: ["到下午茶时间了，有准备点心吗？", "我很少觉得饿，不过现在刚好想吃点什么。"],
        bored: ["无事可做的时候，陪我聊聊天吧。", "那就来猜猜看，我下一步想做什么。"],
        dirty: ["失礼了，请替我整理一下。", "我还以为不会发生这种意外。"],
        evolve: ["我不需要新的样子，现在的一切尽在掌握。", "不变也很好，至少你看我的眼神不会变。"],
        level: ["慢慢地，你变得更可靠了呢。", "这份成长，值得记在我的日程里。"],
        dizzy: ["真是少见，我的方向感居然动摇了。", "请扶我一下。只是暂时而已。"],
        ok: ["一切都在掌握之中。", "今天的安排很顺利，辛苦你了。"],
        max: ["你一直没有让我失望，今后也待在我身边吧。", "我把最特别的位置留给了你，别让我等太久。"],
        time: {
          dawn: ["清晨适合整理今天的计划。", "早。今天的日程，我已经写过一遍了。"],
          morning: ["上午的效率总是很高，你也一样。", "该做的事很多，先来一杯热茶吧。"],
          afternoon: ["午后阳光正好，适合安静地坐一会儿。", "你看起来很努力，我不会亏待你的。"],
          dusk: ["黄昏会把城市的轮廓变得柔和。", "每到这个时刻，我总会想起一些旧事。"],
          twilight: ["天色渐暗，是该回到屋里了。", "街灯亮起的样子，我很喜欢。"],
          night: ["夜深了，剩下的事明天再处理吧。", "晚安。明天也要好好表现。"]
        }
      },
      en: {
        greet: ["You're here. Do take care of me today as well.", "I've already made the arrangements. Just follow along."],
        pat: ["Not many dare to do that. Still, I'll allow it.", "A head pat feels warmer than I expected."],
        dream: ["I dreamed of a wide yard with everyone in it.", "I dreamed I was watching a very long film."],
        lift: ["From up here, the whole street looks so well-behaved.", "A little higher. I want to see the far lights."],
        drop: ["A safe landing. That outcome was planned for.", "Next time tell me first, so I can prepare."],
        eat: ["Hot tea and a little something sweet make a fine break.", "I'm not picky, but do keep the table tidy."],
        play: ["I set the rules. You don't mind, do you?", "Losing once in a while is fine, as long as you're happy."],
        clean: ["Neatness puts one in a better mood.", "Thank you for noticing even these small things."],
        hungry: ["It's tea time. Did you bring any refreshments?", "I rarely get hungry, but I could use a little something now."],
        bored: ["When there is nothing to do, come and talk with me.", "Then guess what I intend to do next."],
        dirty: ["How careless of me. Please help me tidy up.", "I hadn't expected such an accident."],
        evolve: ["I need no new shape. Everything is already under control.", "Staying the same is fine. At least your eyes on me won't change."],
        level: ["Little by little, you've become more dependable.", "This growth deserves a place on my schedule."],
        dizzy: ["How rare. Even my sense of direction has wavered.", "Hold me for a moment. It's only temporary."],
        ok: ["Everything is under control.", "Today's schedule is going smoothly. Well done."],
        max: ["You have never disappointed me. Stay by my side from now on.", "I saved the most special place for you. Don't keep me waiting."],
        time: {
          dawn: ["Dawn is a good time to sort out today's plans.", "Morning. I've already written today's schedule twice."],
          morning: ["Mornings are always efficient, and so are you.", "There is much to do. Let's start with hot tea."],
          afternoon: ["The afternoon sun invites a quiet sit.", "You look hard at work. I won't treat you poorly."],
          dusk: ["Dusk softens the outline of the city.", "This hour always brings back a few old memories."],
          twilight: ["The sky is darkening. Time to go indoors.", "I do like the way the street lamps come on."],
          night: ["It's late. Leave the rest for tomorrow.", "Good night. Do your best again tomorrow."]
        }
      }
    }
  },
  aki: {
    id: "aki",
    world: "chainsaw",
    color: "#4D5E8B",
    tag: { zh: "退魔", en: "Hunter" },
    names: { zh: ["早川秋", "早川秋", "早川秋"], en: ["Aki Hayakawa", "Aki Hayakawa", "Aki Hayakawa"] },
    evolvesAt: [],
    intro: { zh: "总把头发扎得整整齐齐，也总把关心藏在唠叨里。", en: "Always neat, topknot tied just so, and always caring through quiet nagging." },
    lines: {
      zh: {
        greet: ["回来了？先洗手，再说今天的事。", "今天也辛苦了。有好好吃饭吗？"],
        pat: ["头发会乱的……算了，只此一次。", "别闹。我手上还有点事。"],
        dream: ["梦里大家围在一张桌子旁吃饭。", "我梦到弟弟说要一起去放风筝。"],
        lift: ["太高了。快放我下来。", "……上面的风比想象中冷。"],
        drop: ["站稳了。下次别这样突然。", "鞋带没松。还好。"],
        eat: ["味道不错。你也多吃一点。", "我做饭还可以，下次让你尝尝。"],
        play: ["只玩一会儿。我还有事情要做。", "认真一点，我可不会故意让你。"],
        clean: ["清爽多了。衣服也要叠好。", "谢谢。浴室我待会儿自己整理。"],
        hungry: ["还没到饭点……不过可以先准备起来。", "冰箱里应该还有材料。你想吃什么？"],
        bored: ["把桌子收拾一下就不会无聊了。", "要是没事，我教你扎头发吧。"],
        dirty: ["这样可不行，会弄脏屋里的。", "先拍一拍，我带你回去换衣服。"],
        evolve: ["不需要那种事。保持原样，才能随时应对变化。", "我不会变成别的样子，也不会忘记自己的目标。"],
        level: ["今天比昨天更熟练了。", "多一分准备，就少一分危险。"],
        dizzy: ["有点晕……让我靠一下。", "别转，我还没分清方向。"],
        ok: ["准备好了。随时可以行动。", "目前一切安全，继续吧。"],
        max: ["谢谢你陪我走到这里。以后也让我照顾你吧。", "就算我不善言辞，这份心意也一直没变。"],
        time: {
          dawn: ["起得挺早。先把外衣穿好。", "清晨很安静，适合把计划再核对一遍。"],
          morning: ["上午精神最好。该做的事列出来了吗？", "出门之前，门窗都检查过了吗？"],
          afternoon: ["午后容易犯困，喝点茶吧。", "阳光不错，把被褥晒一晒正好。"],
          dusk: ["黄昏了。今天的工作就到这里。", "晚饭想吃什么？我来做。"],
          twilight: ["天快黑了。回家的路要小心。", "把灯打开吧，屋里亮些好。"],
          night: ["很晚了，别熬夜。", "睡前把明天要带的东西准备好。晚安。"]
        }
      },
      en: {
        greet: ["You're back. Wash your hands first, then tell me about your day.", "Good work today. Did you eat properly?"],
        pat: ["My hair will get messy... Fine, just this once.", "Stop fooling around. I'm a little busy."],
        dream: ["I dreamed of everyone eating around one table.", "I dreamed my little brother wanted to fly a kite together."],
        lift: ["That's too high. Put me down.", "...The wind up here is colder than I thought."],
        drop: ["I'm steady. Don't do that so suddenly next time.", "My laces are fine. Good."],
        eat: ["This tastes good. Have some more yourself.", "I'm not a bad cook. Let me make something for you next time."],
        play: ["Only for a little while. I still have things to do.", "Try your best. I won't go easy on you."],
        clean: ["Much better. Clothes need folding too.", "Thanks. I'll tidy the bathroom myself later."],
        hungry: ["It's not mealtime yet... but I can start preparing.", "There should be ingredients in the fridge. What do you want?"],
        bored: ["Clearing the table will cure your boredom.", "If you have nothing to do, I'll teach you how to tie a topknot."],
        dirty: ["This won't do. You'll dirty the room.", "Dust yourself off. I'll take you back to change."],
        evolve: ["No need for that. Staying as I am keeps me ready for anything.", "I won't take another shape, and I won't forget what I'm working toward."],
        level: ["I'm more practiced today than yesterday.", "A little more preparation means a little less danger."],
        dizzy: ["A bit dizzy... let me lean on you.", "Don't spin. I haven't worked out which way is up."],
        ok: ["Prepared. Ready to move whenever you are.", "Everything is safe for now. Carry on."],
        max: ["Thank you for walking this far with me. Let me keep looking after you.", "I may not say it well, but these feelings have never changed."],
        time: {
          dawn: ["Up early. Put your coat on first.", "Dawn is quiet. A good time to double-check the plan."],
          morning: ["My mind is sharpest in the morning. Have you listed what needs doing?", "Before we leave, did you check the doors and windows?"],
          afternoon: ["The afternoon makes one sleepy. Have some tea.", "Good sun. Perfect weather for airing the bedding."],
          dusk: ["It's evening. Today's work ends here.", "What do you want for dinner? I'll cook."],
          twilight: ["Getting dark. Be careful on the way home.", "Let's turn the lights on. It's better bright inside."],
          night: ["It's late. Don't stay up.", "Get everything ready for tomorrow before bed. Good night."]
        }
      }
    }
  }
};
