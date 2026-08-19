// dsh-color-psychology — 色彩心理学：颜色情绪 + 行业配色参考。纯 Node 知识库。
import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "色彩心理学";
const inject = ["tools"];

const COLORS = [
  { id: "red", name: "红色", hex: "#E53935", emotions: ["热情", "能量", "紧迫", "警示"], use: "促销、警示、餐饮（刺激食欲）、游戏。", avoid: "大篇幅正文、医疗（紧张）场景。" },
  { id: "orange", name: "橙色", hex: "#FB8C00", emotions: ["活力", "友好", "创意", "温暖"], use: "CTA 按钮、运动、儿童、快消。" },
  { id: "yellow", name: "黄色", hex: "#FDD835", emotions: ["乐观", "明快", "注意", "童趣"], use: "强调、促销标签、警示、儿童品牌。" },
  { id: "green", name: "绿色", hex: "#43A047", emotions: ["自然", "健康", "成长", "安全"], use: "环保、金融、健康、成功反馈。" },
  { id: "blue", name: "蓝色", hex: "#1E88E5", emotions: ["信任", "专业", "冷静", "科技"], use: "金融、企业、科技、医疗；最通用的信任色。" },
  { id: "purple", name: "紫色", hex: "#8E24AA", emotions: ["奢华", "神秘", "创意", "高贵"], use: "美妆、高端、教育、灵性。" },
  { id: "pink", name: "粉色", hex: "#EC407A", emotions: ["甜美", "温柔", "浪漫", "年轻"], use: "女性向、美妆、母婴、甜点。" },
  { id: "brown", name: "棕色", hex: "#6D4C41", emotions: ["质朴", "可靠", "怀旧", "踏实"], use: "咖啡、手工、农业、复古。" },
  { id: "black", name: "黑色", hex: "#111111", emotions: ["高端", "力量", "正式", "神秘"], use: "奢侈品、时尚、科技、极简。" },
  { id: "white", name: "白色", hex: "#FFFFFF", emotions: ["纯净", "简洁", "留白", "干净"], use: "医疗、极简、留白、背景。" },
  { id: "gray", name: "灰色", hex: "#757575", emotions: ["中性", "沉稳", "平衡", "低调"], use: "辅助色、正文、企业背景。" },
  { id: "cyan", name: "青色", hex: "#00ACC1", emotions: ["清爽", "科技", "透明", "冷静"], use: "科技、水/清洁、数据可视化。" },
];

const INDUSTRIES = [
  { industry: "科技/互联网", colors: "蓝、青、黑、白", reason: "传递信任、专业与前沿感。" },
  { industry: "金融/银行", colors: "深蓝、绿、金", reason: "稳重可信 + 财富与增长。" },
  { industry: "医疗/健康", colors: "蓝、绿、白", reason: "洁净、平静、安全。" },
  { industry: "餐饮/食品", colors: "红、橙、黄", reason: "暖色刺激食欲、制造活力。" },
  { industry: "美妆/时尚", colors: "粉、紫、黑、金", reason: "优雅、奢华、女性化。" },
  { industry: "环保/农业", colors: "绿、棕、米白", reason: "自然、有机、可持续。" },
  { industry: "教育/儿童", colors: "橙、黄、绿、蓝", reason: "明快友好、降低距离感。" },
  { industry: "奢侈品", colors: "黑、金、深紫", reason: "高端、稀缺、权威。" },
];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "list_color_emotions",
    description: "列出各颜色的情绪联想与典型用途/避用场景（12 种常见色），帮助按品牌调性选色。",
    parameters: {},
    output: {
      schema: {
        type: "object", additionalProperties: false,
        properties: {
          count: { type: "integer", required: true },
          colors: { type: "array", required: true, items: { type: "object", additionalProperties: false, properties: { id: { type: "string", required: true }, name: { type: "string", required: true }, hex: { type: "string", required: true }, emotions: { type: "array", required: true, items: { type: "string" } }, use: { type: "string", required: true }, avoid: { type: "string", required: true } } } },
        },
      },
      render: (_a, v) => [{ type: "text", text: v.colors.map((c) => `- ${c.name}（${c.hex}）：${c.emotions.join("、")}。用途：${c.use}${c.avoid ? "；避用：" + c.avoid : ""}`).join("\n") }],
    },
    execute: async () => ({ count: COLORS.length, colors: COLORS.map((c) => ({ ...c })) }),
  }));

  ctx.tools.register(defineTool({
    name: "get_color_emotion",
    description: "查询某颜色的情绪联想与用途。`id` 传颜色 id（red/orange/yellow/green/blue/purple/pink/brown/black/white/gray/cyan）或中文名。",
    parameters: { id: { type: "string", required: true, description: "颜色 id 或中文名。" } },
    output: {
      schema: {
        type: "object", additionalProperties: false,
        properties: { name: { type: "string", required: true }, hex: { type: "string", required: true }, emotions: { type: "array", required: true, items: { type: "string" } }, use: { type: "string", required: true }, avoid: { type: "string", required: true } },
      },
      render: (_a, v) => [{ type: "text", text: `【${v.name}】${v.hex}\n情绪：${v.emotions.join("、")}\n用途：${v.use}\n避用：${v.avoid}` }],
    },
    execute: async (args) => {
      const c = COLORS.find((x) => x.id === args.id || x.name.includes(args.id));
      if (!c) throw new Error(`未找到颜色：${args.id}`);
      return { name: c.name, hex: c.hex, emotions: c.emotions, use: c.use, avoid: c.avoid };
    },
  }));

  ctx.tools.register(defineTool({
    name: "industry_colors",
    description: "返回各行业常用配色及原因（科技/金融/医疗/餐饮/美妆/环保/教育/奢侈品）。",
    parameters: {},
    output: {
      schema: {
        type: "object", additionalProperties: false,
        properties: { industries: { type: "array", required: true, items: { type: "object", additionalProperties: false, properties: { industry: { type: "string", required: true }, colors: { type: "string", required: true }, reason: { type: "string", required: true } } } } },
      },
      render: (_a, v) => [{ type: "text", text: v.industries.map((i) => `- ${i.industry}：${i.colors}（${i.reason}）`).join("\n") }],
    },
    execute: async () => ({ industries: INDUSTRIES.map((i) => ({ ...i })) }),
  }));
}

export { apply, inject, name };
