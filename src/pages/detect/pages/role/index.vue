<template>
  <basic-layout v-loading="loading">
    <div class="list-container">
      <div class="box-header">
        <el-button
          v-if="operateBtns.includes('add')"
          class="add-btn"
          type="success"
          @click="handleAdd">
          新增
        </el-button>
      </div>
      <ct-table
        ref="table"
        :table-data="tableData"
        :page-num="pageNum"
        :page-size="pageSize"
        :pager-count="pagerCount"
        :total="total"
        @page-size-change="handleSizeChange"
        @current-page-change="handleCurrentChange"
        @selection-change="selectionChange"
      >
        <el-table-column
          label="序号"
          type="index"
          align="center"
          width="70px"
          header-align="center"
        >
        </el-table-column>
        <el-table-column
          prop="name"
          label="角色名称"
          align="center"
          header-align="center"
        >
        </el-table-column>
        <el-table-column
          prop="code"
          label="角色编码"
          align="center"
          header-align="center"
        >
        </el-table-column>
        <el-table-column label="操作" width="150" align="center" header-align="center">
          <template slot-scope="scope">
            <el-button
              v-if="operateBtns.includes('edit')"
              class="el-btn-edit"
              size="mini"
              type="text"
              @click="editFn(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="operateBtns.includes('remove')"
              class="el-btn-delete"
              size="mini"
              type="text"
              @click="removeFn(scope.row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </ct-table>
      <add-edit v-if="showDialog" ref="addEdit" @refreshData="getList"></add-edit>
    </div>
  </basic-layout>
</template>

<script>
import tableMixin from '@/common/mixin/table';
import addEdit from './add-edit';
import roleApi from '@/api/back/role';
export default {
  name: 'role',
  components: {
    addEdit
  },
  data () {
    return {
      showDialog: false, // 是否显示新增编辑页面
      search: {
        name: '',
        code: ''
      }
    };
  },
  mixins: [tableMixin],
  created () {
    this.getList();
  },
  methods: {
    /**
     *角色列表数据
     *@author chenguang
     *@date 2021-07-14
     */
    async getList () {
      this.loading = true;
      const params = {
        pageNum: this.pageNum,
        pageSize: this.pageSize,
        sort: this.sort,
        direction: this.direction
      };
      try {
        const { data } = await roleApi.list(params, true);
        if (data.code === this.$constant.responseCode.OK) {
          this.setBtns(data);
          this.tableData = data.data.list;
          this.pageNum = data.data.pageNo + 1;
          this.pageSize = data.data.pageSize;
          this.total = data.data.total;
        };
        this.loading = false;
      } catch (e) {
        this.loading = false;
        console.log(`error: ${e}`);
      }
    },
    /**
     *新增角色
     *@author chenguang
     *@date 2021-07-14
     */
    handleAdd () {
      this.showDialog = true;
      this.$nextTick(() => {
        this.$refs.addEdit.addFn();
      });
    },
    /**
     *编辑
     *@author chenguang
     *@date 2021-07-14
     */
    editFn (row) {
      this.showDialog = true;
      this.$nextTick(() => {
        this.$refs.addEdit.editFn(row.id);
      });
    },
    /**
     *删除
     *@author chenguang
     *@date 2021-07-14
     */
    removeFn (row) {
      this.$confirm('此操作将永久删除该数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        const { data } = await roleApi.remove({ id: row.id });
        if (data.code === this.$constant.responseCode.OK) {
          this.$message({
            type: 'success',
            message: '删除成功!'
          });
          this.getList();
        }
      }).catch((e) => {
        console.error(e);
      });
    }
  }
};
</script>

<style lang="scss" scoped>
@import "~@/pages/detect/css/variables.scss";
  /deep/.el-breadcrumb{
    line-height: 1.5;
  }
  .list-container{
    display: flex;
    flex-flow: column;
    height: calc(100vh - 132px);
    width: 100%;
    .box-header{
        padding: 0 0 8px;
        border-bottom: 0;
        position: relative;
        line-height: 25px;
      }
      .box-body{
        padding: 20px 0;
      }
  }
  .el-table{
    margin-top: 20px;
  }
</style>
