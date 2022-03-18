<template>
  <div ref="tableContainer" class="table-container">
    <el-table
      class="common-table-container"
      ref="table"
      :data="tableData"
      :height="tableHeight"
      header-cell-class-name="table-header-cell"
      border
    >
      <slot></slot>
    </el-table>
    <el-pagination
      v-if="showPageSizes"
      @size-change="handlePageSizeChange"
      @current-change="handleCurrentPageChange"
      :current-page.sync="pageNum"
      :page-sizes="$constant.pageSizes"
      :page-size.sync="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total">
    </el-pagination>
  </div>
</template>

<script>
export default {
  components: {
  },
  data () {
    return {
      tableContainerHeight: 0
    };
  },
  props: {
    /* 表格数据 */
    tableData: {
      type: Array,
      default () {
        return [];
      }
    },
    /* 是否显示分页数据 */
    showPageSizes: {
      type: Boolean,
      default () {
        return true;
      }
    },
    total: {
      type: Number,
      default: 0
    },
    pageNum: {
      type: Number,
      default: 1
    },
    pageSize: {
      type: Number,
      default: 20
    },
    /* 是否显示复选框 */
    showCheckbox: {
      type: Boolean,
      default: true
    }
  },
  mounted () {
    this.$nextTick(() => {
      this.computedTableHeight();
    });
  },
  computed: {
    tableHeight () {
      return this.tableContainerHeight;
    }
  },
  watch: {
    tableData (val) {
      this.computedTableHeight();
    }
  },
  methods: {
    computedTableHeight () {
      if (this.showPageSizes) { // 展示分页的情况下要减去分页器的高度
        this.tableContainerHeight = this.$refs.tableContainer.offsetHeight - 33;
      } else {
        this.tableContainerHeight = this.$refs.tableContainer.offsetHeight;
      }
    },
    /**
     *点击某一行数据显示
     *@author chenguang
     *@date 2020-09-05
     */
    rowClick (row, column, event) {
      this.$emit('rowClick', { row, event, column });
      event.preventDefault();
      event.stopPropagation();
    },
    /**
     *当某个单元格被双击击时会触发该事件
     *@author chenguang
     *@date 2020/9/6 22:24
     */
    cellDblclick (row, column, cell, event) {
      this.$emit('cellDblclick', { row, column, cell, event });
      event.preventDefault();
      event.stopPropagation();
    },
    /**
     *选择框选择
     *@author chenguang
     *@date 2020-09-05
     *@param val 选择的参数
     */
    handleSelectionChange (val) {
      this.selectedGroup = val;
      this.$emit('selection-change', val);
    },
    /**
     *显示序号的情况下序号的排序方法
     *@author chenguang
     *@date 2020-09-05
     */
    indexFn (index) {
      return index + (this.pageNum - 1) * this.pageSize + 1;
    },
    /**
     *表格按钮点击触发函数
     *@author chenguang
     *@date 2020-09-05
     */
    handleClick (row, index, item, tableData) {
      this.$emit(item.displayValue, { row, index, item, tableData });
    },
    /**
     *仅对 type=selection 的列有效, 用来决定这一行的 CheckBox 是否可以勾选
     *@author chenguang
     *@date 2020-09-05
     */
    hasCheckBox (row, index) {
      return !row.noCheck;
    },
    /**
     *切换每页条数时触发
     *@author chenguang
     *@date 2020-09-05
     */
    handlePageSizeChange (val) {
      this.pageSize = val;
      this.$emit('page-size-change', val);
    },
    /**
     *切换当前页码时触发
     *@author chenguang
     *@date 2020-09-05
     */
    handleCurrentPageChange (val) {
      this.pageNum = val;
      this.$emit('current-page-change', val);
    }
  }
};
</script>

<style lang="scss" scoped>
.table-container {
  overflow-y: auto;
  overflow-x: hidden;
  height: 100%;
}
.common-table-container {
  width: 100%;
  margin: 0 auto;
  .operate-btn-group {
    white-space: nowrap;
  }
}
</style>
