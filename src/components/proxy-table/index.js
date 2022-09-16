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
  addResizeListener
} from '@/common/js/createProxyComponent';
import ProxyTableColumn from './proxy-table-column';
import './style.scss';

/** 表格合计 */
export function useSummary (sourceColumns, sourceData) {
  const summaryColumns = sourceColumns.reduce((total, cur) => {
    let fn;
    if (isDef(fn = cur.useSummary)) {
      if (isFunction(fn)) {
        total[cur.prop] = (column) => fn(sourceData, column);
      } else if (typeof fn === 'string') {
        total[cur.prop] = () => sourceData[fn];
      } else if (fn === true) {
        total[cur.prop] = (column) => sourceData[column.property];
      }
    }
    return total;
  }, createObj(null));

  return function ({ columns }) {
    return columns.map((v, index) => {
      const callback = summaryColumns[v.property];

      if (index === 0) {
        return '合计';
      }

      if (callback) {
        return callback(v);
      }

      return '';
    });
  };
}

function genColumnKey () {
  const obj = createObj(null);

  return function (prop) {
    if (obj[prop]) {
      return `${prop}_${++obj[prop]}`;
    }
    obj[prop] = 1;

    return prop;
  };
}

export const EMIT_EVENTS = {
  SIZE_CHANGE: 'size-change',
  PAGE_SIZE_CHANGE: 'page-size-change',
  CURRENT_CHANGE: 'current-change',
  CURRENT_PAGE_CHANGE: 'current-page-change',
  SELECTION_CHANGE: 'selection-change',
  SORT_CHANGE: 'sort-change',
  FETCH: 'fetch'
};

