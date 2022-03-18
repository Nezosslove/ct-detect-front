<template>
  <div ref="selectContainer">
    <el-popover
      placement="bottom"
      trigger="click"
      :width="popoverWidth"
      @after-leave="leaveFn"
    >
      <div class="select-tree-box">
        <el-input v-model="searchValue" v-if="showFuzzySearch"></el-input>
        <el-button type="text" @click="fuzzySearch" v-if="showFuzzySearch">搜索</el-button>
        <el-button type="text" v-if="searchValue.length !== 0" @click="fuzzySearchReset">重置</el-button>
        <div class="select-tree-wrapper">
          <tnt-tree :nodes="nodes" :setting="setting" @onClick="onClick" @onCheck="onCheck" @onCreated="handleCreated" />
        </div>
      </div>
      <el-input slot="reference" v-model="selectedNodeText" :readonly="true"></el-input>
    </el-popover>
  </div>
</template>

<script>
/**
 *下拉选择树组件
 *@author chenguang
 *@date 2022-02-15
 */
import tntTree from 'tnt-vue-ztree';
export default {
  name: 'index',
  components: {
    tntTree
  },
  data () {
    return {
      selectedNode: [],
      selectedNodeText: '',
      ztreeObj: null,
      value1: '',
      nodes: [],
      hideNodes: [],
      setting: {},
      popoverWidth: 150, // 弹出框的宽度
      searchValue: ''
    };
  },
  props: {
    /* 绑定值 */
    value: {
      required: true
    },
    /* 是否联动选择,比如点击部门节点时,是否勾选下面的所有用户子节点, 默认不联动 */
    linkCheck: {
      default: false
    },
    /* 勾选类型,默认checkbox,可选值：默认checkbox、radio */
    chkStyle: {
      type: String,
      default: 'checkbox',
      validator: function (value) {
        return value === 'checkbox' || value === 'radio';
      }
    },
    /* chkStyle为radio时,radio的分组范围,默认all,可选值：默认all(在整棵树范围内当做一个分组)、level(在每一级节点范围内当做一个分组) */
    radioType: {
      type: String,
      default: 'all',
      validator: function (value) {
        return value === 'all' || value === 'level';
      }
    },
    /* 是否启用模糊搜索功能 */
    showFuzzySearch: {
      type: Boolean,
      default: true
    },
    /* 返回值的类型,默认为string (仅限chkStyle值为checkbox时有效) */
    valueType: {
      type: String,
      default: 'string',
      validator: function (value) {
        return value === 'string' || value === 'array';
      }
    },
    /* 树节点数据 */
    treeData: {
      type: Array,
      default: function () {
        return [];
      }
    }
  },
  mounted () {
    this.$nextTick(() => {
      this.popoverWidth = this.$refs.selectContainer.offsetWidth - 24;
    });
    const that = this;
    window.onresize = function () { // 在窗口大小改变时动态改变弹出框的宽度
      that.popoverWidth = that.$refs.selectContainer.offsetWidth - 24;
    };
    this.setting = {
      check: {
        enable: true,
        chkStyle: that.chkStyle,
        radioType: that.radioType
      },
      data: {
        key: {
          name: 'text'
        },
        simpleData: {
          enable: true,
          idKey: 'id',
          pIdKey: 'pid'
        }
      }
    };
  },
  methods: {
    handleCreated (ztreeObj) {
      this.ztreeObj = ztreeObj;
    },
    onClick (evt, treeId, treeNode) {
      if (this.linkCheck && this.chkStyle === 'checkbox') { // 多选，且为联动勾选时
        const nodes = this.ztreeObj.transformToArray(treeNode);
        const checked = !treeNode.checked;
        for (const node of nodes) {
          node.checked = checked;
          this.ztreeObj.updateNode(node);
        }
      } else {
        this.ztreeObj.checkNode(treeNode, !treeNode.checked, true, true);
      }
      this.onCheck();
    },
    onCheck (evt, treeId, treeNode) {
      const nodes = this.ztreeObj.transformToArray(this.ztreeObj.getNodes());
      const selectNode = nodes.filter(item => item.checked && !item.nocheck); // 过滤出已选择的且nocheck属性值为false的节点
      this.selectedNodeText = selectNode.map(item => item.text).join(',');
      this.$emit('changeOnCheck', selectNode);
      this.$emit('input', this.chkStyle === 'checkbox' ? this.valueType === 'string' ? selectNode.map(item => item.id).join(',') : selectNode.map(item => item.id) : selectNode[0].id);
    },
    /**
     *模糊搜索
     *@author chenguang
     *@date 2022-01-05
     */
    fuzzySearch () {
      if (this.searchValue !== '') {
        const nodes = this.ztreeObj.transformToArray(this.ztreeObj.getNodes()); // 获取所有节点
        const matchNodes = nodes.filter(item => item.text.indexOf(this.searchValue) !== -1); // 模糊匹配节点
        const matchNodesSet = new Set(matchNodes);
        for (const node of matchNodes) {
          const parentArr = node.getPath(); // 获取所有父节点
          for (const parent of parentArr) { // 放到集合中
            matchNodesSet.add(parent);
          }
          if (node.isParent) { // 当前节点是父节点
            this.recursionChildren(node.children, matchNodesSet);
          }
        }
        const hideNodes = nodes.filter(item => !matchNodesSet.has(item));
        this.hideNodes = hideNodes;
        this.ztreeObj.hideNodes(hideNodes);
      }
    },
    /**
     *模糊搜索匹配后，循环加入子节点
     *@author chenguang
     *@date 2022-01-06
     */
    recursionChildren (children, set) {
      for (const child of children) {
        set.add(child);
        if (child.isParent) {
          this.recursionChildren(child.children, set);
        }
      }
    },
    /**
     *重置搜索(展示原本那棵树)
     *@author chenguang
     *@date 2022-01-06
     */
    fuzzySearchReset () {
      this.ztreeObj.showNodes(this.hideNodes);
      this.hideNodes = [];
      this.searchValue = '';
    },
    /**
     *初始化后设置节点勾选
     *@author chenguang
     *@date 2022-01-06
     */
    setChecked () {
      const nodes = this.ztreeObj.transformToArray(this.ztreeObj.getNodes());
      if (this.value) {
        let arr = [];
        if (typeof (this.value) === 'string') {
          arr = this.value.split(',');
        } else if (this.value instanceof Array) {
          arr = this.value;
        }
        nodes.forEach(node => {
          if (arr.includes(node.id)) {
            this.ztreeObj.checkNode(node, true, false, false);
          }
        });
      }
      this.onCheck();
    },
    /**
     *隐藏弹出框后触发(重置)
     *@author chenguang
     *@date 2022-01-06
     */
    leaveFn () {
      this.fuzzySearchReset();
    }
  },
  watch: {
    treeData: {
      handler (val, oldValue) {
        if (val && val.length !== 0) {
          this.nodes = val;
          setTimeout(() => {
            this.setChecked();
          }, 1000);
        }
      },
      immediate: true
    }
  }
};
</script>

<style lang="scss" scoped>
.select-tree-box {
  .select-tree-wrapper {
    max-height: 400px;
    overflow: scroll;
  }
}
</style>
