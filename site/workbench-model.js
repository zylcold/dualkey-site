export const statuses = ['待处理', '进行中', '待验证', '已完成', '暂缓', '暂无计划', '待确认'];
export const labels = {
  title: '任务名称', module: '模块', type: '类型', version: '参考版本', target: '计划版本',
  priority: '优先级', status: '状态', review: '审核影响', acceptance: '验收结果',
  background: '背景', goal: '目标', planA: '方案 A', planB: '方案 B', decision: '方案取舍',
  links: '关联 Issue / PR', tests: '测试用例', criteria: '验收标准',
  conclusion: '当前结论', next: '后续动作',
};

export function filterTasks(tasks, filters, query) {
  const term = query.trim().toLowerCase();
  return tasks.filter(task =>
    Object.entries(filters).every(([field, value]) => !value || task[field] === value) &&
    (Object.keys(labels).some(field => task[field]?.toLowerCase().includes(term)) ||
      task.updates?.some(update => update.text.toLowerCase().includes(term))));
}

// Recompute when the published fields or reviewed Issue notes change.
export function summarize(task) {
  const risks = [], needs = [], steps = [];
  if (task.review === '有影响') risks.push('App Store 审核影响需复核');
  if (task.review === '待确认') risks.push('App Store 审核影响待确认');
  if (task.acceptance === '未通过') risks.push('验收未通过');
  if (task.priority === 'P0') risks.push('优先级为 P0，需优先排查');
  if (task.status === '已完成' && task.acceptance === '待确认') risks.push('缺少验收结论');
  if (task.target === '待确认') needs.push('计划版本待确认');
  if (!task.issue && !['已完成', '暂无计划'].includes(task.status)) needs.push('尚未关联公开 Issue');
  if (task.decision === '待确认') needs.push('方案待确认');
  if (task.next) steps.push(task.next);
  if (task.acceptance === '未通过') steps.push('根据失败用例复测');
  else if (task.status === '待验证') steps.push('按标准逐项验证并记录结果');
  else if (task.status === '暂缓') steps.push('确认恢复条件');
  for (const update of task.updates || []) {
    if (update.risk) risks.push(update.risk);
    if (update.dependency) needs.push(update.dependency);
    if (update.next) steps.push(update.next);
  }
  return { 风险: risks, 依赖: needs, 下一步: steps };
}
