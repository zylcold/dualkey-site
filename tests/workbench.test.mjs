import test from 'node:test';
import assert from 'node:assert/strict';
import { tasks } from '../site/workbench-data.js';
import { statuses, filterTasks, summarize } from '../site/workbench-model.js';

test('主题以公开资料为背景，进度和讨论可追溯到公开 Issue', () => {
  assert.ok(tasks.length >= 7);
  for (const task of tasks) {
    for (const key of ['goal', 'background', 'planA', 'planB', 'tests', 'criteria', 'conclusion', 'next']) {
      assert.ok(task[key], task.title + key);
    }
    assert.ok(statuses.includes(task.status));
    assert.ok(task.issue, task.title + ' 缺少公开 Issue 编号');
    if (task.issue) {
      assert.ok(Number.isSafeInteger(task.issue));
      for (const update of task.updates || []) {
        assert.ok(Number.isSafeInteger(update.comment) && update.text && update.date);
      }
    } else {
      assert.equal(task.status, '待确认');
      assert.equal(task.acceptance, '待确认');
      assert.match(task.source, /^(\.\/|https:\/\/apps\.apple\.com\/)/);
    }
  }
});

test('组合筛选包含评论摘要和关联编号，重置后还原', () => {
  const filters = { type: 'Issue', version: '1.9', module: '官网', status: '已完成' };
  const sample = tasks.filter(task => task.issue === 2);
  assert.equal(filterTasks(sample, filters, '补拍').length, 1);
  assert.equal(filterTasks(sample, filters, '#2')[0].issue, 2);
  assert.equal(filterTasks(sample, { ...filters, status: '暂缓' }, '').length, 0);
  assert.equal(filterTasks(tasks, {}, '').length, tasks.length);
});

test('更新 Issue 快照后重算风险、依赖和后续动作', () => {
  const task = { review: '有影响', acceptance: '未通过', updates: [
    { risk: '对比度不足', dependency: '皮肤', next: '复测' },
  ] };
  const first = summarize(task);
  assert.ok(first.风险.includes('对比度不足'));
  assert.ok(first.依赖.includes('皮肤'));
  assert.ok(first.下一步.includes('复测'));
  const edited = summarize({ ...task, updates: [], acceptance: '通过', review: '无影响' });
  assert.deepEqual(edited.风险, []);
  assert.ok(!edited.下一步.includes('复测'));
});
