import { tasks, snapshot } from './workbench-data.js';
import { statuses, labels, filterTasks, summarize } from './workbench-model.js';

const $ = id => document.getElementById(id);
const panel = $('panel');
const repo = 'https://github.com/zylcold/dualkey-site';
let state = '';
$('snapshot').textContent = '公开 Issue 动态 · 整理于 ' + snapshot;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, action, className) {
  const node = element('button', text, className);
  node.type = 'button';
  node.onclick = action;
  return node;
}

function link(label, url) {
  const a = element('a', label);
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

const filters = {};
for (const field of ['version', 'target', 'priority', 'module', 'review', 'acceptance', 'type']) {
  const label = element('label', labels[field]);
  const control = element('select');
  const values = new Set(tasks.map(task => task[field]));
  control.add(new Option('全部', ''));
  for (const value of values) control.add(new Option(value, value));
  filters[field] = control;
  label.append(control);
  $('reset').before(label);
  control.onchange = render;
}

$('toggle').onclick = () => {
  const open = $('filters').classList.toggle('expanded');
  $('toggle').setAttribute('aria-expanded', String(open));
};

function reset() {
  state = $('search').value = '';
  for (const filter of Object.values(filters)) filter.value = '';
  render();
}

const tabs = ['', ...statuses].map(status => {
  const tab = button(status || '全部', () => { state = status; render(); });
  tab.append(element('span'));
  $('states').append(tab);
  return { status, tab };
});

function render() {
  const count = Object.values(filters).filter(filter => filter.value).length;
  $('toggle').textContent = '筛选' + (count ? ' ' + count : '');
  const values = Object.fromEntries(Object.entries(filters).map(([name, control]) => [name, control.value]));
  const rows = filterTasks(tasks, values, $('search').value);
  for (const { status, tab } of tabs) {
    tab.setAttribute('aria-pressed', String(state === status));
    tab.lastChild.textContent = rows.filter(task => !status || status === task.status).length;
  }
  const visible = rows.filter(task => !state || state === task.status);
  $('results').textContent = (state || '全部任务') + ' · ' + visible.length + ' 项';
  $('tasks').replaceChildren(...visible.map(row));
  if (!visible.length) {
    const empty = element('div', null, 'empty');
    empty.append(element('h3', '没有匹配的任务'), button('清空筛选', () => { reset(); $('search').focus(); }));
    $('tasks').append(empty);
  }
}

const icons = {
  候选栏: 'M3 5h18v14H3z M7 9h4v6H7z M15 9h2m-2 5h2',
  语言切换: 'M3 7h12l-4-4M15 7l-4 4M21 17H9l4 4M9 17l4-4',
  输入纠错: 'M5 12l4 4L19 6M4 20h16',
  触控: 'M12 2v4m0 12v4M2 12h4m12 0h4M12 4a8 8 0 1 0 .01 0M12 10a2 2 0 1 0 .01 0',
  稳定性: 'M2 12h5l3-8 4 16 3-8h5',
  词典: 'M5 20V5q0-2 2-2h12v18H7q-2 0-2-2t2-2h12M9 8h6m-6 4h4',
  练习: 'M3 5h18v14H3z M7 9h.5m4 0h.5m4 0h.5M8 14h8',
};
function symbol(module) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', Object.hasOwn(icons, module) ? icons[module] : 'M5 3h14v18H5zM9 8h6m-6 4h6');
  svg.append(path);
  return svg;
}

function row(task) {
  const item = element('article', null, 'task');
  const info = element('div', null, 'info');
  const title = button(task.title, () => detail(task), 'title');
  info.append(title, element('p', task.goal || '目标待补充'));
  const meta = element('div', null, 'meta');
  meta.append(element('span', task.module + ' · ' + (task.issue ? 'Issue #' + task.issue : task.type)),
    element('span', '参考 ' + task.version + (['待确认', '不适用'].includes(task.target) ? '' : ' → 计划 ' + task.target)));
  if (task.priority !== '待确认' || task.review === '有影响') {
    meta.append(element('span', '优先级 ' + task.priority + ' · 审核' + task.review));
  }
  const status = element('div', null, 'status');
  status.append(element('span', task.status, 'badge s' + statuses.indexOf(task.status)),
    element('small', task.acceptance === '网站自检通过' ? task.acceptance : '验收' + task.acceptance));
  const action = task.issue
    ? link('讨论 ↗', repo + '/issues/' + task.issue)
    : button('查看详情', () => detail(task));
  action.className = 'secondary';
  action.setAttribute('aria-label', (task.issue ? '查看讨论' : '查看详情') + task.title);
  item.append(symbol(task.module), info, meta, status, action);
  return item;
}

function show(title, ...nodes) {
  $('panel-title').textContent = title;
  $('content').replaceChildren(...nodes);
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  $('panel-title').focus({ preventScroll: true });
}
$('close').onclick = () => panel.close();

function group(className, ...nodes) {
  const box = element('div', null, className);
  box.append(...nodes);
  return box;
}

function section(title, ...nodes) {
  const section = element('section');
  section.append(element('h3', title), ...nodes);
  return section;
}

function summary(task) {
  const box = section('自动汇总', element('p', '根据审核影响、优先级、版本、验收状态和已整理的 Issue 记录生成。'));
  for (const [name, list] of Object.entries(summarize(task))) {
    box.append(group('summary-line', element('strong', name), element('span', [...new Set(list)].join('；') || '暂无记录')));
  }
  box.className = 'summary';
  return box;
}

function detail(task) {
  const field = key => group('field', element('strong', labels[key]), element('p', task[key] || '待补充'));
  const nodes = [
    element('p', [task.issue ? '公开 Issue' : task.status === '暂无计划' ? '不规划建议' : '已完成更新', task.module, task.type === 'Issue' ? '' : task.type, task.status].filter(Boolean).join(' · '), 'kicker'),
  ];
  if (task.issue) {
    const url = repo + '/issues/' + task.issue;
    const refs = group('actions', link('Issue #' + task.issue + ' · 查看讨论 ↗', url));
    if (task.pr) refs.append(link('PR #' + task.pr + ' ↗', repo + '/pull/' + task.pr));
    nodes.push(refs);
    if (task.updates?.length) {
      nodes.push(section('评论与更新', ...task.updates.map(update =>
        group('update', link(update.date + ' ↗', url + '#issuecomment-' + update.comment), element('p', update.text)))));
    }
  } else {
    const notice = task.status === '暂无计划'
      ? '该建议暂无实现计划，以下为结论记录。'
      : task.status === '已完成'
        ? '本条按公开版本记录与公开 Issue 整理，具体以公开版本说明为准。'
        : '暂无关联的公开 Issue。以下为参考资料和讨论建议，计划与验收待确认。';
    nodes.push(element('p', notice, 'notice'));
  }
  nodes.push(
    group('facts', ...['version', 'target', 'priority', 'review', 'acceptance'].map(field)),
    field('background'), field('goal'),
    section('候选方案对比', group('compare', field('planA'), field('planB')), field('decision')),
    section('测试与验收', field('tests'), field('criteria'), field('conclusion')),
    field('next'),
  );
  if (task.source) nodes.push(link(task.sourceName + ' ↗', task.source));
  if (!task.issue) nodes.push(link('浏览公开 Issue 列表 ↗', repo + '/issues?q=is%3Aissue'));
  nodes.push(summary(task));
  show(task.title, ...nodes);
}

$('search').oninput = render;
$('reset').onclick = reset;
reset();
