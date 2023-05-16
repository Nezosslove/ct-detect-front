<template>
  <div>
    <div class="mb-24">
      <Authorized include="save" :canIAccess="actionButtons">
        <ProxyButton type="primary" @click="doSave">保 存</ProxyButton>
      </Authorized>
    </div>
    <el-form ref="elForm" :model="formData" :rules="rules" inline label-width="160px" size="small">
      <div class="el-form-item__header">母体信息总览配置项</div>
      <el-form-item label="刷新时间（秒）" prop="refresh">
        <el-input v-model="formData.refresh" />
      </el-form-item>
      <div class="el-form-item__header">实验室、外业、监测项目配置项</div>
      <el-form-item label="轮播间隔（秒）" prop="rotationInterval">
        <el-input v-model="formData.rotationInterval" />
      </el-form-item>
      <div class="el-form-item__header">动态信息提示配置项</div>
      <el-form-item label="停留时长（秒）" prop="stayLength">
        <el-input v-model="formData.stayLength" />
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import DashboardAPI from '@/api/dashboard';

export default {
  name: 'settings',
  data () {
    return {
      actionButtons: [],
      formData: {}
    };
  },
  computed: {
    rules () {
      const rule = {
        trigger: 'blur',
        required: true,
        validator: (rule, value, callback) => {
          if (!value || !/^[1-9]\d*$/.test(value)) {
            callback(new Error('请输入正整数'));
          } else {
            callback();
          }
        }
      };

      return {
        refresh: [
          { ...rule }
        ],
        rotationInterval: [
          { ...rule }
        ],
        stayLength: [
          { ...rule }
        ]
      };
    }
  },
  mounted () {
    this.init();
  },
  methods: {
    init () {
      this.doEdit();
    },

    async doEdit () {
      try {
        const { data } = await DashboardAPI.edit();

        if (data.code === 200) {
          const { entity, operateBtn } = data.data;

          this.actionButtons = Object.freeze(operateBtn || []);
          this.formData = entity;
        }
      } catch (e) {}
    },

    doSave () {
      this.$refs.elForm.validate(async valid => {
        if (valid) {
          try {
            const { data } = await DashboardAPI.save(this.formData);

            if (data.code === 200) {
              this.$message.success('保存成功');
              this.doEdit();
            }
          } catch (e) {}
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.el-form-item__header {
  height: 40px;
  line-height: 40px;
  padding: 0 16px;
  background-color: #F8F8F8;
  margin-bottom: 40px;

  &:not(:first-child) {
    margin-top: 22px;
  }
}
</style>
