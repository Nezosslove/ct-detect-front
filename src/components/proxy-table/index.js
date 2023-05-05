import createProxyComponent, {
  isDef,
  isUnDef,
  isNumber,
  isFunction,
  isPlainObject,
  isArray,
  isPromise,
  isObject,
  extend,
  createObj,
  useDebounce,
  addResizeListener,
  getAttrValue
} from '@/common/js/createProxyComponent';
import ProxyTableColumn from './proxy-table-column';
import './style.scss';

function genKey (start = Date.now()) {
  return function (prop) {
    return `${prop}_${++start}`;
  };
}

function assignValue (target, source, context) {
  const keys = Object.keys(source);

  keys.forEach((key) => {
    if (target[key] === undefined) {
      context && context.$set(target, key, source[key]);
    } else {
      if (target[key] !== source[key]) {
        target[key] = source[key];
      }
    }
  });
}

function buildDataKeyMap (data, key, childKey, map = new Map()) {
  let index = 0;

  function walker (data, parent = null) {
    if (!isArray(data)) {
      return;
    }

    data.forEach((v) => {
      if (isUnDef(v.checked)) {
        v.checked = false;
      }

      if (isUnDef(v.indeterminate)) {
        v.indeterminate = false;
      }

      v.$index = index++;

      map.set(v[key], parent);
      walker(v[childKey], v);
    });
  }

  walker(data);

  return map;
}

export const EMIT_EVENTS = Object.freeze({
  SIZE_CHANGE: 'size-change',
  PAGE_SIZE_CHANGE: 'page-size-change',
  CURRENT_CHANGE: 'current-change',
  CURRENT_PAGE_CHANGE: 'current-page-change',
  SELECTION_CHANGE: 'selection-change',
  SORT_CHANGE: 'sort-change',
  SELECT_ALL: 'select-all',
  FETCH: 'fetch'
});

const sortOrders = {
  ascending: 'asc',
  descending: 'desc'
};

function useRowChecked (context) {
  const { sChildKey, sRowKey, dataTableKeyMap } = context;

  const checkedChildren = ({ row }, checked, elTable, selectable) => {
    if (!selectable(row)) {
      return;
    }

    if (row.indeterminate) {
      row.indeterminate = false;
    }

    if (row.checked === checked) {
      return;
    }

    row.checked = checked;
    elTable && elTable.toggleRowSelection(row, checked);

    let children;

    if (isArray(children = row[sChildKey])) {
      children.forEach((row) => {
        checkedChildren({ row }, checked, elTable, selectable);
      });
    }
  };

  const checkedParent = ({ row }, elTable, selectable) => {
    const parent = dataTableKeyMap.get(row[sRowKey]);

    if (!parent || !selectable(row)) {
      return;
    }

    let children;

    if (isArray(children = parent[sChildKey])) {
      const length = children.length;
      let checked = 0;
      let indeterminate = 0;

      children.forEach((n) => {
        if (n.checked) {
          ++checked;
        } else if (n.indeterminate) {
          ++indeterminate;
        }
      });

      if (length > 0 && checked === length) {
        parent.checked = true;
        parent.indeterminate = false;
      } else if (indeterminate > 0 || checked > 0) {
        parent.checked = false;
        parent.indeterminate = true;
      } else {
        parent.checked = false;
        parent.indeterminate = false;
      }

      elTable && elTable.toggleRowSelection(parent, parent.checked);
    }

    checkedParent({ row: parent }, elTable, selectable);
  };

  const checkedAll = (rows, checked, elTable, selectable, isCheckStrictlyTable) => {
    if (!isArray(rows)) {
      return;
    }

    rows.forEach((row) => {
      if (selectable(row)) {
        if (row.checked !== checked) {
          row.checked = checked;
        }

        if (row.indeterminate) {
          row.indeterminate = false;
        }
      } else {
        if (!isCheckStrictlyTable) {
          return;
        }
      }

      elTable && elTable.toggleRowSelection(row, checked);

      checkedAll(row[sChildKey], checked, elTable, selectable, isCheckStrictlyTable);
    });
  };

  return { checkedChildren, checkedParent, checkedAll };
}

const { componentName, create } = createProxyComponent('table');

