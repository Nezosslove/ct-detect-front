<template>
  <div class="custom-tree-container" ref="permissionRoleTreeContainner" v-loading="loading">
      <div class="search-tree">
        <el-input
        placeholder="输入关键字查询"
        v-model="filterText">
      </el-input>
      </div>
      <div class="tree-box">
        <el-tree
          ref="roleTree"
          :data="treeData"
          default-expand-all
          :filter-node-method="filterNode"
          :expand-on-click-node="false"
        >
          <span class="custom-tree-node" slot-scope="{ node, data }">
            <svg-icon icon-class="role" :size="18"/>
            <span class="tree-node-label" @click="clickFn(node, data)" :class="data.type === '1' ? 'tree-node-system-label' : ''">{{ data.name }}</span>
          </span>
        </el-tree>
      </div>
    </div>
</template>

<script>
import permissionApi from '@/api/back/permission';
/**
 *左侧树组件
 *@author chenguang
 *@date 2020/9/25 9:39
 */
export default {
  name: 'leftTree',
  data () {
    return {
      loading: false,
      treeData: [],
      roleTree: null,
      filterText: ''
    };
  },
  mounted () {
    this.getTree();
  },
  methods: {
    /**
     *获取角色列表(此处没有树结构)
     *@author chenguang
     *@date 2021-07-05
     */
    async getTree () {
      this.loading = true;
      const { data } = await permissionApi.getRoleTree();
      const list = data.data.list;
      for (const item of list) {
        item.children = [];
      }
      this.treeData = data.data.list;
      this.loading = false;
    },

    remove (node, data) {
      const parent = node.parent;
      const children = parent.data.children || parent.data;
      const index = children.findIndex(d => d.id === data.id);
      children.splice(index, 1);
    },
    /**
     *树节点点击事件
     *@author chenguang
     *@date 2020/12/5 10:02
     */
    clickFn (nodeProperty, treeNode) {
      if (treeNode.id === 'root') {
        this.$message({
          type: 'warning',
          message: '根节点无法点击!'
        });
      } else {
        this.$emit('toPanel', { params: { id: treeNode.id } });
      }
    },
    /**
     *树节点过滤
     *@author chenguang
     *@date 2021-08-12
     */
    filterNode (value, data) {
      if (!value) return true;
      return data.name.indexOf(value) !== -1;
    }
  },
  watch: {
    filterText (val) {
      this.$refs.roleTree.filter(val);
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~@/pages/detect/css/variables.scss';
  .custom-tree-container {
    height: $commonHeight;
    display: flex;
    flex-flow: column;
    .search-tree {
      ::v-deep .el-input__inner {
        border--radius: 0px 0px 8px 8px;
        border-bottom-width: 1px;
        border-left-style: none;
        border-right-style: none;
        border-top-style: none;
      }
    }
    .tree-box {
      overflow-y: auto;
      overflow-x: hidden;
    }
  }
  .custom-tree-node {
    * {
      vertical-align: middle;
      font-size: 14px;
    }
  }
  .class-contextmenu .menu_item__available {
    line-height: 21px;
  }
</style>
