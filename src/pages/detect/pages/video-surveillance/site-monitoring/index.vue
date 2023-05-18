<template>
  <div class="flex">
    <div class="shrink-0"><Player /></div>
    <div class="shrink-0" style="width: 240px;"></div>
    <div class="grow">
      <MonitoringPlanScene
        :cameras="cameras"
        imageURL="https://prd-opba.oss-cn-beijing.aliyuncs.com/sjj/1521025617709ja9m8yew5gmw3um.png?x-oss-process=image/resize,w_1780,limit_0"
      />
    </div>
  </div>
</template>

<script>
import MonitoringPlanScene from '@/components/monitoring-plan-scene';
import Player from '@/components/player';

export default {
  name: 'index',
  components: {
    MonitoringPlanScene,
    Player
  },
  data () {
    return {
      cameras: [{
        id: 1,
        name: '元下田录像机力学室',
        x: 100,
        y: 20,
        status: 1
      }, {
        id: 2,
        name: '元下田实验室材料室门口',
        x: 400,
        y: 300,
        status: 2
      }, {
        id: 3,
        name: '元下田实验室材料室门口',
        x: 800,
        y: 450,
        status: 3
      }]
    };
  },
  methods: {
    //
  }
};
</script>

<style lang="scss" scoped>

</style>