export default create({
  inheritAttrs: false,
  components: {
    ProxyTableColumn
  },
  props: {
    /** (必填) 数据列 */
    columns: Array,
    /** (非必填) 数据源 */
    dataSource: [Array, Function],
    /** (非必填) 分页 如果不显示分页则设置为 false 即可 */
    pagination: {
      type: [Object, Boolean],
      default: undefined
    }
  },
  data () {
    const paginationDef = {
      layout: 'total, sizes, prev, pager, next, jumper',
      pageSizes: [10, 20, 50, 100],
      currentPage: 1,
      pageSize: 20,
      total: 0
    };
    const { $props, $attrs } = this;
    const { pagination, dataSource } = $props;
    let pager;

    if (pagination === false) {
      pager = false;
    } else {
      pager = extend(createObj(null), paginationDef, isObject(pagination) ? pagination : {});
    }

    /** 在显示复选框的情况下，是否严格的遵循父子不互相关联的做法，默认为 true */
    let checkStrictly = getAttrValue($attrs, 'check-strictly');

    checkStrictly = isDef(checkStrictly) ? !!checkStrictly : true;

    let sChildKey = getAttrValue($attrs, 'tree-props');

    sChildKey = isDef(sChildKey) && isPlainObject(sChildKey) ? sChildKey.children : null;

    const sRowKey = getAttrValue($attrs, 'row-key');

    this.dataTableKeyMap = new Map();

    return {
      /** false => 父子节点选中状态关联 true => 父子节点选中状态不再关联 */
      isCheckStrictlyTable: !!sChildKey === true ? checkStrictly : true,
      sChildKey,
      sRowKey,
      checkStrictly,
      sPagination: pager,
      enableLoading: isFunction(dataSource),
      sLoading: false,
      sColumns: [],
      sDataSource: [],
      selection: [],
      selectable: () => true
    };
  },
  watch: {
    columns (val) {
      this.setColumns(val);
      this.$nextTick(this.doLayout);
    },
    dataSource: {
      handler (val) {
        if (isArray(val)) {
          const { selection } = this.$data;

          this.sDataSource = val;

          if (selection.length) {
            this.selection = [];
          }
        }
      },
      immediate: true
    },
    sDataSource (val) {
      const { isCheckStrictlyTable, sRowKey, sChildKey } = this.$data;

      if (!isCheckStrictlyTable) {
        const map = this.dataTableKeyMap || (this.dataTableKeyMap = new Map());

        map.clear();
        buildDataKeyMap(val, sRowKey, sChildKey, map);
      }

      if (this.hasFixed) {
        this.$nextTick(this.doLayout);
      }
    },
    pagination: {
      handler (val) {
        if (isObject(val)) {
          assignValue(this.$data.sPagination, val, this);
        } else {
          if (val === false) {
            this.sPagination = false;
          }
        }
      },
      deep: true
    }
  },
  created () {
    const { $props, $attrs } = this;

    this.useRowChecked = useRowChecked(this);

    this.setColumns($props.columns);

    this.__proxyUserRowClassName(getAttrValue($attrs, 'row-class-name'));
  },
  mounted () {
    addResizeListener(useDebounce(() => {
      if (this.hasFixed) {
        this.doLayout();
      }
    }), this);
  },
  activated () {
    this.doLayout();
  },
  methods: {
    /**
     * 当每页显示条目个数改变时会触发
     * @param {number} pageSize - 每页显示条目个数
     * @private
     */
    __pageSizeChange (pageSize) {
      this.__setPageInfo({ currentPage: 1, pageSize });

      this.$emit(EMIT_EVENTS.PAGE_SIZE_CHANGE, pageSize);
      this.fetch({ currentPage: 1, pageSize });
    },

    /**
     * 当前页数改变时会触发
     * @param {number} currentPage - 当前页数
     * @private
     */
    __currentPageChange (currentPage) {
      this.__setPageInfo({ currentPage });

      this.$emit(EMIT_EVENTS.CURRENT_PAGE_CHANGE, currentPage);
      this.fetch({ currentPage });
    },

    /**
     * 当表格的排序条件发生变化的时候会触发该事件
     * @param {object} param - 参数
     * @private
     */
    __sortChange ({ column, prop, order }) {
      const sortOrder = sortOrders[order] || '';
      const sortColumn = prop || '';

      this.$emit(EMIT_EVENTS.SORT_CHANGE, { column, prop, order: sortOrder });
      this.fetch({ sortOrder, sortColumn });
    },

    /**
     * 当选择项发生变化时会触发该事件
     * @param {array} selection - 选中的行
     * @private
     */
    __selectionChange (selection) {
      const func = () => {
        this.selection = Object.freeze(selection);
        this.$emit(EMIT_EVENTS.SELECTION_CHANGE, selection);
      };

      if (!this.isCheckStrictlyTable) {
        if (this.selectionTimer) {
          clearTimeout(this.selectionTimer);
        }

        /** 处理频繁触发问题 */
        this.selectionTimer = setTimeout(() => {
          func();
        }, 30);
      } else {
        func();
      }
    },

    /**
     * 处理行 classname 自定义冲突
     * @private
     */
    __proxyUserRowClassName (rowClassName) {
      if (isFunction(rowClassName)) {
        this._rowClassName = rowClassName;
      } else {
        this._rowClassName = () => (rowClassName || '');
      }
    },

    /**
     * 行的 className 的回调方法
     * @param {object} param - 参数
     * @private
     */
    __customRowClassName ({ row, rowIndex }) {
      const { selection } = this.$data;
      const klass = this._rowClassName({ row, rowIndex });

      return selection.indexOf(row) > -1 ? `is-selected ${klass}` : klass;
    },

    /**
     * 获取请求参数
     * @param {object} defaultParams - 默认参数
     * @private
     */
    __getFetchParams (defaultParams) {
      const obj = this._fetchParams || extend(createObj(null), {
        currentPage: 1,
        pageSize: this.sPagination.pageSize,
        sortColumn: '',
        sortOrder: ''
      });

      if (isObject(defaultParams)) {
        extend(obj, defaultParams);
      }

      return (this._fetchParams = obj);
    },

    /**
     * 当用户手动勾选全选 Checkbox 时触发的事件
     * @param {array} selection - 选中的行
     * @private
     */
    __selectAll (selection) {
      if (this.sChildKey) {
        const { sRowKey, sDataSource, selectable, isCheckStrictlyTable } = this.$data;
        const selectionKeys = selection.map((row) => row[sRowKey]);
        const keys = sDataSource.map((row) => row[sRowKey]);
        const checked = keys.some((k) => selectionKeys.includes(k));

        this.useRowChecked.checkedAll(sDataSource, checked, this.getTableRef(), selectable, isCheckStrictlyTable);
      }
      this.$emit(EMIT_EVENTS.SELECT_ALL, selection);
    },

    __setPageInfo (params) {
      if (!isObject(params)) {
        return;
      }

      const { sPagination } = this.$data;
      const { currentPage, pageSize } = params;

      if (isDef(currentPage) && sPagination.currentPage !== currentPage) {
        sPagination.currentPage = currentPage;
      }

      if (isDef(pageSize) && sPagination.pageSize !== pageSize) {
        sPagination.pageSize = pageSize;
      }
    },

    /**
     * 设置columns基础数据
     * @param {array} columns - 列数据
     * @public
     */
    setColumns (columns) {
      const self = this;
      const { sPagination, isCheckStrictlyTable } = self.$data;
      const h = self.$createElement;
      const _genKey = genKey();
      const types = ['index', 'selection'];
      let isFixed = false;

      const filterVisibleColumns = (column) => column.hidden !== true;
      const customCheckboxRenderer = (column, selectable) => {
        return ({ row }) => {
          return h('el-checkbox', {
            props: {
              value: row.checked,
              indeterminate: row.indeterminate
            },
            on: {
              input: (value) => {
                const elTable = self.getTableRef();

                self.useRowChecked.checkedChildren({ row }, value, elTable, selectable);
                self.useRowChecked.checkedParent({ row }, elTable, selectable);
              }
            }
          });
        };
      };

      const serialize = (columns) => {
        if (!isArray(columns)) {
          return null;
        }

        return columns.filter(filterVisibleColumns).map((column) => {
          const { columns: subColumns, scopedSlots, ...rest } = column;
          const type = column.type;
          const isSelection = type === 'selection';
          const newColumn = extend(createObj(null), {
            uuid: _genKey(column.prop || type),
            width: isSelection ? 60 : type === 'index' ? 80 : null,
            align: isSelection ? 'center' : null,
            showTooltipWhenOverflow: types.includes(type) === false
          });

          /** 树形表格自定义勾选框 */
          if (isSelection && !isCheckStrictlyTable) {
            if (isFunction(column.selectable)) {
              self.selectable = column.selectable;
            }

            newColumn.scopedSlots = {
              default: customCheckboxRenderer(column, self.selectable)
            };
          }

          if (isPlainObject(scopedSlots)) {
            newColumn.scopedSlots = { ...scopedSlots };
          }

          if (type === 'index' && sPagination) {
            newColumn.index = index => {
              return (sPagination.currentPage - 1) * sPagination.pageSize + index + 1;
            };
          }

          if (subColumns) {
            newColumn.columns = serialize(subColumns);
          } else {
            /** 插槽渲染 */
            if (isUnDef(scopedSlots) || isUnDef(scopedSlots.default)) {
              let render;
              let _default;

              if (isFunction(render = column.render)) {
                _default = args => render(h, args);
              } else if (isDef(render = column.useSlot)) {
                let slotName;

                if (render === true) {
                  slotName = column.prop;
                } else if (/^slot:/.test(render)) {
                  slotName = render.split(/:/)[1];
                }
                slotName && (_default = args => self.$scopedSlots[slotName](args));
              }

              if (_default) {
                if (!newColumn.scopedSlots) {
                  newColumn.scopedSlots = createObj(null);
                }
                newColumn.scopedSlots.default = _default;
                newColumn.showTooltipWhenOverflow = false;
              }
            }
          }

          if (column.fixed && !isFixed) {
            self.hasFixed = true;
            isFixed = true;
          }

          return extend(newColumn, rest);
        });
      };

      return (self.sColumns = Object.freeze(serialize(columns)));
    },

    /**
     * 对 Table 进行重新布局。当 Table 或其祖先元素由隐藏切换为显示时，可能需要调用此方法
     * @public
     */
    doLayout () {
      const elTable = this.getTableRef();

      if (elTable) {
        elTable.doLayout();
      }
    },

    /**
     * 显示loading
     * @public
     */
    showLoading () {
      if (this.enableLoading && !this.sLoading) {
        this.sLoading = true;
      }
    },

    /**
     * 关闭loading
     * @public
     */
    closeLoading () {
      if (this.enableLoading && this.sLoading) {
        this.sLoading = false;
      }
    },

    /**
     * 触发请求数据操作
     * @param {Object} params - 请求参数
     * @public
     */
    fetch (params) {
      const self = this;
      const { dataSource: request } = self.$props;
      const { sPagination } = this.$data;
      let isDone = false;

      /** 接收数据 */
      const resolve = ({ data, total }) => {
        if (isArray(data)) {
          self.sDataSource = data;

          if (self.selection.length) {
            self.selection = [];
          }
        }

        if (isNumber(total) && sPagination) {
          sPagination.total = total;
        }

        this.closeLoading();

        isDone = true;
      };

      if (sPagination) {
        this.__setPageInfo(params);
      }

      params = self.__getFetchParams(params);

      if (isFunction(request)) {
        this.showLoading();

        const result = request(params, resolve, self);
        if (isPromise(result)) {
          result.then((res) => {
            if (isDone || !isObject(res)) {
              return;
            }
            resolve(res);
          });
        }
      } else {
        this.$emit(EMIT_EVENTS.FETCH, params, resolve, self);
      }
    },

    /**
     * 获取 el-table 组件实例
     * @public
     */
    getTableRef () {
      return this.$refs.elTable || null;
    }
  },
  render (h) {
    const { $data, $attrs, $slots, $listeners } = this;
    const { sPagination, sColumns, sDataSource, enableLoading, sLoading } = $data;
    const summary = $slots.summary;
    let header;
    let footer;

    if (isDef(header = $slots.header)) {
      header = <div class={`${componentName}__header`}>{header}</div>;
    }

    const columnRenders = sColumns.map(column => {
      return <ProxyTableColumn {...{ props: column }} key={column.uuid} />;
    });

    if (sPagination || isDef(summary)) {
      footer = (
        <footer class={`${componentName}__footer`}>
          <div class={`${componentName}__summary`}>{summary}</div>
          {sPagination && <div class={`${componentName}__pagination`}>
            <el-pagination {...{
              props: {
                ...sPagination
              },
              on: {
                [EMIT_EVENTS.SIZE_CHANGE]: this.__pageSizeChange,
                [EMIT_EVENTS.CURRENT_CHANGE]: this.__currentPageChange
              }
            }}/>
          </div>}
        </footer>
      );
    }

    const tableProps = {
      class: componentName,
      props: {
        height: typeof $attrs.height === 'undefined' ? '100%' : null,
        data: sDataSource,
        ...$attrs,
        rowClassName: this.__customRowClassName
      },
      on: {
        ...$listeners,
        [EMIT_EVENTS.SELECTION_CHANGE]: this.__selectionChange,
        [EMIT_EVENTS.SORT_CHANGE]: this.__sortChange,
        [EMIT_EVENTS.SELECT_ALL]: this.__selectAll
      },
      ref: 'elTable'
    };

    const directives = enableLoading ? [
      enableLoading && {
        name: 'loading',
        value: sLoading
      }
    ] : [];

    return (
      <section
        class={`${componentName}__wrap`}
        {...{ directives }}
      >
        {header}
        <div class={`${componentName}__body`}>
          <el-table {...tableProps}>
            {columnRenders}
            {$slots.default}
          </el-table>
        </div>
        {footer}
      </section>
    );
  }
});
