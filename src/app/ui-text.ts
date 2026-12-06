/**
 * The plugin's own copy, in Chinese.
 *
 * Only the surfaces this plugin owns are translated: the gallery page, the
 * board's chrome, and the notices a card draws. The component vocabulary of the
 * `ui` language (`Card`, `Slider`, `Chart`) stays in English because those are
 * names a model writes, not words the user reads.
 *
 * A dictionary with an English fallback means the same keys serve both, so a
 * key added here without an English entry still renders rather than showing
 * `undefined`.
 *
 * @module app/ui-text
 */

/** Every string this plugin draws outside a spec. */
export type UiText = {
  readonly 'panel.title': string;
  readonly 'gallery.title': string;
  readonly 'gallery.subtitle': string;
  readonly 'gallery.browse': string;
  readonly 'gallery.playground': string;
  readonly 'gallery.search': string;
  readonly 'gallery.noMatch': string;
  readonly 'gallery.noExample': string;
  readonly 'gallery.reading': string;
  readonly 'gallery.hint': string;
  readonly 'gallery.wouldSend': string;
  readonly 'card.building': string;
  readonly 'card.broken': string;
  readonly 'card.source': string;
  readonly 'card.hideSource': string;
  readonly 'card.specSource': string;
  readonly 'card.copied': string;
  readonly 'card.sourceCopied': string;
  readonly 'card.copyFailed': string;
  readonly 'card.warning': string;
  readonly 'card.warnings': string;
  readonly 'board.title': string;
  readonly 'board.pinView': string;
  readonly 'board.pinRight': string;
  readonly 'order.pinView': string;
  readonly 'order.pinRight': string;
  readonly 'order.7d': string;
  readonly 'order.30d': string;
  readonly 'order.90d': string;
  readonly 'order.gmv': string;
  readonly 'order.orders': string;
  readonly 'order.paidRate': string;
  readonly 'order.refundRate': string;
  readonly 'order.trend': string;
  readonly 'order.channels': string;
  readonly 'order.failures': string;
  readonly 'order.regions': string;
  readonly 'order.analysis': string;
  readonly 'order.vsHalf': string;
  readonly 'group.Layout': string;
  readonly 'group.Content': string;
  readonly 'group.Media': string;
  readonly 'group.Data': string;
  readonly 'group.Inputs': string;
  readonly 'group.Widgets': string;
  readonly 'group.Project': string;
  readonly 'group.Dev': string;
  readonly 'group.Manage': string;
  readonly 'group.Evidence': string;
  readonly 'gallery.count': string;
  readonly 'severity.critical': string;
  readonly 'severity.high': string;
  readonly 'severity.medium': string;
  readonly 'severity.low': string;
  readonly 'severity.info': string;
  readonly 'severity.error': string;
  readonly 'severity.warning': string;
  readonly 'severity.suggestion': string;
  readonly 'action.fixAll': string;
  readonly 'action.fixThis': string;
  readonly 'action.addToReply': string;
  readonly 'action.add': string;
  readonly 'action.addRow': string;
  readonly 'action.addItem': string;
};

/** The Chinese dictionary, which is the shipped language. */
const ZH: UiText = {
  'panel.title': '内联界面',
  'gallery.title': '内联界面组件库',
  'gallery.subtitle': '{components} 个组件 · {examples} 个可运行示例',
  'gallery.browse': '浏览',
  'gallery.playground': '试验台',
  'gallery.search': '搜索 {count} 个组件，例如 Chart、Map、Decision',
  'gallery.noMatch': '没有组件匹配“{query}”。',
  'gallery.noExample': '{name} 还没有可运行示例。在回复里用 ui 代码块写一个。',
  'gallery.reading': '正在读取示例…',
  'gallery.hint': '修改下面这段规格，并直接操作实时预览。',
  'gallery.wouldSend': '回复按钮本会发送：{text}',
  'card.building': '正在构建界面…',
  'card.broken': '这个界面无法渲染',
  'card.source': '规格',
  'card.hideSource': '收起规格',
  'card.specSource': '规格源码',
  'card.copied': '已复制',
  'card.sourceCopied': '源码已复制',
  'card.copyFailed': '复制失败',
  'card.warning': '1 条警告',
  'card.warnings': '{count} 条警告',
  'board.title': '订单监控',
  'board.pinView': '固定到会话',
  'board.pinRight': '固定到右侧',
  'order.pinView': '固定到会话',
  'order.pinRight': '固定到右侧',
  'order.7d': '近 7 天',
  'order.30d': '近 30 天',
  'order.90d': '近 90 天',
  'order.gmv': '成交总额',
  'order.orders': '订单量',
  'order.paidRate': '支付成功率',
  'order.refundRate': '退款率',
  'order.trend': '趋势',
  'order.channels': '渠道构成',
  'order.failures': '失败原因',
  'order.regions': '区域表现',
  'order.analysis': '分析',
  'order.vsHalf': '较上半期',
  'group.Layout': '布局',
  'group.Content': '内容',
  'group.Media': '媒体',
  'group.Data': '数据',
  'group.Inputs': '输入',
  'group.Widgets': '小组件',
  'group.Project': '项目',
  'group.Dev': '开发',
  'group.Manage': '管理',
  'group.Evidence': '证据',
  'gallery.count': '{components} 个组件',
  'severity.critical': '严重',
  'severity.high': '高',
  'severity.medium': '中',
  'severity.low': '低',
  'severity.info': '提示',
  'severity.error': '错误',
  'severity.warning': '警告',
  'severity.suggestion': '建议',
  'action.fixAll': '全部修复',
  'action.fixThis': '修复这条',
  'action.addToReply': '加入回复',
  'action.add': '添加',
  'action.addRow': '+ 添加一行',
  'action.addItem': '添加一项…',
};

