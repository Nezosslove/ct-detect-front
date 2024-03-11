<template>
  <div class="t-layout">
    <h3 style="margin-bottom: 16px;">我的任务</h3>
    <div class="flex" style="margin-bottom: 10px;">
      <el-select
        class="w-full"
        v-model="searchForm.status"
        clearable
        placeholder="请选择"
        filterable
        size="small"
        @change="query"
      >
        <el-option
          v-for="item in statusList"
          :key="item.id"
          :label="item.displayName"
          :value="item.displayValue"
        />
      </el-select>
      <el-input v-model="searchForm.search" size="small" placeholder="搜索" style="margin-left: 8px;" @input="query"/>
    </div>
    <div class="t-layout--auto" style="font-size: 14px; line-height: 1.57;">
      <el-card
        v-for="task in taskRegisterList"
        class="card-box"
        :shadow="!(activeTaskRegisterID === task.id)? 'always' : 'never'"
        :key="task.id"
        @click.native="activeTaskRegisterID = task.id"
      >
        <p>任务名称：{{ task.taskRegisterName }}</p>
        <div v-if="activeTaskRegisterID === task.id">
          <p>项目名称：{{ task.projectName }}</p>
          <p>
            任务日期：{{ task.taskDateStart || "-" }} 至
            {{ task.taskDateEnd || "-" }}
          </p>
          <p>指派的检测人：{{ task.userNames }}</p>
          <p>指派的记录人：{{ task.recordUserName }}</p>
          <p>指派的复核人：{{ task.reviewUserName }}</p>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
import api from '@/api/test-and-detection/record-review';
import constant from '@/common/js/constant';
export default {
  name: 'MyTask',
  data () {
    return {
      taskRegisterList: [],
      statusList: [],
      activeTaskRegisterID: '',
      searchForm: {
        status: '0',
        search: ''
      }
    };
  },
  mounted () {
    this.init();
  },
  watch: {
    activeTaskRegisterID () {
      this.$emit('task-changed', this.activeTaskRegisterID);
    }
  },
  methods: {
    async init () {
      try {
        const { status, search } = this.searchForm;
        const { data } = await api.getTaskRegisterList({
          status,
          search: search.trim()
        });
        if (data.code === constant.responseCode.OK) {
          this.taskRegisterList = data.data.tableList || [];
          this.statusList = data.data.taskRegisterStatusList || [];

          if (this.taskRegisterList[0]) {
            this.activeTaskRegisterID = this.taskRegisterList[0].id || '';
          } else {
            this.activeTaskRegisterID = '';
          }
        }
      } catch (e) {
        console.log(e);
      }
    },

    query () {
      this.init();
    }
  }
};
</script>

<style scoped lang="scss">
.card-box {
  min-width: 300px;
  margin-bottom: 20px;
  cursor: pointer;
}
</style>
