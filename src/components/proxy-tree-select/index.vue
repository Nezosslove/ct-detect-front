<script>
import ProxyTree from '@/components/proxy-tree';

export default {
  name: 'ProxyTreeSelect',
  components: {
    ProxyTree
  },
  props: {
    value: String,
    /** zTree配置 */
    setting: {
      type: Object,
      default: () => ({})
    },
    /** 节点数据 */
    dataSource: {
      type: Array,
      default: () => []
    },
    /** 是否可过滤 */
    filterable: {
      type: Boolean,
      default: true
    },
    /** 是否多选 */
    multiple: {
      type: Boolean,
      default: true
    },
    /** 是否禁用 */
    disabled: {
      type: Boolean,
      default: false
    },
    /** 是否可以清空选项 */
    clearable: {
      type: Boolean,
      default: true
    },
    /** 过滤展示节点 */
    filter: {
      type: Function,
      default: () => true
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
    /** checkable 状态下节点选择完全受控（父子节点选中状态不再关联） */
    checkStrictly: {
      type: Boolean,
      default: false
    }
  },
  data () {
    return {
      displayValue: '',
      displayLabel: '',
      sKeywords: ''
    };
  },
  created () {
    this.valueStore = new Map();
  },
  watch: {
    value (newVal) {
      if (this.displayValue && this.displayValue === newVal) {
        return;
      }

      this.setValue(this.zTreeObj, newVal);
    },
    sKeywords (val, oldVal) {
      if (val === oldVal) {
        return;
      }

      if (this.timer) {
        clearTimeout(this.timer);
      }

      this.timer = setTimeout(() => {
        const treeRef = this.$refs.tree;

        if (treeRef) {
          treeRef.search(val);
        }
      }, 100);
    }
  },
  methods: {
    /** 设置选中的node节点 */
    setValue (zTreeObj, value) {
      if (!zTreeObj) {
        return;
      }

      if (value === null || value === undefined) {
        value = '';
      }

      const treeRef = this.$refs.tree;

      if (!treeRef.hasNodes) {
        return;
      }

      value = String(value).trim().split(',').filter(val => val);

      const { valueStore } = this;

      for (let i = value.length - 1; i >= 0; i--) {
        const id = value[i];

        if (valueStore.has(id)) {
          valueStore.delete(id);
          continue;
        }

        value.splice(i, 1);

        treeRef.setCheckNode(id, true);
      }

      valueStore.forEach((value, key) => {
        treeRef.setCheckNode(key, false);
        valueStore.delete(key);
      });

      this.__onChange(treeRef.getCheckedNodes());
    },
    /** 节点选中或取消触发 */
    __onChange (nodes) {
      const result = nodes.filter(this.filter);

      this.__onInput(this.setSelection(result), result);
    },
    /** 双向绑定 */
    __onInput (value, nodes) {
      this.$emit('input', value);
      this.$emit('change', value, nodes);
      this.$parent.$emit('el.form.change');
    },
    /** 设置显示值和隐藏值 */
    setSelection (nodes) {
      const { valueStore, valuePropName, labelPropName } = this;

      valueStore.clear();

      const displayValue = [];
      const displayLabel = [];

      for (const node of nodes) {
        const value = node[valuePropName];
        const label = node[labelPropName];

        if (valueStore.has(value)) {
          continue;
        }

        valueStore.set(value, label);

        displayLabel.push(label);
        displayValue.push(value);
      }

      this.displayValue = displayValue.join(',');
      this.displayLabel = displayLabel.join('、');

      return this.displayValue;
    },
    /** 过滤 */
    filterMethod (val) {
      this.sKeywords = val;
    },
    /** 重置 */
    clearSelection () {
      const { valueStore, zTreeObj } = this;
      const val = this.displayValue;

      valueStore.clear();
      this.displayValue = '';
      this.displayLabel = '';

      if (zTreeObj) {
        if (this.multiple) {
          zTreeObj.checkAllNodes(false);
        } else {
          const nodes = zTreeObj.getNodesByParam('id', val);

          nodes.forEach(node => {
            zTreeObj.checkNode(node, false);
          });
        }
      }
    },
    /** 清空 */
    __onClear () {
      this.clearSelection();
      this.__onInput('', []);
    },
    __onVisible (val) {
      if (!val && this.sKeywords) {
        this.sKeywords = '';
      }
    },
    __register (zTreeObj) {
      this.zTreeObj = zTreeObj;

      this.setValue(zTreeObj, this.value);
      this.$emit('register', zTreeObj);
    }
  },
  render (h) {
    const {
      $props,
      disabled,
      clearable,
      filterable,
      placeholder = '请选择',
      filterMethod,
      displayValue,
      displayLabel
    } = this;

    return h('el-select', {
      props: {
        value: displayValue,
        multiple: false,
        disabled,
        clearable,
        filterable,
        placeholder,
        filterMethod
      },
      on: {
        clear: this.__onClear,
        'visible-change': this.__onVisible
      },
      attrs: {
        title: displayLabel
      }
    }, [
      h('ProxyTree', {
        props: {
          ...$props,
          checkable: true
        },
        on: {
          change: this.__onChange,
          register: this.__register
        },
        ref: 'tree'
      }),
      h('el-option', {
        style: {
          display: 'none'
        },
        props: {
          label: displayLabel,
          value: displayValue
        },
        attrs: {
          hidden: true
        }
      })
    ]);
  }
};
</script>
