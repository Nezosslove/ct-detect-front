<template>
  <section class="t-table-container" v-loading="loading">
    <div class="t-table-header t-mb-16" v-if="showHeader">
      <slot name="header" />
    </div>
    <div class="t-table-body">
      <el-table
        class="t-table"
        ref="elTable"
        size="small"
        v-bind="$attrs"
        v-on="$listeners"
        :data="dataSource"
        height="100%"
        @sort-change="$_handleSortChange"
      >
        <ProxyTableColumn
          v-for="column in stateColumns"
          :key="column._key"
          v-bind="column"
        />
        <slot />
      </el-table>
    </div>
    <footer class="t-table-footer t-mt-16" v-if="showFooter">
      <slot name="footer">
        <el-input
          v-if="searchable"
          class="t-table-search"
          v-model="sKeywords"
          prefix-icon="el-icon-search"
          clearable
          size="small"
          placeholder="输入关键词"
          @input="$_handleSearch"
        />
        <div class="t-table-pagination" v-if="pagination">
          <el-pagination
            size="small"
            layout="total, sizes, prev, pager, next, jumper"
            v-bind="$attrs"
            :current-page.sync="sCurrentPage"
            :page-size.sync="sPageSize"
            :total="total"
            @size-change="$_handlePageSizeChange"
            @current-change="$_handleCurrentPageChange"
          />
        </div>
      </slot>
    </footer>
  </section>
</template>

<script>
import ProxyTableColumn from './proxy-table-column';
import { isDef } from '@/common/js/shared';

const SortType = {
  ascending: 'asc',
  descending: 'desc'
};

export default {
  name: 'ProxyTable',
  components: {
    ProxyTableColumn
  },
  props: {
    columns: {
      type: Array,
      default () {
        return [];
      }
    },
    dataSource: {
      type: Array,
      default () {
        return [];
      }
    },
    pagination: {
      type: Boolean,
      default: true
    },
    pageSize: {
      type: Number,
      default: 20
    },
    currentPage: {
      type: Number,
      default: 1
    },
    total: Number,
    searchable: {
      type: Boolean,
      default: false
    },
    keywords: {
      type: String,
      default: ''
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  data () {
    return {
      showHeader: true,
      showFooter: true,
      sCurrentPage: this.currentPage,
      sPageSize: this.pageSize,
      sKeywords: '',
      sSortOrder: '',
      sSortColumn: '',
      stateColumns: []
    };
  },
  computed: {
    values ({ sCurrentPage, sPageSize, sKeywords, sSortOrder, sSortColumn }) {
      return {
        currentPage: sCurrentPage,
        pageSize: sPageSize,
        keywords: sKeywords,
        sortOrder: sSortOrder,
        sortColumn: sSortColumn
      };
    }
  },
  watch: {
    currentPage (val) {
      if (val !== this.sCurrentPage) {
        this.sCurrentPage = val;
      }
    },
    pageSize (val) {
      if (val !== this.sPageSize) {
        this.sPageSize = val;
      }
    },
    keywords (val) {
      if (val !== this.sKeywords) {
        this.sKeywords = val;
      }
    }
  },
  created () {
    this.setColumns(this.columns);
  },
  mounted () {
    const { pagination, searchable } = this.$props;

    this.showHeader = isDef(this.$slots.header);
    this.showFooter = pagination || searchable || isDef(this.$slots.footer);
  },
  activated () {
    const elTable = this.getTableRef();

    if (elTable) {
      elTable.doLayout();
    }
  },
  methods: {
    setColumns (columns) {
      const _columns = columns.map((column) => {
        if (column.type && column.type === 'index' && this.pagination) {
          return {
            _key: column.type,
            index: (index) => {
              return (this.sCurrentPage - 1) * this.sPageSize + index + 1;
            },
            ...column
          };
        }

        return {
          _key: column.prop,
          ...column
        };
      });

      this.stateColumns = Object.freeze(_columns);
    },
    /** pageSize 改变时会触发 */
    $_handlePageSizeChange (val) {
      this.sCurrentPage = 1;
      this.$emit('update:currentPage', 1);
      this.$emit('update:pageSize', val);
      this.$emit('page-size-change', val);
      this.$emit('fetch', this.values);
    },

    /** currentPage 改变时会触发 */
    $_handleCurrentPageChange (val) {
      this.$emit('update:currentPage', val);
      this.$emit('current-page-change', val);
      this.$emit('fetch', this.values);
    },

    /** 当表格的排序条件发生变化的时候会触发该事件 */
    $_handleSortChange ({ column, prop, order }) {
      this.sSortOrder = SortType[order] || '';
      this.sSortColumn = prop;
      this.$emit('sort-change', { column, prop, order: this.sSortOrder });
      this.$emit('fetch', this.values);
    },

    /** 关键词搜索 */
    $_handleSearch (val) {
      if (this.__timeoutId) {
        clearTimeout(this.__timeoutId);
      }

      this.__timeoutId = setTimeout(() => {
        this.sCurrentPage = 1;
        this.$emit('update:keywords', val);
        this.$emit('update:currentPage', 1);
        this.$emit('search', val);
        this.$emit('fetch', this.values);
        this.__timeoutId = null;
      }, 100);
    },

    /** 获取 el-table 组件 */
    getTableRef () {
      return this.$refs.elTable;
    }
  }
};
</script>
