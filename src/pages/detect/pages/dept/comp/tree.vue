<template>
  <div class="custom-tree-container" ref="institutionTreeContainner" v-loading="loading">
    <div class="block" id="left-tree">
      <div class="search-tree">
        <el-input
          placeholder="输入关键字查询"
          v-model="filterText">
        </el-input>
      </div>
      <el-scrollbar class="tree-scrollbar">
        <el-tree
          ref="tree"
          class="tree-box"
          :data="treeData"
          :props="defaultProps"
          :draggable="true"
          default-expand-all
          :allow-drop="allowDrop"
          :expand-on-click-node="false"
          :filter-node-method="filterNode"
          @node-drop="handleNodeDropFn"
        >
          <span class="custom-tree-node" slot-scope="{ node, data }">
            <span class="tree-node-label" @click="clickFn(node, data)">{{ data.text }}</span>
            <span class="svgIcon" >
              <svg-icon class="svg" :size=14 v-if="operateBtns.includes('add')" title="新增" icon-class="add" @click.native="addFn(node, data)"/>
              <svg-icon v-if="data.id !== 'root' && operateBtns.includes('remove')" class="svg" title="删除" fill="#ec4141" :size=14 icon-class="delete" @click.native="removeFn(node, data)"/>
            </span>
          </span>
        </el-tree>
      </el-scrollbar>
    </div>
  </div>
</template>

<script>
import deptApi from '@/api/back/dept';
/**
   *左侧树组件
   *@author chenguang
   *@date 2020/9/25 9:39
   */
export default {
  name: 'leftTree',
  components: {
  },
  data () {
    return {
      saveLoading: false,
      loading: false,
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      filterText: '',
      contextMenuTreeNodeId: '',
      dictionaryTree: null
    };
  },
  watch: {
    filterText (val) {
      this.$refs.tree.filter(val);
    }
  },
  mounted () {
    this.getTree();
  },
  methods: {
    /**
     *获取部门树
     *@author chenguang
     *@date 2021-07-13
     */
    async getTree () {
      this.loading = true;
      const { data } = await deptApi.getTree({}, true);
      if (data.code === this.$constant.responseCode.OK) {
        this.setBtns(data);
        this.treeData = data.data.list;
      }
      this.loading = false;
    },
    /**
    * @Description 点击节点触发
    * @author wangkangzhang
    * @date 2021/6/17
   */
    async clickFn (nodeProperty, treeNode) {
      if (treeNode.id !== 'root') {
        this.$emit('toform', {
          type: 'edit',
          params: {
            id: treeNode.id
          }
        });
      }
    },
    /**
     * @Description 点击新增按钮触发
     * @author wangkangzhang
     * @date 2021/6/17
     */
    addFn (nodeProperty, treeNode) {
      this.$emit('toform', { type: 'add', params: { parentId: treeNode.id, parentIds: treeNode.id === 'root' ? `${treeNode.id}` : `${treeNode.parentIds},${treeNode.id}` }, id: null });
    },
    /**
     * @Description 点击删除按钮触发
     * @author wangkangzhang
     * @date 2021/6/17
    */
    removeFn (nodeProperty, treeNode) {
      const _that = this;
      this.$confirm('此操作将会删除包括当前节点下面的所有子节点', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }).then(async () => {
        const { data } = await deptApi.remove({ id: treeNode.id });
        if (data.code === _that.$constant.responseCode.OK) {
          this.$message({
            type: 'success',
            message: '删除成功'
          });
          await _that.getTree();
        }
      });
    },
    /**
     *部门树过滤
     *@author chenguang
     *@date 2021-08-12
     */
    filterNode (value, data) {
      if (!value) return true;
      return data.name.indexOf(value) !== -1;
    },
    /**
     * @Description 拖拽
     * @author wangkangzhang
     * @date 2021/6/17
    */
    async handleNodeDropFn (before, after, inner, event) {
      // 源节点
      const sourceTreeNode = before.data;
      // 目标节点
      const targetTreeNode = after.data;
      // 拖拽类型
      let moveType = inner;
      if (moveType === 'before') {
        moveType = 'prev';
      }
      if (moveType === 'after') {
        moveType = 'next';
      }
      const params = {
        targetId: targetTreeNode.id,
        sourceId: sourceTreeNode.id,
        moveType: moveType,
        sourceType: sourceTreeNode.type,
        targetType: targetTreeNode.type
      };
      if (targetTreeNode.type === '0' && (moveType === 'prev' || moveType === 'next')) {
        this.$message(`“${sourceTreeNode.text}”节点不能拖拽到跟节点外！`);
      }
      console.log(event);
      const { data } = await deptApi.dragDrop(params);
      if (data.code === this.$constant.responseCode.OK) {
        //
      }
    },
    allowDrop (sourceTreeNode, targetTreeNode, type) {
      if (targetTreeNode.data.type === 'root' && type === 'prev') {
        return type !== 'prev';
      } else if (targetTreeNode.data.type === 'root' && type === 'next') {
        return type !== 'next';
      } else {
        return true;
      }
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
}
.menu-item:hover {
  background-color: #6aa6e7;
  color: rgb(64, 158, 255);
}
.btn-span:hover {
  cursor: pointer;
}
.custom-tree-node {
  width: 100%;
  display: flex;
  position: relative;
  .tree-node-label {
    font-size: 14px;
    width: 100%;
  }
  .svgIcon {
    position: absolute;
    right: 0;
    display: flex;
  }
  .svg {
    padding: 0 5px;
    display: none;
  }
  &:hover .svg {
    display: block;
  }
}
</style>
