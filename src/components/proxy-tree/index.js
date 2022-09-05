import createProxyComponent, { genUID } from '@/common/js/createProxyComponent';
import initProps, { noop, isEmptyArray } from './initProps';
import './style.scss';

function fuzzySearch (options = {}, callback = noop) {
  const { searchKey = 'text' } = options;

  let _zTreeObj = null;
  let _keywords = '';
  let tree = null;

  function filter (node) {
    return !node._t_isHidden && node[searchKey] && node[searchKey].includes(_keywords);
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

    if (!tree) {
      tree = document.querySelector(`#${zTreeObj.setting.treeId}`);
    }

    _zTreeObj = zTreeObj;
    _keywords = (keywords + '').trim();

    let hasResult = true;

    tree.style.display = 'none';

    if (_keywords) {
      _zTreeObj.hideNodes(_zTreeObj.getNodesByParam('isHidden', false));

      const showNodes = showParentNodes(_zTreeObj.getNodesByFilter(filter));

      _zTreeObj.showNodes(showNodes);

      hasResult = showNodes.length > 0;
    } else {
      _zTreeObj.showNodes(_zTreeObj.getNodesByParam('isHidden', true).filter(v => !v._t_isHidden));
    }

    tree.style.display = '';

    callback(hasResult);
  };
}

const { componentName, create } = createProxyComponent('tree');
const _genUID = genUID('tree');

export default create({
  inheritAttrs: false,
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
      default: false
    },
    /** 是否显示图标 */
    showIcon: {
      type: Boolean,
      default: false
    },
    /** checkable 状态下节点选择完全受控（父子节点选中状态不再关联） */
    checkStrictly: {
      type: Boolean,
      default: false
    },
    showLine: {
      type: Boolean,
      default: false
    },
    draggable: {
      type: Boolean,
      default: false
    }
  },
  data () {
    const treeId = _genUID();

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

        let hasRepeat = false;

        for (const node of treeNodes) {
          const { isHidden, id, tId } = node;

          if (isHidden) {
            node._t_isHidden = true;
          }

          if (_treeStore.has(id)) {
            hasRepeat = true;
            _treeStore.get(id).push(tId);
          } else {
            _treeStore.set(id, [tId]);
          }
        }

        this.hasRepeat = hasRepeat;
        this.hasNodes = _treeStore.size > 0;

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

        if (checkedNodes.length > 0) {
          this.$emit('change', checkedNodes);
        }
      });
    },
    __checkNode (zTreeObj, store, id, checked) {
      const cache = store && store.get(id);

      if (!cache) {
        return null;
      }

      cache.forEach(tId => {
        const node = zTreeObj.getNodeByTId(tId);

        if (node && node.checked !== checked) {
          node.checked = checked;
          zTreeObj.updateNode(node);
        }
      });
    },
    /** 设置节点勾选或取消 */
    setCheckNode (id, checked) {
      const { multiple, valuePropName } = this.$props;

      if (multiple) {
        this.__checkNode(this.zTreeObj, this._treeStore, id, checked);
      } else {
        const node = this.zTreeObj.getNodeByParam(valuePropName, id);

        if (!node) {
          return null;
        }

        if (checked) {
          this.zTreeObj.selectNode(node);
          return node;
        }

        this.zTreeObj.cancelSelectedNode(node);
      }

      return null;
    },
    __setRepeatNode (zTreeObj, value, checked) {
      this.__checkNode(zTreeObj, this._repeatNodes, value, checked);
    },
    /** 用于捕获 checkbox / radio 被勾选 或 取消勾选的事件回调函数 */
    __onNodeCheck (e, treeId, treeNode) {
      const { multiple } = this.$props;
      const { zTreeObj, hasRepeat, __setRepeatNode } = this;

      if (multiple) {
        if (hasRepeat) {
          const currentNodes = zTreeObj.transformToArray(treeNode).filter(node => !node.isParent);
          const checked = treeNode.checked;

          currentNodes.forEach(node => {
            __setRepeatNode(zTreeObj, node.id, checked);
          });
        }
      }

      this.$emit('change', this.getCheckedNodes(), true);
    },
    /** 搜索 */
    search (keywords) {
      if (this._timer) {
        clearTimeout(this._timer);
      }

      this._timer = setTimeout(() => {
        this._fuzzySearch(this.zTreeObj, keywords);
      }, 1000 / 25);
    },
    /** 获取所有勾选的节点 */
    getCheckedNodes (voidHiddenNode = true) {
      const { multiple } = this.$props;
      const getChecked = voidHiddenNode ? node => (node.checked && !node._t_isHidden) : node => node.checked;

      if (multiple) {
        if (isEmptyArray(this._treeNodes)) {
          return this.zTreeObj.transformToArray(this.zTreeObj.getNodes()).filter(getChecked);
        }

        return this._treeNodes.filter(getChecked);
      }

      return this.zTreeObj.getSelectedNodes();
    },
    getTreeInstance () {
      return this.zTreeObj;
    },
    __onNodeClick (e, treeId, treeNode) {
      if ((treeNode.nocheck || treeNode.chkDisabled || treeNode.disabled)) {
        return;
      }

      const { multiple } = this.$props;
      if (multiple) {
        this.zTreeObj.checkNode(treeNode, !treeNode.checked, true);
        this.__onNodeCheck(e, treeId, treeNode);
      } else {
        this.$emit('change', [treeNode], true);
      }
    },
    setDisableCheckbox () {
      if (!this.zTreeObj) {
        return;
      }
      const nodes = this.zTreeObj.getNodes();

      nodes.forEach((node) => {
        this.zTreeObj.setChkDisabled(node, true, true, true);
      });
    }
  },
  render (h) {
    const { multiple } = this.$props;

    return (
      <ul
        {...{
          staticClass: componentName,
          class: {
            'is-empty': this.isEmpty,
            'is-multiple': multiple
          },
          attrs: {
            id: this.treeId
          }
        }}
      />
    );
  }
});