const sortOrders = {
  ascending: 'asc',
  descending: 'desc'
};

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
    const { pagination, dataSource } = this.$props;
    let pager;

    if (pagination === false) {
      pager = false;
    } else {
      pager = extend(createObj(null), paginationDef, isObject(pagination) ? pagination : {});
    }

    return {
      sPagination: pager,
      showLoading: isFunction(dataSource),
      sLoading: false,
      sColumns: [],
      sDataSource: [],
      selection: []
    };
  },
  watch: {
    columns (val) {
      this.setColumns(val);

      if (this.hasFixed) {
        this.$nextTick(this.doLayout);
      }
    },
    dataSource (val) {
      if (isArray(val)) {
        this.sDataSource = val;

        if (this.selection.length) {
          this.selection = [];
        }
      }
    },
    pagination: {
      handler (val) {
        if (isObject(val)) {
          const { currentPage, pageSize, total } = val;
          const { sPagination } = this.$data;

          if (currentPage !== sPagination.currentPage) {
            sPagination.currentPage = currentPage;
          }
          if (pageSize !== sPagination.pageSize) {
            sPagination.pageSize = pageSize;
          }
          if (total !== sPagination.total) {
            sPagination.total = total;
          }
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

    this.setColumns($props.columns);

    /** 处理行 classname 自定义冲突 */
    const _rowClassName = $attrs.rowClassName || $attrs['row-class-name'];
    if (isFunction(_rowClassName)) {
      this._rowClassName = _rowClassName;
    } else {
      this._rowClassName = () => (_rowClassName || '');
    }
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
    /** (private) pageSize 改变时会触发 */
    __pageSizeChange (val) {
      const { sPagination } = this.$data;

      sPagination.pageSize = val;

      if (sPagination.currentPage !== 1) {
        sPagination.currentPage = 1;
      }

      this.$emit(EMIT_EVENTS.PAGE_SIZE_CHANGE, val);
      this.fetch(this.__getFetchParams({
        currentPage: 1,
        pageSize: val
      }));
    },

    /** (private) currentPage 改变时会触发 */
    __currentPageChange (val) {
      const { sPagination } = this.$data;

      sPagination.currentPage = val;
      this.$emit(EMIT_EVENTS.CURRENT_PAGE_CHANGE, val);
      this.fetch(this.__getFetchParams({
        currentPage: val,
        pageSize: sPagination.pageSize
      }));
    },

    /** (private) 当表格的排序条件发生变化的时候会触发该事件 */
    __sortChange ({ column, prop, order }) {
      const sortOrder = sortOrders[order] || '';
      const sortColumn = prop || '';

      this.$emit(EMIT_EVENTS.SORT_CHANGE, { column, prop, order: sortOrder });
      this.fetch(this.__getFetchParams({ sortOrder, sortColumn }));
    },

    /** (private) 当选择项发生变化时会触发该事件 */
    __selectionChange (selection) {
      this.selection = Object.freeze(selection);
      this.$emit(EMIT_EVENTS.SELECTION_CHANGE, selection);
    },

    /** (private) 行的 className 的回调方法 */
    __customRowClassName ({ row, rowIndex }) {
      const { selection } = this.$data;
      const klass = this._rowClassName({ row, rowIndex });

      return selection.indexOf(row) > -1 ? `is-selected ${klass}` : klass;
    },

    /** (private) 获取请求参数 */
    __getFetchParams (defaultParams) {
      const obj = this._fetchParams || createObj(null);

      if (isObject(defaultParams)) {
        extend(obj, defaultParams);
      }

      return (this._fetchParams = obj);
    },

    /** (public) 设置columns基础数据 */
    setColumns (columns) {
      const self = this;
      const { sPagination } = self.$data;
      const h = self.$createElement;
      const _genKey = genColumnKey();
      const types = ['index', 'selection'];
      const typeWidthDef = 60;
      let isFixed = false;
      const serialize = (columns) => {
        if (!isArray(columns)) {
          return null;
        }

        return columns.map((column) => {
          const { actions, columns: subColumns, scopedSlots, ...rest } = column;
          const type = column.type;
          const newColumn = extend(createObj(null), {
            uuid: _genKey(column.prop || type),
            width: types.includes(type) ? typeWidthDef : null,
            align: type === 'selection' ? 'center' : null,
            showTooltipWhenOverflow: types.includes(type) === false && !actions
          });

          if (isPlainObject(scopedSlots)) {
            newColumn.scopedSlots = { ...scopedSlots };
          }

          if (type === 'index' && sPagination) {
            newColumn.index = (index) => {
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

    /** (public) 更新表格布局 */
    doLayout () {
      const elTable = this.getTableRef();

      if (elTable) {
        elTable.doLayout();
      }
    },

    /** (public) 请求数据 */
    fetch (params) {
      const self = this;
      const { dataSource: request } = self.$props;
      const { sPagination, showLoading } = this.$data;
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

        if (showLoading) {
          self.sLoading = false;
        }

        isDone = true;
      };

      if (isUnDef(params) && sPagination) {
        params = {
          currentPage: 1,
          pageSize: sPagination.pageSize
        };
      }

      params = self.__getFetchParams(params);

      if (isFunction(request)) {
        self.sLoading = true;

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

    /** (public) 获取 el-table 组件实例 */
    getTableRef () {
      return this.$refs.elTable;
    }
  },
  render (h) {
    const { $data, $attrs, $slots, $listeners } = this;
    const { sPagination, sColumns, sDataSource, showLoading, sLoading } = $data;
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
        rowKey: 'id',
        height: typeof $attrs.height === 'undefined' ? '100%' : null,
        data: sDataSource,
        ...$attrs,
        rowClassName: this.__customRowClassName
      },
      on: {
        ...$listeners,
        [EMIT_EVENTS.SELECTION_CHANGE]: this.__selectionChange,
        [EMIT_EVENTS.SORT_CHANGE]: this.__sortChange
      },
      ref: 'elTable'
    };

    return (
      <section
        class={`${componentName}__wrap`}
        {...{
          directives: [
            showLoading && {
              name: 'loading',
              value: sLoading
            }
          ]
        }}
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
