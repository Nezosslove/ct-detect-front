<template>
  <el-tree
    ref="tree"
    class="tree-box"
    :data="treeData"
    :props="defaultProps"
    :render-content="renderNodeContent"
    :draggable="true"
    :expand-on-click-node="false"
    node-key="id"
    highlight-current
    default-expand-all
    @node-click="onNodeClick"
    @node-drop="handleNodeDropFn"
  />
</template>

<script>
import controller from './controller';

export default {
  name: 'index',
  mixins: [controller]
};
</script>
