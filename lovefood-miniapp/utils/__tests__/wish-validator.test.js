// wish-validator.test.js — TDD: 许愿表单核心逻辑测试
// 运行: node lovefood-miniapp/utils/__tests__/wish-validator.test.js

// 简单的 test runner
const tests = [];
let passed = 0;
let failed = 0;

function test(name, fn) {
  tests.push({ name, fn });
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg || 'assertion failed');
}

function assertEquals(actual, expected, msg) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error((msg || '') + '\n  expected: ' + JSON.stringify(expected) + '\n  actual:   ' + JSON.stringify(actual));
  }
}

// ========== 测试用例 ==========

test('validateTitle: 空标题返回错误', () => {
  const result = wishValidator.validateTitle('');
  assertEquals(result.valid, false, '空标题应无效');
  assertEquals(result.error, '请输入心愿标题');
});

test('validateTitle: 纯空格标题返回错误', () => {
  const result = wishValidator.validateTitle('   ');
  assertEquals(result.valid, false, '纯空格应无效');
});

test('validateTitle: 超长标题（31字）返回错误', () => {
  const title = '我想吃'.padEnd(31, '啊');
  const result = wishValidator.validateTitle(title);
  assertEquals(result.valid, false, '超长标题应无效');
  assertEquals(result.error, '标题不能超过30字');
});

test('validateTitle: 恰好30字标题通过', () => {
  const title = '我想吃'.padEnd(30, '啊');
  const result = wishValidator.validateTitle(title);
  assertEquals(result.valid, true, '30字标题应有效');
});

test('validateTitle: 正常标题通过', () => {
  const result = wishValidator.validateTitle('想吃红烧排骨');
  assertEquals(result.valid, true, '正常标题应有效');
});

test('getNextFormState: 折叠展开切换', () => {
  assertEquals(wishValidator.getNextFormState(true), false, '展开→折叠');
  assertEquals(wishValidator.getNextFormState(false), true, '折叠→展开');
});

test('buildOrderPayload: 构建正确的订单数据', () => {
  const payload = wishValidator.buildOrderPayload({
    currentType: 'FOOD',
    title: '想吃火锅',
    content: '辣的',
    remark: '爱你'
  });
  assertEquals(payload, {
    type: 'FOOD',
    title: '想吃火锅',
    content: '辣的',
    remark: '爱你'
  });
});

test('buildOrderPayload: 自动 trim 空格', () => {
  const payload = wishValidator.buildOrderPayload({
    currentType: 'MILK_TEA',
    title: '  杨枝甘露  ',
    content: '  多糖  ',
    remark: ''
  });
  assertEquals(payload, {
    type: 'MILK_TEA',
    title: '杨枝甘露',
    content: '多糖',
    remark: ''
  });
});

// ========== 运行测试 ==========

// 动态导入待测模块
let wishValidator;
try {
  wishValidator = require('../wish-validator.js');
  console.log('[OK] wish-validator 模块加载成功\n');
} catch (e) {
  console.log('❌ wish-validator 模块不存在（预期 RED 阶段失败）\n');
  console.log('错误: ' + e.message);
  process.exit(1);
}

console.log('运行 ' + tests.length + ' 个测试...\n');

for (const t of tests) {
  try {
    t.fn();
    console.log('  [OK] ' + t.name);
    passed++;
  } catch (e) {
    console.log('  ❌ ' + t.name);
    console.log('     ' + e.message.replace(/\n/g, '\n     '));
    failed++;
  }
}

console.log('\n---');
console.log('通过: ' + passed + '  失败: ' + failed + '  总计: ' + tests.length);

process.exit(failed > 0 ? 1 : 0);