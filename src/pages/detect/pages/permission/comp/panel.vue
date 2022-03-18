<template>
<div class="panel-container permissionPanel">
  <el-tabs stretch ref="permissionTab" v-model="activeName">
    <el-tab-pane label="角色成员" name="first">
      <role-member ref="roleMember"/>
    </el-tab-pane>
    <el-tab-pane label="应用权限" name="second">
      <permission-config ref="permissionConfig"/>
    </el-tab-pane>
  </el-tabs>
</div>
</template>

<script>
import roleMember from './roleMember';
import permissionConfig from './permissionConfig';
/**
 *右侧面板组件
 *@author chenguang
 *@date 2020/9/25 9:50
 */
export default {
  name: 'panel',
  components: {
    permissionConfig,
    roleMember
  },
  data () {
    return {
      roleId: '',
      permissionTree: null,
      accountStatus: [],
      activeName: 'second'
    };
  },
  methods: {
    /**
     *保存角色id
     *@author chenguang
     *@date 2020/10/3 10:29
     */
    setRoleId (item) {
      this.roleId = item.params.id;
      this.getData();
    },
    /**
     *获取相关权限数据
     *@author chenguang
     *@date 2020/10/3 12:28
     */
    async getData () {
      if (this.activeName === 'first') { // 角色成员1
        this.$refs.roleMember.getList(this.roleId);
      } else if (this.activeName === 'second') { // 应用权限
        this.$refs.permissionConfig.getData(this.roleId);
      } else { // 数据权限
      }
    }
  },
  watch: {
    activeName () {
      this.getData();
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~@/pages/detect/css/variables.scss';
.panel-container {
  height: 100%;
  overflow: hidden;
}
</style>
