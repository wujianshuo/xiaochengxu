// wish-validator.js — 许愿表单核心逻辑（纯函数，可脱离小程序测试）
module.exports = {

  // 验证心愿标题
  validateTitle: function(title) {
    var trimmed = (title || '').trim();
    if (!trimmed) {
      return { valid: false, error: '请输入心愿标题' };
    }
    if (trimmed.length > 30) {
      return { valid: false, error: '标题不能超过30字' };
    }
    return { valid: true };
  },

  // 表单折叠/展开切换
  getNextFormState: function(currentShow) {
    return !currentShow;
  },

  // 构建 API 请求体
  buildOrderPayload: function(data) {
    return {
      type: data.currentType,
      title: (data.title || '').trim(),
      content: (data.content || '').trim(),
      remark: (data.remark || '').trim()
    };
  }

};