<template>
  <section class="t-layout-inline t-h-100">
    <div class="t-layout--basis t-w-20 t-pr-16 t-bd-r">
      <ul class="t-list">
        <li
          v-for="item of modularDictList"
          :key="item.displayValue"
          :class="{ 'is-active': item.displayValue === activeValue }"
          @click="showModular(item.displayValue)"
        >
          {{ item.displayName }}
        </li>
      </ul>
    </div>
    <div class="t-layout--auto t-pl-16">
      <ListEntry
        ref="listEntry"
        :actionButtons="actionButtons"
        :modular="activeValue"
        @dispatch="onDispatch"
      />
    </div>
    <ct-dialog
      :title="dialogTitle"
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      width="70%"
      height="70%"
    >
      <Editable :params="params" />
    </ct-dialog>
  </section>
</template>

<script>
import ListEntry from './list-entry';
import Editable from './editable';
import dictAPI from '@/api/back/dict';
import fileManageAPI from '@/api/back/file-manage';

export default {
  name: 'index',
  components: {
    ListEntry,
    Editable
  },
  data () {
    return {
      params: {},
      dialogTitle: '',
      showDialog: false,
      modularDictList: [],
      activeValue: '',
      actionButtons: []
    };
  },
  created () {
    this.getModularDict();
  },
  methods: {
    onDispatch ({ action, record }) {
      const { $ActionTypes } = this;

      this.params = { action, record };

      switch (action) {
        case $ActionTypes.ADD:
          this.dialogTitle = '新增';
          this.showDialog = true;
          break;
        case $ActionTypes.SHOW:
          this.dialogTitle = '查看';
          this.showDialog = true;
          break;
        case $ActionTypes.EDIT:
          this.dialogTitle = '编辑';
          this.showDialog = true;
          break;
      }
    },
    async getModularDict () {
      try {
        const { data } = await dictAPI.list({
          pageNum: 1,
          pageSize: 20,
          value: 'modular'
        });

        if (data.code === 200) {
          const { tableList } = data.data;

          this.modularDictList = Object.freeze(tableList);

          if (tableList[0]) {
            this.$nextTick(() => {
              this.showModular(tableList[0].displayValue);
            });
          }
        }
      } catch (e) {}
    },
    async showModular (value) {
      if (this.activeValue === value) return;

      this.activeValue = value;

      try {
        const { data } = await fileManageAPI.listJsonBackByModular({
          modular: value
        });

        if (data.code === 200) {
          const { entity, operateBtn } = data.data;

          this.actionButtons = Object.freeze(operateBtn);
          this.$refs.listEntry.init({ sessionId: entity.sessionId });
        }
      } catch (e) {}
    }
  }
};
</script>
