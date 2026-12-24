import { CompanionSpeciesId, ThemeId } from '../types';

export interface CompanionStageInfo {
  stage: number; // 1..4
  title: string;
  minExp: number;
  summary: string;
}

export interface CompanionSpecies {
  id: CompanionSpeciesId;
  name: string;
  englishName: string;
  element: string;
  tagline: string;
  accentColor: string;
  softBg: string;
  quotes: {
    idle: string[];
    pet: string[];
    study: string[];
    celebrate: string[];
  };
  stages: [CompanionStageInfo, CompanionStageInfo, CompanionStageInfo, CompanionStageInfo];
}

export const STAGE_THRESHOLDS = [0, 100, 260, 500] as const;

export function getCompanionStageIndex(exp: number): number {
  if (exp >= STAGE_THRESHOLDS[3]) return 3;
  if (exp >= STAGE_THRESHOLDS[2]) return 2;
  if (exp >= STAGE_THRESHOLDS[1]) return 1;
  return 0;
}

export function getStageProgress(exp: number): {
  stageIndex: number;
  stageNumber: number;
  isMax: boolean;
  currentInStage: number;
  neededForNext: number;
  remainingExp: number;
  percent: number;
} {
  const stageIndex = getCompanionStageIndex(exp);
  const isMax = stageIndex === 3;
  if (isMax) {
    return {
      stageIndex,
      stageNumber: 4,
      isMax: true,
      currentInStage: exp - STAGE_THRESHOLDS[3],
      neededForNext: 0,
      remainingExp: 0,
      percent: 100,
    };
  }
  const floor = STAGE_THRESHOLDS[stageIndex];
  const ceil = STAGE_THRESHOLDS[stageIndex + 1];
  const currentInStage = Math.max(0, exp - floor);
  const neededForNext = ceil - floor;
  const remainingExp = Math.max(0, ceil - exp);
  const percent = Math.min(100, Math.round((currentInStage / neededForNext) * 100));
  return {
    stageIndex,
    stageNumber: stageIndex + 1,
    isMax: false,
    currentInStage,
    neededForNext,
    remainingExp,
    percent,
  };
}

