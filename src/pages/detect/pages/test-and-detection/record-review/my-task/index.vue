<template>
  <div class="t-layout">
    <h3>我的任务</h3>
    <div class="t-layout--auto">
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
      activeTaskRegisterID: ''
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
        const { data } = await api.getTaskRegisterList();
        if (data.code === constant.responseCode.OK) {
          this.taskRegisterList = data.data.tableList || [];
          this.activeTaskRegisterID = this.taskRegisterList[0].id || '';
        }
      } catch (e) {
        console.log(e);
      }
    }
  }
};
</script>

<style scoped lang="scss">
.card-box {
  width: 300px;
  margin-bottom: 20px;
  cursor: pointer;
}
</style>
