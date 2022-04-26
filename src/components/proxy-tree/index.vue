<script>
import { guid, isEmptyArray, noop } from '@/common/js/shared';
import initProps from './initProps';

const genTreeID = guid('treeId');

function fuzzySearch (options = {}, callback = noop) {
  const { searchKey } = options;

  let _zTreeObj = null;
  let _keywords = '';

  function filter (node) {
    return node[searchKey] && node[searchKey].includes(_keywords);
  }

  function showParentNodes (result) {
    const nodes = _zTreeObj.transformToArray(result);
    const map = new Map();

    for (const node of result) {
      const paths = node.getPath();

      for (let i = 0, len = paths.length - 1; i < len; i++) {
        if (map.has(paths[i].tId)) {
          continue;
        }

        map.set(paths[i].tId, true);
        _zTreeObj.expandNode(paths[i], true, false, false);
        nodes.push(paths[i]);
      }
    }

    return nodes;
  }

  return function (zTreeObj, keywords) {
    if (!zTreeObj) {
      return;
    }

    _zTreeObj = zTreeObj;
    _keywords = (keywords + '').trim();

    let hasResult = true;

    if (_keywords) {
      _zTreeObj.hideNodes(_zTreeObj.getNodesByParam('isHidden', false));

      const showNodes = showParentNodes(_zTreeObj.getNodesByFilter(filter));

      _zTreeObj.showNodes(showNodes);

      hasResult = showNodes.length > 0;
    } else {
      _zTreeObj.showNodes(_zTreeObj.getNodesByParam('isHidden', true));
    }

    callback(hasResult);
  };
}

