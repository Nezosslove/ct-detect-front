<template>
  <div class="table-container" ref="container" v-loading="loading">
    <div ref="toolBar" class="tool">
      <div class="tool-left">
        用户管理
      </div>
      <div class="tool-right">
        <ct-input clearable prefix-icon="el-icon-search" class="searchInput" v-model="userName" placeholder="请输入姓名"></ct-input>
        <ct-button class="search" type="primary" @click="handleSearchFn">搜索</ct-button>
        <ct-button v-if="operateBtns.includes('add')" class="add" @click="addFn">新增</ct-button>
      </div>
    </div>
      <ct-table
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
          prop="username"
          label="用户名"
          align="center"
          header-align="center"
        ></el-table-column>
        <el-table-column
          prop="loginname"
          label="帐号"
          align="center"
          header-align="center"
        ></el-table-column>
        <el-table-column
          prop="phone"
          label="手机"
          align="center"
          header-align="center"
        ></el-table-column>
        <el-table-column
          prop="email"
          label="邮箱"
          align="center"
          header-align="center"
        ></el-table-column>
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
    <add-edit v-if="showDialog" ref="addEdit" @showList="getList"></add-edit>
    </div>
</template>

<script>
import api from '@/api/back/user';
import addEdit from './add-edit';
import tableMix from '@/common/mixin/table';
export default {
  name: 'list',
  components: {
    addEdit
  },
  data () {
    return {
      showDialog: false,
      loading: false,
      visibleDialog: false,
      tableData: [], // 表格数据
      userName: '', // 搜索关键字
      deptId: '', // 机构节点ID,
      params: {}, // 相关参数
      postalList: [] // 列表岗位数据字典信息
    };
  },
  mixins: [tableMix],
  watch: {
    userName: {
      handler (val) {
        if (val.length === 0) {
          this.getList(this.params);
        }
      }
    }
  },
  methods: {
    /**
     *获取用户数据
     *@author chenguang
     *@date 2021-07-14
     */
    async getList (item) {
      this.loading = true;
      this.params = item && item.params ? item.params : this.params;
      this.deptId = this.params.treeNodeId;
      const params = {
        deptId: this.params.treeNodeId,
        userName: this.userName,
        pageSize: this.pageSize,
        pageNum: this.pageNum
      };
      const { data } = await api.list(params, true);
      if (data.code === this.$constant.responseCode.OK) {
        this.setBtns(data);
        this.tableData = data.data.list;
        this.pageNum = data.data.pageNo + 1;
        this.pageSize = data.data.pageSize;
        this.total = data.data.total;
      }
      this.loading = false;
    },
    /**
     *新增
     *@author chenguang
     *@date 2021-07-19
     */
    addFn () {
      this.showDialog = true;
      this.$nextTick(() => {
        this.$refs.addEdit.getFormData({ type: 'add', params: { deptId: this.deptId } });
      });
    },
    /**
     *编辑
     *@author chenguang
     *@date 2021-07-19
     */
    editFn (row) {
      this.showDialog = true;
      this.$nextTick(() => {
        this.$refs.addEdit.getFormData({ type: 'edit', params: { id: row.id, deptId: this.deptId } });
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
        const { data } = await api.remove([row.id]);
        if (data.code === this.$constant.responseCode.OK) {
          this.$message({
            type: 'success',
            message: '删除成功!'
          });
          this.getList(this.params);
        }
      }).catch((e) => {
        console.error(e);
      });
    },
    /**
       * @Description 搜索触发
       * @author wangkangzhang
       * @date 2021/6/21
       */
    handleSearchFn () {
      this.getList(this.params);
    }
  }
};
</script>

<style lang="scss" scoped>
  .table-container {
    height: 100%;
    position: relative;
    display: flex;
    flex-flow: column;
    .tool {
      height: 50px;
      display: flex;
      position: relative;
      .tool-left {
        font-weight: bold;
        color: #3E83E9;
        font-size: 20px;
      }
      .tool-right {
        position: absolute;
        right: 0;
        display: flex;
        /deep/ .el-input__inner {
          border-radius: 14px !important;
          background-color: #F5F5F5;
        }
        .searchInput {
          width: 199px;
          height: 32px;
          padding: 0 10px 0 5px;
          /deep/ .el-input__suffix {
            padding-right: 10px;
          }
        }
        .search {
          background-color: #3E83E9;
          color: #ffffff;
        }
        .add {
          background-color: #31C078;
          color: #ffffff;
        }
      }
    }
    /deep/ .el-table td {
      padding: 8px 0 !important;
    }
  }
</style>