export const COMPANION_SPECIES: CompanionSpecies[] = [
  {
    id: 'star-owl',
    name: '星羽枭',
    englishName: 'Starfeather Owl',
    element: '星辉 · 睿智',
    tagline: '沉静善思的书桌守望者，喜欢陪你在灯下解难题',
    accentColor: '#4A6FA5',
    softBg: '#EAF0F8',
    quotes: {
      idle: [
        '把最难的那科先挑出来，我们一起拆解。',
        '今晚的星光很清楚，适合安静读几页好书。',
        '每攻克一道错题，我的尾羽就会多亮一颗星。',
      ],
      pet: [
        '咕呜——羽毛顺滑了不少，谢谢你！',
        '被你摸一摸头，感觉又能多记住十个好词。',
        '哈哈，别挠耳羽啦，好痒！',
      ],
      study: [
        '嘘，我正在帮你守着时间，专心看题吧。',
        '你的笔尖沙沙响，是书桌上最好听的声音。',
        '保持这个节奏，就快完成这一轮专注了！',
      ],
      celebrate: [
        '稳稳拿下！星羽为你闪了一下。',
        '太利落了，这次进步看得见！',
      ],
    },
    stages: [
      { stage: 1, title: '绒星雏枭', minExp: 0, summary: '圆滚滚的初生小猫头鹰，胸口藏着第一点微光。' },
      { stage: 2, title: '巡林书枭', minExp: 100, summary: '羽翼舒展，戴上了青铜小单片镜，善于理清思路。' },
      { stage: 3, title: '星辉夜枭', minExp: 260, summary: '双翼点缀星轨纹路，飞过之处落下淡淡银尘。' },
      { stage: 4, title: '苍穹星羽枭', minExp: 500, summary: '头顶浮现星象环冠，成为掌控静谧智慧的完全体。' },
    ],
  },
  {
    id: 'obsidian-dragon',
    name: '曜石幼龙',
    englishName: 'Obsidian Drake',
    element: '曜火 · 毅力',
    tagline: '外冷内热的硬核小龙，最欣赏说到做到的行动力',
    accentColor: '#C46838',
    softBg: '#F9ECE4',
    quotes: {
      idle: [
        '别拖延，挑一个任务直接开打，我给你压阵！',
        '真正的高手，都是把每天的小事做到位。',
        '今天的作业清单列好了吗？我们逐个清场。',
      ],
      pet: [
        '哼，龙角可不是随便让人碰的……不过你可以。',
        '暖暖的，体内的熔金能量涨了一点！',
        '再拍一下龙鳞，等会儿专注绝对不走神！',
      ],
      study: [
        '进入攻坚模式！计时结束前绝不乱动。',
        '我正在给你烤暖光小火苗，专心写下去。',
        '专注力拉满了，这波稳赢！',
      ],
      celebrate: [
        '干得漂亮！龙炎为你点亮一格能量。',
        '硬核通关，距离下一次进化又近了一步！',
      ],
    },
    stages: [
      { stage: 1, title: '曜石雏龙', minExp: 0, summary: '刚破壳的小黑曜龙，额头冒着一点温暖的琥珀火苗。' },
      { stage: 2, title: '岩翼战龙', minExp: 100, summary: '背生坚韧岩翼，鳞片浮现淡金纹路，行动力大增。' },
      { stage: 3, title: '熔金角龙', minExp: 260, summary: '双角流转熔金微光，沉稳有力，能独自迎战难题。' },
      { stage: 4, title: '曜穹古龙', minExp: 500, summary: '展翼生辉、金焰环绕，蜕变为守护自律的曜穹完全体。' },
    ],
  },
  {
    id: 'cloud-whale',
    name: '云鲸',
    englishName: 'Cloud Whale',
    element: '流云 · 从容',
    tagline: '漂浮在晴空里的温柔巨兽，帮你把焦躁吹成晚风',
    accentColor: '#3C829E',
    softBg: '#E6F2F7',
    quotes: {
      idle: [
        '深吸一口气，慢慢来，反而会写得又快又稳。',
        '我把今天的烦恼都吸进云朵里啦，轻松开始吧。',
        '你每坚持一天，我游过的晴空就宽阔一分。',
      ],
      pet: [
        '呼噜——头顶冒出了一朵圆圆的小晴云！',
        '轻轻拍拍背，像微风掠过海面一样舒服。',
        '今天也要记得多喝温水，别忘了眨眨眼哦。',
      ],
      study: [
        '我正安安静静浮在桌角，陪你游完这段专注时间。',
        '像鲸鱼潜入深海一样，沉下心来思考吧。',
        '呼吸平稳，节奏特别棒。',
      ],
      celebrate: [
        '一道彩虹从云端划过，恭喜完成！',
        '太从容啦，经验值像雨滴一样落进云海。',
      ],
    },
    stages: [
      { stage: 1, title: '雾泡小鲸', minExp: 0, summary: '巴掌大的半透明云朵小鲸，游动时吐出细碎水珠。' },
      { stage: 2, title: '乘风浮鲸', minExp: 100, summary: '鳍翼舒展如白帆，能稳稳托起一缕晴空晚霞。' },
      { stage: 3, title: '霓虹云鲸', minExp: 260, summary: '脊背流淌浅碧与琥珀云纹，周身环绕轻盈气旋。' },
      { stage: 4, title: '沧溟星云鲸', minExp: 500, summary: '背负浮岛星云与虹光羽鳍，自在翱翔于知识长空。' },
    ],
  },
  {
    id: 'forest-fox',
    name: '森灵狐',
    englishName: 'Forest Spirit Fox',
    element: '青木 · 灵动',
    tagline: '机敏轻快的林间少年，总能帮你在枯燥里找到乐趣',
    accentColor: '#3D8A6D',
    softBg: '#E6F3EC',
    quotes: {
      idle: [
        '先完成一件小事热热身，手感马上就来了！',
        '尾巴尖都在替你打气，今天冲个满贯怎么样？',
        '书本里藏着好多宝藏，我们去把它们翻出来！',
      ],
      pet: [
        '哇！被摸耳朵的时候尾巴会自动摇起来。',
        '嘿嘿，今天心情满格，一起出发！',
        '给你一片幸运青芽叶，做题思路全打通！',
      ],
      study: [
        '我把耳朵竖起来替你挡住杂音，安心写吧。',
        '好专注啊，连森林里的风都放慢了脚步。',
        '继续加油，完成后我们一起伸个大懒腰！',
      ],
      celebrate: [
        '嗖的一下就完成了，真利索！',
        '青芽能量到手，森林又茂盛了一圈！',
      ],
    },
    stages: [
      { stage: 1, title: '绒芽小狐', minExp: 0, summary: '耳尖顶着嫩绿小芽的林间幼狐，眼神充满好奇。' },
      { stage: 2, title: '青苔灵狐', minExp: 100, summary: '身姿修长敏捷，围着一条会发光的青藤围巾。' },
      { stage: 3, title: '翠焰双尾狐', minExp: 260, summary: '长出灵动双尾，尾尖跃动温润的青玉光点。' },
      { stage: 4, title: '森境九华狐', minExp: 500, summary: '三尾绽放森灵光环，额生玉叶印记，成为林间守护灵。' },
    ],
  },
  {
    id: 'moss-turtle',
    name: '青苔龟',
    englishName: 'Mossback Tortoise',
    element: '大地 · 踏实',
    tagline: '背着小小花园的稳健派，相信每天一点点就能长成高山',
    accentColor: '#5B8453',
    softBg: '#EBF3E7',
    quotes: {
      idle: [
        '不急不躁，写清楚每一个步骤，就是最快的路。',
        '你坚持的每一天，都在我背上种下一棵小树苗。',
        '字写端正、错题弄懂，稳稳攒下属于自己的底气。',
      ],
      pet: [
        '慢悠悠眨眨眼……谢谢你的照顾。',
        '壳上的小花今天好像又多开了一朵！',
        '敲一敲龟壳，好运和耐心都装满啦。',
      ],
      study: [
        '像扎根泥土一样沉住气，我一直陪在旁边。',
        '一题一题来，把基础打得像岩石一样结实。',
        '稳得很，你今天的定力真让人佩服。',
      ],
      celebrate: [
        '踏踏实实拿下一分！背上的绿意更浓了。',
        '日积月累的力量，正在悄悄开花结果。',
      ],
    },
    stages: [
      { stage: 1, title: '鹅卵小龟', minExp: 0, summary: '圆润像溪边鹅卵石的小乌龟，背壳冒出两片三叶草。' },
      { stage: 2, title: '苔甲步龟', minExp: 100, summary: '青苔铺满背甲，冒出了一株挺拔的小松苗。' },
      { stage: 3, title: '碧岩灵龟', minExp: 260, summary: '背甲化作层叠玉岩，清泉与微花在背上自然生长。' },
      { stage: 4, title: '浮岛苍穹龟', minExp: 500, summary: '托起一座生机盎然的云上微缩山林，稳重而壮阔。' },
    ],
  },
  {
    id: 'wind-lion',
    name: '风铃狮',
    englishName: 'Windchime Lion',
    element: '晴风 · 勇气',
    tagline: '阳光爽朗的小队长，用勇敢和朝气把拖延一扫而空',
    accentColor: '#C9892F',
    softBg: '#FCF2E1',
    quotes: {
      idle: [
        '抬头挺胸！今天的挑战清单，我们来个漂亮开局。',
        '运动、阅读、作业全都要，做个精力满满的小队长！',
        '迎风跑起来，困难其实没想象中那么高。',
      ],
      pet: [
        '哈哈哈，鬃毛被你揉蓬松啦，更有气势了！',
        '击个掌！今天一定能超额完成目标。',
        '风铃响了，说明今天会有开心事发生！',
      ],
      study: [
        '小队长进入冲锋专注状态，谁也别想打扰你！',
        '稳住呼吸，把注意力全部聚焦在眼前这一页。',
        '你认真起来的样子，真的特别帅！',
      ],
      celebrate: [
        '漂亮！晴风吹过，风铃发出了清脆的响声。',
        '勇气值拉满，继续向下一形态进发！',
      ],
    },
    stages: [
      { stage: 1, title: '绒鬃幼狮', minExp: 0, summary: '脖颈挂着一枚小青铜铃的奶金幼狮，爱蹦爱跳。' },
      { stage: 2, title: '疾风小狮', minExp: 100, summary: '鬃毛随风扬起，步伐轻快，胸前飘起浅碧风带。' },
      { stage: 3, title: '铃羽鬃狮', minExp: 260, summary: '金色流风环绕颈鬃，奔跑时带起清亮风铃回响。' },
      { stage: 4, title: '晴空御风狮', minExp: 500, summary: '光翼流风在肩后舒展，成为自信闪耀的晴空守护者。' },
    ],
  },
];

export function getSpeciesById(id: CompanionSpeciesId): CompanionSpecies {
  return COMPANION_SPECIES.find((s) => s.id === id) || COMPANION_SPECIES[0];
}

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  swatch: string;
  paper: string;
}

export const THEME_OPTIONS: ThemeMeta[] = [
  { id: 'celadon', name: '青瓷玉绿', swatch: '#3d8a6d', paper: '#f7f5ee' },
  { id: 'apricot', name: '暖杏晴日', swatch: '#c57834', paper: '#faf6ef' },
  { id: 'lake', name: '晴空湖蓝', swatch: '#3c7b9e', paper: '#f3f6f9' },
  { id: 'peach', name: '暮桃柔粉', swatch: '#b86678', paper: '#faf4f4' },
];
