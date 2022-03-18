<template>
  <div class="custom-tree-container" ref="institutionTreeContainner" v-loading="loading">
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
             default-expand-all
             :expand-on-click-node="false"
             :filter-node-method="filterNode"
           >
          <span class="custom-tree-node" slot-scope="{ node, data }">
            <span class="tree-node-label" @click="clickFn(node, data)">{{ data.text }}</span>
          </span>
           </el-tree>
         </div>
    </div>
  </div>
</template>

<script>
import api from '@/api/back/user';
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
      loading: false,
      saveLoading: false,
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'text'
      },
      filterText: '',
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
     *@date 2021-07-05
     */
    async getTree () {
      this.loading = true;
      const { data } = await api.getDeptTree({});
      if (data.code === this.$constant.responseCode.OK) {
        this.setBtns(data);
        this.treeData = data.data.list;
      }
      this.loading = false;
    },
    /**
     *点击节点触发
     *@author chenguang
     *@date 2021-07-14
     */
    async clickFn (nodeProperty, treeNode) {
      if (treeNode.id === 'root') {
        // this.$message('根节点不可编辑！');
      } else {
        this.$emit('toList', {
          params: {
            value: treeNode.code,
            parentId: treeNode.parentId,
            treeNodeId: treeNode.id,
            treeNodeType: treeNode.type,
            treeNodeText: treeNode.text
          }
        });
      }
    },
    /**
     * @Description 节点过滤
     * @author wangkangzhang
     * @date 2021/6/16
    */
    filterNode (value, data) {
      if (!value) return true;
      return data.text.indexOf(value) !== -1;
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
