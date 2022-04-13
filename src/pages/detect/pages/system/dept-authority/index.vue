<template>
  <div class="t-layout-inline t-h-100">
    <div class="t-layout-basis t-bd-r t-w-30">
      <TreeDept
        ref="treeDept"
        @dispatch="onDispatch"
      />
    </div>
    <div class="t-layout-auto t-pl-24">
      <Editable
        ref="treeAuth"
        :params="params"
      />
    </div>
  </div>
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
