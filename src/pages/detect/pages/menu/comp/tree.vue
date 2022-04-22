<template>
  <div class="custom-tree-container" ref="menuTreeContainner" >
    <div class="block" id="left-tree">
      <div class="search-tree">
        <el-input
          placeholder="输入关键字查询"
          v-model="filterText">
        </el-input>
      </div>
      <div class="tree-box">
        <el-tree
          ref="tree"
          :data="treeData"
          :props="defaultProps"
          node-key="id"
          :draggable="true"
          :default-expanded-keys="defaultExpandedKeys"
          :allow-drop="allowDrop"
          :expand-on-click-node="false"
          :filter-node-method="filterNode"
          @node-drop="handleNodeDropFn"
        >
          <span class="custom-tree-node" slot-scope="{ node, data }">
            <svg-icon v-if="data.type === '1'" :size=16 icon-class="system"/>
            <svg-icon v-else-if="data.type === '2'" :size=16 icon-class="url"/>
            <svg-icon v-else-if="data.type === '0'" :size=16 :icon-class="data.icon"/>
            <span class="tree-node-label" @click="clickFn(node, data)">
              {{ data.name }}
            </span>
            <span class="svgIcon" >
              <svg-icon class="svg" title="新增" v-if="operateBtns.includes('add') && data.type !== '2'" :size=14 icon-class="add" @click.native="addFn(node, data)"/>
              <svg-icon class="svg" title="删除" v-if="operateBtns.includes('remove') && data.id !== 'root'" fill="#ec4141" :size=14 icon-class="delete" @click.native="removeFn(node, data)"/>
            </span>
          </span>
        </el-tree>
      </div>
    </div>
  </div>
</template>

<script>
import menuApi from '@/api/back/menu';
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
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'text'
      },
      defaultExpandedKeys: [],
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
     *获取菜单树
     *@author chenguang
     *@date 2021-07-14
     */
    async getTree () {
      const { data } = await menuApi.getTree({}, true);
      if (data.code === this.$constant.responseCode.OK) {
        this.treeData = data.data.list;
        // this.readerAsTree(data.data.list);
        this.setBtns(data);
      }
    },
    /**
     *渲染成树结构
     *@author chenguang
     *@date 2021-08-02
     */
    readerAsTree (list) {
      const Pdata = [];
      const noExpandedKeys = [];
      for (const item of list) {
        if (item.type !== '2') { // 非url节点默认展开
          this.defaultExpandedKeys.push(item.id);
        } else { // 如果此菜单模块下面含有url类型的菜单，则此菜单模块也不展开
          if (!noExpandedKeys.includes(item.parentId)) {
            noExpandedKeys.push(item.parentId);
          }
        }
        item.children = [];
        for (const subItem of list) {
          if (item.id === subItem.parentId) {
            item.children.push(subItem);
          }
        }
      }
      for (const id of noExpandedKeys) {
        let index = 0;
        for (let i = 0; i < this.defaultExpandedKeys.length; i++) {
          if (id === this.defaultExpandedKeys[i]) {
            index = i;
            break;
          }
        }
        this.defaultExpandedKeys.splice(index, 1);
      }
      for (const item of list) {
        if (item.id === 'root') {
          Pdata.push(item);
        }
      }
      this.treeData = Pdata;
    },
    /**
    * @Description 点击节点触发
    * @author wangkangzhang
    * @date 2021/6/17
   */
    async clickFn (nodeProperty, treeNode) {
      if (treeNode.id !== 'root') {
        this.$emit('toForm', {
          type: 'edit',
          params: {
            value: treeNode.code,
            parentId: treeNode.id,
            treeNodeId: treeNode.id,
            treeNodeType: treeNode.type,
            treeNodeText: treeNode.text
          }
        });
      }
    },
    /**
     *新增
     *@author chenguang
     *@date 2021-08-12
     */
    addFn (nodeProperty, treeNode) {
      this.$emit('toAdd', { type: 'add', params: { parentId: treeNode.id, parentIds: treeNode.id === 'root' ? `${treeNode.id}` : `${treeNode.parentIds},${treeNode.id}` } });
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
        const { data } = await menuApi.remove({ id: treeNode.id });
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
     *编辑
     *@author chenguang
     *@date 2021-08-12
     */
    editFn (data) {
      if (data.id === 'root') {
        this.$message({
          type: 'info',
          message: '根节点无法编辑！'
        });
      } else {
        this.$set(data, 'edited', true);
      }
    },
    /**
     *菜单树节点过滤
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
      const { data } = await menuApi.dragDrop(params);
      if (data.code === this.$constant.responseCode.OK) {
        this.$message({
          type: 'success',
          message: '拖拽成功！'
        });
      }
    },
    /**
     *是否允许拖拽
     *@author chenguang
     *@date 2021-07-20
     */
    allowDrop (treeNode, targetNode, moveType) {
      if (treeNode.data.id === 'root' || treeNode.data.type === '2') { // 根节点不能拖，url节点不能拖
        return false;
      } else if (treeNode.data.type === '0') { // 菜单节点
        if (targetNode.data.type === '1') {
          if (moveType !== 'inner') { // 菜单节点只能拖拽至系统节点下
            return false;
          } else {
            return true;
          }
        } else if (targetNode.data.id === 'root') {
          return false;
        } else {
          return true;
        }
      } else if (treeNode.data.type === '1') { // 系统节点
        if (targetNode.data.type === '0') {
          return false;
        } else if (targetNode.data.type === '1') {
          if (moveType !== 'inner') {
            return true;
          } else {
            return false;
          }
        } else if (treeNode.data.id === 'root') {
          if (moveType !== 'inner') {
            return false;
          } else {
            return true;
          }
        }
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
  .tree-scrollbar {
    width: calc(100% - 8px);
  }
  .btn-span:hover {
    cursor: pointer;
  }
  .custom-tree-node {
    width: 100%;
    display: flex;
    position: relative;
    .tree-node-label {
      width: 100%;
      font-size: 14px;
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
