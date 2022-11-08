<template>
  <div class="t-layout">
    <div class="t-layout--basis t-mb-16">
      <el-input v-model="search" size="small" prefix-icon="el-icon-search" />
    </div>
    <div class="t-layout--auto">
      <el-tree
        ref="elTree"
        class="tree-box"
        node-key="id"
        :data="treeData"
        :props="defaultProps"
        :render-content="renderNodeContent"
        :draggable="true"
        :expand-on-click-node="false"
        highlight-current
        default-expand-all
        :filter-node-method="filterNode"
        :allow-drag="allowDrag"
        @node-click="onNodeClick"
        @node-drop="onNodeDrop"
      />
    </div>
  </div>
</template>

<script>
import controller from './controller';

export default {
  name: 'index',
  mixins: [controller]
};
</script>
