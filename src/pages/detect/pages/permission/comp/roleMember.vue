<template>
  <div class="role-member-container" :style="{ height: containerHelght + 'px' }" v-loading="loading">
    <top-tool-bar style="padding: 0 16px 16px;">
      <el-button v-if="operateBtns.includes('addMember')" class="btn-save" @click="addMemberFn">添加成员</el-button>
      <el-button v-if="operateBtns.includes('removeMember')" class="btn-save" @click="removeMemberFn">删除成员</el-button>
    </top-tool-bar>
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
        type="index"
        :index="indexFn"
        label="序号"
        class-name="choose-input-table-index"
        :show-overflow-tooltip="false"
        header-align="center"
        align="center"
        width="70px"/>
      <el-table-column
        type="selection"
        header-align="center"
        align="center"
        class-name="choose-input-table-selection"
        min-width="10%"/>
      <el-table-column
        prop="loginname"
        label="登录名"
        align="center"
        header-align="center"
        min-width="20%"
      />
      <el-table-column
        prop="username"
        label="用户名"
        align="center"
        header-align="center"
        min-width="20%"
      />
      <el-table-column
        label="帐号状态"
        align="center"
        header-align="center"
        min-width="20%"
      >
        <template slot-scope="scope">
          <template v-for="item in accountStatus">
            <span class="el-tag" :key="item.id" v-if="scope.row.status === item.displayName">{{item.displayValue}}</span>
          </template>
        </template>
      </el-table-column>
    </ct-table>
    <ct-dialog
      title="添加成员"
      :visible.sync="addMemberVisible"
      width="336px">
        <div class="permission-tree-container">
          <el-tree
            ref="userTree"
            :data="userTreeData"
            show-checkbox
            node-key="id"
            default-expand-all
            :expand-on-click-node="false"
            :default-checked-keys="defaultCheckedKeys"
            :props="treeProps"
          >
          </el-tree>
        </div>
      <div slot="footer">
    <el-button class="btn-cancel" @click="addDialogVisible = false">取 消</el-button>
    <el-button type="primary" class="btn-save" @click="saveFn">保 存</el-button>
      </div>
    </ct-dialog>
  </div>
</template>

<script>
/**
 *角色成员
 *@author chenguang
 *@date 2021/4/28 8:38
 */
import tableMixin from '@/common/mixin/table';
import permissionApi from '@/api/back/permission/index';
import topToolBar from '@/pages/detect/components/topToolBar/index';
export default {
  name: 'roleMember',
  components: {
    topToolBar
  },
  data () {
    return {
      loading: false,
      addMemberVisible: false,
      roleId: '',
      userTreeData: [],
      defaultCheckedKeys: [],
      treeProps: {
        children: 'children',
        label: 'text'
      },
      accountStatus: [],
      containerHelght: 1 // 容器高度(动态计算)
    };
  },
  mounted () {
    /**
     *无法准确定位滚动区父元素的高度，只能通过js计算其父元素的高度再一步步减下来
     */
    this.containerHelght = document.getElementsByClassName('permissionPanel').item(0).offsetHeight - 40 - 15;
  },
  mixins: [tableMixin],
  methods: {
    async getList (roleId) {
      this.loading = true;
      this.tableData = [];
      this.roleId = roleId;
      const { data } = await permissionApi.listUser({ roleId: roleId, pageNum: this.pageNum, pageSize: this.pageSize }, { peda: true }); // 获取当前角色id绑定的所有用户
      if (data.code === this.$constant.responseCode.OK) {
        this.setBtns(data);
        this.accountStatus = data.data.accountStatus;
        this.tableData = data.data.list;
        this.pageNum = data.data.pageNo + 1;
        this.pageSize = data.data.pageSize;
        this.total = data.data.total;
      }
      this.loading = false;
    },
    addMemberFn () {
      this.addMemberVisible = true;
      permissionApi.getUserTree({ roleId: this.roleId }).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          this.defaultCheckedKeys = [];
          this.setDefaultChecked(data.data);
          this.userTreeData = data.data;
        }
      });
    },
    removeMemberFn () {
      if (this.selectedIds.length !== 0) {
        permissionApi.removeMember({ roleId: this.roleId, userIds: this.selectedIds }).then(({ data }) => {
          if (data.code === this.$constant.responseCode.OK) {
            this.$message({
              type: 'success',
              message: '移除成功!'
            });
            this.getList(this.roleId);
          }
        });
      }
    },
    setDefaultChecked (list) {
      for (const item of list) {
        if (item.checked) {
          this.defaultCheckedKeys.push(item.id);
        }
        if (item.children) {
          this.setDefaultChecked(item.children);
        }
      }
    },
    /**
     *保存勾选的成员数据
     *@author chenguang
     *@date 2021/4/29 12:00
     */
    saveFn () {
      const checkNodes = this.$refs.userTree.getCheckedNodes();
      const selectedUserIds = checkNodes.filter(item => item.type === 'user').map(item => item.id);
      permissionApi.addMember({ roleId: this.roleId, userIds: selectedUserIds }).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          this.$message({
            type: 'success',
            message: '添加成功!'
          });
          this.getList(this.roleId);
        }
        this.addMemberVisible = false;
      });
    },
    /**
     *启用/禁用用户角色
     *@author chenguang
     *@date 2020/10/3 21:52
     */
    async isActiveChange (val, row) {
      this.loading = true;
      const { data } = await permissionApi.updateActive({ active: val, userId: row.id, roleId: this.roleId });
      if (data.code === this.$constant.responseCode.OK) {
        this.$message({
          type: 'success',
          message: val === '是' ? '用户角色已启用!' : '用户角色已禁用!'
        });
      }
      this.loading = false;
    }
  }
};
</script>

<style lang="scss" scoped>
.role-member-container {
  display: flex;
  flex-flow: column;
}
.permission-tree-container {
  height: 90%;
  overflow-y: auto;
}
</style>
