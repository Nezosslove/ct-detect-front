<template>
  <ProxySplitter class="t-h-100">
    <template v-slot:aside>
      <TreeDept
        ref="treeDept"
        @dispatch="onDispatch"
      />
    </template>
    <Editable
      ref="treeAuth"
      :params="params"
    />
  </ProxySplitter>
</template>

<script>
import TreeDept from './tree-dept';
import Editable from './editable';

export default {
  name: 'index',
  components: {
    TreeDept,
    Editable
  },
  data () {
    return {
      params: {}
    };
  },
  methods: {
    onDispatch ({ action, record }) {
      const { $ActionTypes } = this;

      this.params = { action, record };

      switch (action) {
        case $ActionTypes.SHOW:
          this.$refs.treeAuth.init(record.id);
          break;
      }
    }
  }
};
</script>
