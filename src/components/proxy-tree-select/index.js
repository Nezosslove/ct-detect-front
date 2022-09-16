import createProxyComponent, { genUID } from '@/common/js/createProxyComponent';
import ProxyTree from '@/components/proxy-tree';
import './style.scss';

const isEmpty = value => {
  return value === null || value === undefined || String(value).trim() === '';
};

const { componentName, create } = createProxyComponent('tree-select');
const _genUID = genUID('tree_select');

export default create({
  inheritAttrs: false,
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
      default: false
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
    },
    /** 显示值字段名称 */
    placeholder: {
      type: String,
      default: '请选择'
    }
  },
  data () {
    const { multiple } = this.$props;

    this.key = _genUID();

    return {
      stateValue: multiple ? [] : '',
      options: [],
      sKeywords: ''
    };
  },
  watch: {
    value (newVal) {
      const { stateValue } = this.$data;

      if (!isEmpty(stateValue) && stateValue === newVal) {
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

          setTimeout(() => {
            const { value, multiple } = this.$props;
            if (!multiple && value) {
              treeRef.setCheckNode(value, true);
            }
          }, 200);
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

      const { stateValue } = this.$data;
      const valuesCache = this.valuesCache || new Set();

      if (isEmpty(value)) {
        if (isEmpty(stateValue) && valuesCache.size === 0) {
          return;
        }
        value = '';
      } else {
        if (typeof value === 'number') {
          value = String(value);
        }
      }

      const treeRef = this.$refs.tree;

      if (!treeRef.hasNodes) {
        return;
      }

      const { multiple } = this;
      let checkNodes = [];

      if (multiple) {
        const sValue = value.split(',');
        const newValue = Array.from(new Set(sValue.concat(Array.from(valuesCache))));
        let i = newValue.length;

        while (--i > -1) {
          const id = newValue[i];

          if (!valuesCache.has(id)) {
            treeRef.setCheckNode(id, true);
          } else if (!sValue.includes(id)) {
            treeRef.setCheckNode(id, false);
          }
        }
        checkNodes = treeRef.getCheckedNodes(false);
      } else {
        if (value) {
          const node = treeRef.setCheckNode(value, true);

          if (node) {
            checkNodes = [node];
          }
        } else if (stateValue) {
          treeRef.setCheckNode(stateValue, false);
        }
      }

      this.__onChange(checkNodes);
    },
    /** 设置显示值和隐藏值 */
    __setSelection (nodes) {
      const { value: v, multiple, valuePropName, labelPropName } = this.$props;

      const obj = new Set();
      const options = [];
      const labels = [];
      const values = [];
      let flag = true;

      const addValue = (label, value) => {
        if (obj.has(value)) {
          return;
        }

        obj.add(value);
        labels.push(label);
        values.push(value);
        options.push({ label, value });
      };

      if (nodes.length) {
        nodes.forEach(node => {
          addValue(node[labelPropName], node[valuePropName]);
        });
      }

      const value = values.toString();
      const label = labels.toString();

      if (value) {
        if (value === v) {
          flag = false;
        }
      } else {
        if (this.treeBeUpdated && v) {
          flag = false;
        }
      }

      if (this.treeBeUpdated) {
        this.treeBeUpdated = false;
      }

      if (multiple) {
        this.stateValue = values;
      } else {
        this.stateValue = value;
      }

      this.valuesCache = obj;
      this.options = Object.freeze(options);

      return { label, value, flag };
    },
    /** 节点选中或取消触发 */
    __onChange (nodes, trigger) {
      const { filter, multiple } = this.$props;
      let result = nodes;

      if (typeof filter === 'function') {
        result = nodes.filter(filter);
      }

      const { label, value, flag } = this.__setSelection(result);
      if (flag) {
        this.__onInput({ label, value }, result);
      }

      if (!multiple && trigger) {
        this.$refs.elSelect.blur();
      }
    },
    /** 双向绑定 */
    __onInput (selection, nodes) {
      this.$emit('input', selection.value);
      this.$emit('change', selection, nodes);
      this.$parent.$emit('el.form.change');
    },
    /** 清空 */
    __onClear () {
      this.treeBeUpdated = false;
      this.setValue(this.zTreeObj, '');
      this.$emit('clear');
    },
    __onVisible (val) {
      const { sKeywords } = this.$data;
      if (!val && sKeywords) {
        this.sKeywords = '';
      }
      this.$emit('visible-change', val);
    },
    __register (zTreeObj) {
      const { value } = this.$props;

      this.valuesCache = null;
      this.zTreeObj = zTreeObj;
      this.treeBeUpdated = true;

      if (value) {
        this.setValue(zTreeObj, value);
      }

      this.$emit('register', zTreeObj);
    },
    __onKeywordsInput (val) {
      this.sKeywords = val;
    },
    /** 多选模式下移除tag时触发 */
    __onRemoveTag (val) {
      const { stateValue } = this.$data;
      const index = stateValue.indexOf(val);

      if (index > -1) {
        stateValue.splice(index, 1);
        this.setValue(this.zTreeObj, stateValue.toString());
      }
      this.$emit('remove-tag', val);
    }
  },
  render (h) {
    const { disabled, multiple, clearable, filterable, placeholder } = this.$props;
    const { options, stateValue, sKeywords } = this.$data;
    const optionRenderers = options.map((v) => {
      return <el-option key={v.value} label={v.label} value={v.value} hidden />;
    });

    return <el-select {...{
      class: componentName,
      props: {
        value: stateValue,
        multiple,
        disabled,
        clearable,
        placeholder,
        popperClass: componentName + '__popper'
      },
      on: {
        clear: this.__onClear,
        'visible-change': this.__onVisible,
        'remove-tag': this.__onRemoveTag
      },
      key: this.key,
      ref: 'elSelect'
    }}
    >
      <div class={`${componentName}__wrap`}>
        <div class={`${componentName}__search`}>
          {filterable && <el-input
            value={sKeywords}
            placeholder="请输入关键词"
            suffix-icon="el-icon-search"
            onInput={this.__onKeywordsInput}
          />}
        </div>
        <div class={`${componentName}__tree`}>
          <el-scrollbar
            wrap-class={`${componentName}__scrollbar-wrap`}
          >
            <ProxyTree {...{
              props: {
                ...this.$attrs,
                ...this.$props,
                checkable: multiple
              },
              on: {
                change: this.__onChange,
                register: this.__register
              },
              ref: 'tree'
            }}/>
          </el-scrollbar>
        </div>
      </div>
      {optionRenderers}
      <el-option label="placeholder" value="placeholder" hidden />
    </el-select>;
  }
});