/** The English dictionary, used when the active language is English. */
const EN: Record<keyof UiText, string> = {
  'panel.title': 'Inline UI',
  'gallery.title': 'Inline UI gallery',
  'gallery.subtitle': '{components} components · {examples} worked examples',
  'gallery.browse': 'Browse',
  'gallery.playground': 'Playground',
  'gallery.search': 'Search {count} components, e.g. Chart, Map, Decision',
  'gallery.noMatch': 'No component matches “{query}”.',
  'gallery.noExample': 'No worked example ships for {name}. Write one in a reply with a ui block.',
  'gallery.reading': 'Reading example…',
  'gallery.hint': 'Edit the spec and interact with the live preview.',
  'gallery.wouldSend': 'A reply button would send: {text}',
  'card.building': 'Building UI…',
  'card.broken': 'This UI couldn’t be rendered',
  'card.source': 'Source',
  'card.hideSource': 'Hide source',
  'card.specSource': 'Spec source',
  'card.copied': 'Copied',
  'card.sourceCopied': 'Source copied',
  'card.copyFailed': 'Could not copy',
  'card.warning': '1 warning',
  'card.warnings': '{count} warnings',
  'board.title': 'Order monitoring',
  'board.pinView': 'Pin to view',
  'board.pinRight': 'Pin right',
  'order.pinView': 'Pin to view',
  'order.pinRight': 'Pin right',
  'order.7d': 'Last 7 days',
  'order.30d': 'Last 30 days',
  'order.90d': 'Last 90 days',
  'order.gmv': 'Turnover',
  'order.orders': 'Orders',
  'order.paidRate': 'Paid rate',
  'order.refundRate': 'Refund rate',
  'order.trend': 'Trend',
  'order.channels': 'Channels',
  'order.failures': 'Failed payments',
  'order.regions': 'Regions',
  'order.analysis': 'Analysis',
  'order.vsHalf': 'vs first half',
  'group.Layout': 'Layout',
  'group.Content': 'Content',
  'group.Media': 'Media',
  'group.Data': 'Data',
  'group.Inputs': 'Inputs',
  'group.Widgets': 'Widgets',
  'group.Project': 'Project',
  'group.Dev': 'Dev',
  'group.Manage': 'Manage',
  'group.Evidence': 'Evidence',
  'gallery.count': '{components} components',
  'severity.critical': 'Critical',
  'severity.high': 'High',
  'severity.medium': 'Medium',
  'severity.low': 'Low',
  'severity.info': 'Info',
  'severity.error': 'Error',
  'severity.warning': 'Warning',
  'severity.suggestion': 'Suggestion',
  'action.fixAll': 'Fix all',
  'action.fixThis': 'Fix this',
  'action.addToReply': 'Add to reply',
  'action.add': 'Add',
  'action.addRow': '+ Add row',
  'action.addItem': 'Add item…',
};

/** Which dictionary a lookup uses. */
export type UiLang = 'zh' | 'en';

/** Every dictionary this plugin ships. */
export const DICTIONARIES: Readonly<Record<UiLang, Readonly<Record<string, string>>>> = { zh: ZH, en: EN };

/**
 * Bind the copy to one language.
 *
 * @param lang - the language to render; Chinese is the shipped default.
 * @returns a lookup that fills `{name}` placeholders.
 */
export function uiText(lang: UiLang = 'zh'): (key: keyof UiText, values?: Record<string, string | number>) => string {
  const dict: Readonly<Record<string, string>> = DICTIONARIES[lang] ?? ZH;
  return (key, values) => {
    const template = dict[key] ?? ZH[key] ?? String(key);
    if (values === undefined) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      Object.hasOwn(values, name) ? String(values[name]) : match);
  };
}

/** The default lookup: Chinese, which is what this build ships. */
export const t = uiText('zh');
