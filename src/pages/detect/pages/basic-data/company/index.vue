<template>
  <div class="t-layout">
    <Detail ref="detail" @dispatch="onDispatch" />
    <ct-dialog
      title="编辑"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      width="80%"
      height="80%"
    >
      <Editable @after-save="afterSave" />
    </ct-dialog>
  </div>
</template>

<script>
import Detail from './detail';
import Editable from './editable';

export default {
  name: 'index',
  components: {
    Detail,
    Editable
  },
  data () {
    return {
      showDialog: false
    };
  },
  methods: {
    onDispatch () {
      this.showDialog = true;
    },
    afterSave () {
      this.showDialog = false;
      this.$refs.detail.init();
    }
  }
};
</script>

<style scoped>

</style>