export default {
  name: 'ProxyTree',
  props: {
    /** zTree配置 */
    setting: {
      type: Object,
      default: () => ({})
    },
    /** 节点数据 */
    dataSource: {
      type: Array,
      required: true,
      default: () => []
    },
    /** 是否需要将 dataSource 转成json tree结构 */
    transform: {
      type: Boolean,
      default: false
    },
    /** 禁用勾选框选择 */
    disabled: {
      type: Boolean,
      default: false
    },
    /** 设置节点可拖拽 */
    draggable: {
      type: Boolean,
      default: false
    },
    /** 可否编辑 */
    editable: {
      type: Boolean,
      default: false
    },
    /** 隐藏值字段名称 */
    valuePropName: {
      type: String,
      default: 'id'
    },
    /** 显示值字段名称 */
    labelPropName: {
      type: String,
      default: 'text'
    },
    /** 是否存在重复节点 */
    hasRepeat: {
      type: Boolean,
      default: false
    },
    /** 节点操作 */
    actions: Array,
    /** 节点前添加 Checkbox 复选框 */
    checkable: {
      type: Boolean,
      default: false
    },
    /** 是否多选 */
    multiple: {
      type: Boolean,
      default: true
    },
    /** 是否显示图标 */
    showIcon: {
      type: Boolean,
      default: false
    },
    /** 用于捕获异步加载之前的事件回调函数，zTree 根据返回值确定是否允许进行异步加载 */
    beforeAsync: Function,
    /** 用于捕获 勾选 或 取消勾选 之前的事件回调函数，并且根据返回值确定是否允许 勾选 或 取消勾选 */
    beforeCheck: Function,
    /** 用于捕获单击节点之前的事件回调函数，并且根据返回值确定是否允许单击操作 */
    beforeClick: Function,
    /** 用于捕获父节点折叠之前的事件回调函数，并且根据返回值确定是否允许折叠操作 */
    beforeCollapse: Function,
    /** 用于捕获 zTree 上鼠标双击之前的事件回调函数，并且根据返回值确定触发 onDblClick 事件回调函数 */
    beforeDblClick: Function,
    /** 用于捕获节点被拖拽之前的事件回调函数，并且根据返回值确定是否允许开启拖拽操作 */
    beforeDrag: Function,
    /** 用于捕获拖拽节点移动到折叠状态的父节点后，即将自动展开该父节点之前的事件回调函数，并且根据返回值确定是否允许自动展开操作 */
    beforeDragOpen: Function,
    /** 用于捕获节点拖拽操作结束之前的事件回调函数，并且根据返回值确定是否允许此拖拽操作 */
    beforeDrop: Function,
    /** 用于捕获节点编辑按钮的 click 事件，并且根据返回值确定是否允许进入名称编辑状态 此事件回调函数最主要是用于捕获编辑按钮的点击事件，然后触发自定义的编辑界面操作 */
    beforeEditName: Function,
    /** 用于捕获父节点展开之前的事件回调函数，并且根据返回值确定是否允许展开操作 */
    beforeExpand: Function,
    /** 用于捕获 zTree 上鼠标按键按下之前的事件回调函数，并且根据返回值确定触发 onMouseDown 事件回调函数 */
    beforeMouseDown: Function,
    /** 用于捕获 zTree 上鼠标按键松开之前的事件回调函数，并且根据返回值确定触发 onMouseUp 事件回调函数 */
    beforeMouseUp: Function,
    /** 用于捕获节点被删除之前的事件回调函数，并且根据返回值确定是否允许删除操作 */
    beforeRemove: Function,
    /** 用于捕获节点编辑名称结束（Input 失去焦点 或 按下 Enter 键）之后，更新节点名称数据之前的事件回调函数，并且根据返回值确定是否允许更改名称的操作 */
    beforeRename: Function,
    /** 用于捕获 zTree 上鼠标右键点击之前的事件回调函数，并且根据返回值确定触发 onRightClick 事件回调函数 */
    beforeRightClick: Function
  },
  data () {
    const treeId = genTreeID();

    return {
      treeId,
      hasResult: true,
      callbacks: {}
    };
  },
  created () {
    this._treeStore = new Map();
    this._repeatNodes = new Map();

    this.initTreeConfig();

    this._fuzzySearch = fuzzySearch({
      searchKey: this.labelPropName
    }, result => {
      this.hasResult = result;
    });
  },
  computed: {
    isEmpty ({ dataSource, hasResult }) {
      if (dataSource.length === 0) {
        return true;
      }
      return hasResult === false;
    }
  },
  mounted () {
    this.$once('hook:beforeDestroy', () => {
      if (this.zTreeObj) {
        this.zTreeObj.destroy();
        this.zTreeObj = null;
      }
    });
  },
  watch: {
    disabled (value) {
      this.setDisabledChecked(value);
    },
    multiple () {
      this.initTreeConfig();
    },
    actions () {
      this.initTreeConfig();
    },
    dataSource (value) {
      this.__register(this.treeConfig, value);
    }
  },
  methods: {
    initTreeConfig () {
      this.treeConfig = initProps(this);

      this.__register(this.treeConfig, this.dataSource);
    },
    /** 慎用 */
    setDisabledChecked (disabled) {
      const { checkable, zTreeObj } = this;

      if (checkable && zTreeObj) {
        zTreeObj.getNodes().forEach(node => {
          if (node.chkDisabled !== disabled) {
            zTreeObj.setChkDisabled(node, disabled, true, true);
          }
        });
      }
    },
    /** 实例注册 */
    __register (config, nodes) {
      if (this.zTreeObj) {
        this.zTreeObj.destroy();
        this.zTreeObj = null;
      }

      const cloneNodes = JSON.parse(JSON.stringify(nodes));
      const { treeId, setCheckNode, _treeStore, _repeatNodes } = this;

      _treeStore.clear();
      _repeatNodes.clear();

      this.$nextTick(() => {
        // eslint-disable-next-line no-undef
        const zTreeObj = $.fn.zTree.init($(`#${treeId}`), config, cloneNodes);
        const treeNodes = zTreeObj.transformToArray(zTreeObj.getNodes());

        this.zTreeObj = zTreeObj;
        this._treeNodes = treeNodes;

        if (this.disabled) {
          this.setDisabledChecked(this.disabled);
        }

        for (const { id, tId } of treeNodes) {
          if (_treeStore.has(id)) {
            _treeStore.get(id).push(tId);
          } else {
            _treeStore.set(id, [tId]);
          }
        }

        _treeStore.forEach((v, k) => {
          if (v.length > 1) {
            _repeatNodes.set(k, v);
          }
        });

        const checkedNodes = zTreeObj.getCheckedNodes(true);

        for (const node of checkedNodes) {
          if (node.isParent) {
            continue;
          }
          setCheckNode(node.id, true);
        }

        this.$emit('register', zTreeObj);
        this.$emit('change', checkedNodes);
      });
    },
    /** 设置节点勾选或取消 */
    setCheckNode (id, checked) {
      const { zTreeObj, _treeStore } = this;
      const cache = _treeStore && _treeStore.get(id);

      if (!cache) {
        return false;
      }

      for (const tId of cache) {
        const node = zTreeObj.getNodeByTId(tId);

        if (!node) {
          continue;
        }

        zTreeObj.checkNode(node, checked, true);
      }
    },
    __setRepeatNode (value, checked) {
      const { zTreeObj, _repeatNodes } = this;
      const cache = _repeatNodes && _repeatNodes.get(value);

      if (!cache) {
        return false;
      }

      for (const tId of cache) {
        const node = zTreeObj.getNodeByTId(tId);

        if (!node || node.checked === checked) {
          continue;
        }

        zTreeObj.checkNode(node, checked, true);
      }
    },
    /** 用于捕获 checkbox / radio 被勾选 或 取消勾选的事件回调函数 */
    __onCheck (e, treeId, treeNode) {
      const { zTreeObj, hasRepeat, __setRepeatNode } = this;

      if (hasRepeat) {
        const currentNodes = zTreeObj.transformToArray(treeNode);
        const checked = treeNode.checked;

        for (const node of currentNodes) {
          if (node.isParent) {
            continue;
          }
          __setRepeatNode(node.id, checked);
        }
      }

      this.$emit('change', this.getCheckedNodes());
    },
    /** 搜索 */
    doSearch (keywords) {
      if (this._timer) {
        clearTimeout(this._timer);
      }

      this._timer = setTimeout(() => {
        this._fuzzySearch(this.zTreeObj, keywords);
      }, 1000 / 25);
    },
    /** 获取所有勾选的节点 */
    getCheckedNodes () {
      const { zTreeObj, _treeNodes } = this;

      if (isEmptyArray(_treeNodes)) {
        return zTreeObj.transformToArray(zTreeObj.getNodes()).filter(node => node.checked);
      }

      return _treeNodes.filter(node => node.checked);
    },
    getTreeInstance () {
      return this.zTreeObj;
    }
  },
  render (h) {
    const { treeId, isEmpty } = this;

    return h('ul', {
      staticClass: 't-tree',
      class: {
        'is-empty': isEmpty
      },
      attrs: {
        id: treeId
      },
      key: treeId
    });
  }
};
</script>
