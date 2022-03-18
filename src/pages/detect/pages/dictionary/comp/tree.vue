<template>
  <div class="custom-tree-container" ref="dictionaryTreeContainner" >
    <div class="block" id="left-tree">
      <div class="search-tree">
        <el-input
          placeholder="输入关键字查询"
          v-model="filterText">
        </el-input>
      </div>
        <div class="tree-box">
          <el-tree
            ref="dictionaryTree"
            :data="treeData"
            :props="defaultProps"
            default-expand-all
            :filter-node-method="filterNode"
            :expand-on-click-node="false"
          >
          <span class="custom-tree-node" slot-scope="{ node, data }">
            <svg-icon v-if="data.type === '1'" :size=16 icon-class="dictionaryIndex"/>
            <svg-icon v-else-if="data.type === '0'" :size=16 icon-class="dictionaryContent"/>
            <span class="tree-node-label" @click="clickFn(node, data)">{{ data.text }}</span>
            <span class="svgIcon" >
              <svg-icon v-if="(data.type === '1' || data.id === 'root') && operateBtns.includes('add')" class="svg" title="添加内容节点" :size=14 icon-class="add" @click.native="addFn(node, data)"/>
              <svg-icon v-if="(data.type === '1' || data.id === 'root') && operateBtns.includes('addCatalog')" class="svg" title="添加目录节点" :size=14 icon-class="addCatalog" @click.native="addCatalogFn(node, data)"/>
              <svg-icon v-if="data.type !== 'root' && operateBtns.includes('remove')" class="svg" fill="#ec4141" title="删除" :size=14 icon-class="delete" @click.native="removeFn(node, data)"/>
            </span>
          </span>
          </el-tree>
        </div>
    </div>
    <add-catalog v-if="addCatalogdialogShow" ref="catalogForm" @refresh-tree="getTree"/>
  </div>
</template>

<script>
import dictionaryApi from '@/api/back/dictionary';
import addCatalog from './addCatalog';
/**
   *左侧树组件
   *@author chenguang
   *@date 2020/9/25 9:39
   */
export default {
  name: 'leftTree',
  components: {
    addCatalog
  },
  data () {
    return {
      saveLoading: false,
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'text'
      },
      filterText: '',
      addCatalogdialogShow: false
    };
  },
  mounted () {
    this.getTree();
  },
  methods: {
    /**
       *获取数据字典树
       *@author chenguang
       *@date 2020/12/21 11:27
       */
    async getTree () {
      const { data } = await dictionaryApi.getTree({}, true);
      this.treeData = data.data.list;
      this.setBtns(data);
    },
    /**
     *节点点击
     *@author chenguang
     *@date 2021-07-02
     */
    async clickFn (nodeProperty, treeNode) {
      if (this.operateBtns.includes('edit')) {
        if (treeNode.type === '1') { // 目录节点
          this.addCatalogdialogShow = true;
          this.$nextTick(() => {
            this.$refs.catalogForm.getFormData({ type: 'edit', params: { id: treeNode.id } });
          });
        } else { // 内容节点
          this.$emit('toList', { type: 'list', params: { name: treeNode.text, value: treeNode.code, parentId: treeNode.parentId, parentIds: treeNode.parentIds } });
        }
      } else {
        this.$message({
          type: 'warning',
          message: '您无权查看该内容！'
        });
      }
    },
    /**
       *新增内容节点
       *@author chenguang
       *@date 2020-12-09
       */
    addFn (nodeProperty, treeNode) {
      this.$emit('toList', { type: 'add', params: { parentId: treeNode.id, parentIds: `${treeNode.parentIds},${treeNode.id}` } });
    },
    /**
       *新增目录节点
       *@author chenguang
       *@date 2020/12/12 10:53
       */
    addCatalogFn (nodeProperty, treeNode) {
      this.addCatalogdialogShow = true;
      this.$nextTick(() => {
        this.$refs.catalogForm.getFormData({ type: 'add', params: { parentId: treeNode.id, parentIds: `${treeNode.parentIds},${treeNode.id}` } });
      });
    },
    /**
       *删除
       *@author chenguang
       *@date 2020/11/29 10:35
       */
    removeFn (nodeProperty, treeNode) {
      this.$confirm('此操作将会删除当前节点', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }).then(async () => {
        console.log(treeNode);
        const { data } = await dictionaryApi.remove({ type: 'tree', list: [treeNode.id], nodeType: treeNode.type });
        if (data.code === this.$constant.responseCode.OK) {
          this.$message({
            type: 'success',
            message: '删除成功'
          });
          await this.getTree();
        } else {
          this.$message({
            type: 'error',
            message: data.msg
          });
        }
      });
    },
    /**
       *编辑角色
       *@author chenguang
       *@date 2020/9/30 19:13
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
       *保存目录节点
       *@author chenguang
       *@date 2020/12/12 13:18
       */
    async saveFn (node) {
      this.$refs.zlForm.validate(async (valid) => {
        if (valid) {
          this.saveLoading = true;
          const { data } = await dictionaryApi.save(this.formData);
          if (data.code === this.$constant.responseCode.OK) {
            this.$message({
              message: '保存成功',
              type: 'success'
            });
          }
          this.saveLoading = false;
          this.catalogDialogVisible = false;
          await this.getTree();
        } else {
          this.saveLoading = false;
          return false;
        }
      });
    },
    /**
       *树节点过滤
       *@author chenguang
       *@date 2020/9/30 19:47
       */
    filterNode (value, data) {
      if (!value) return true;
      return data.text.indexOf(value) !== -1;
    }
  },
  watch: {
    filterText (val) {
      this.$refs.dictionaryTree.filter(val);
    }
  }
};
</script>

<style lang="scss" scoped>
  @import '~@/pages/detect/css/variables.scss';
  .custom-tree-container {
    height: $commonHeight;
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
