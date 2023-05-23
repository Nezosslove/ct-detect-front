const genActions = (function genActions () {
  const actions = {
    ADVANCE_SEARCH: {
      code: 'advance_search',
      chinese: '高级搜索',
      icon: 'icon_search'
    },
    SEARCH: {
      code: 'search',
      chinese: '查询',
      icon: 'icon_search'
    },
    RESET: {
      code: 'reset',
      chinese: '重置',
      icon: 'icon_reset'
    },
    RESET_PASSWORD: {
      code: 'reset_password',
      chinese: '重置密码',
      icon: 'icon_reset'
    },
    SHOW: {
      code: 'show',
      chinese: '查看',
      icon: 'icon_show'
    },
    EDIT: {
      code: 'edit',
      chinese: '编辑',
      icon: 'icon_edit'
    },
    ADD: {
      code: 'add',
      chinese: '新增',
      icon: 'icon_new'
    },
    REMOVE: {
      code: 'remove',
      chinese: '删除',
      icon: 'icon_delete'
    },
    ADJUST: {
      code: 'adjust',
      chinese: '调整',
      icon: 'icon_adjust'
    },
    SAVE: {
      code: 'save',
      chinese: '保存',
      icon: 'icon_save'
    },
    SUBMIT: {
      code: 'submit',
      chinese: '提交',
      icon: 'icon_submit'
    },
    EXPORT: {
      code: 'export',
      chinese: '导出',
      icon: 'icon_export'
    },
    IMPORT: {
      code: 'import',
      chinese: '导入',
      icon: 'icon_import'
    },
    LIST: {
      code: 'list',
      chinese: '列表',
      icon: ''
    },
    BROADCAST: {
      code: 'broadcast',
      chinese: '直播',
      icon: ''
    },
    PLAYBACK: {
      code: 'playback',
      chinese: '回放',
      icon: ''
    },
    DOWNLOAD: {
      code: 'download',
      chinese: '下载',
      icon: ''
    }
  };

  const types = Object.create(null);
  const indexes = Object.create(null);

  for (const [key, value] of Object.entries(actions)) {
    types[key] = value.code;
    indexes[value.code] = { ...value, name: key };
  }

  return {
    types,
    indexes
  };
}());

export const ActionTypes = Object.freeze(genActions.types);

export const ActionIndexes = Object.freeze(genActions.indexes);
