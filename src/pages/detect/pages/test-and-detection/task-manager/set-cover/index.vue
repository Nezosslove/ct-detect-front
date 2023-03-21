<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <el-form
        ref="elForm"
        class="t-form-editable"
        :model="formData"
        :rules="rules"
        label-position="left"
        label-width="124px"
        size="small"
      >
        <div class="form-header">
          <h4>以下内容可以不填。如果没有填写，则导出封面的时候使用系统默认的取值。</h4>
        </div>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="工程名称：" prop="projectId">
              <el-input
                v-model="formData.projectName"
                placeholder="如果没有填写，则导出的封面默认使用任务名称作为工程名称"
                maxlength="100"
                :disabled="disabled"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="委托单位：" prop="taskRegisterName">
              <el-input
                v-model="formData.trustDept"
                placeholder="如果没有填写，则导出的封面默认使用【项目管理】的委托单位"
                maxlength="100"
                :disabled="disabled"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="检测时间：" prop="isBridgeDetect">
              <el-input
                v-model="formData.detectDate"
                placeholder="如果没有填写，则导出的封面默认取该任务所有记录表的记录日期"
                maxlength="100"
                :disabled="disabled"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="记录页数：" prop="taskDate">
              <el-input
                v-model="formData.pages"
                placeholder="如果没有填写，则导出的封面默认取该任务所有记录表的正常状态的页数+1页（封面）"
                maxlength="100"
                :disabled="disabled"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <div class="form-header">
          <h4>以下内容需要填写。如果没有填写，则导出封面的时候该项内容为空。</h4>
        </div>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="检测内容：" prop="projectId">
              <el-input
                v-model="formData.detectContent"
                maxlength="100"
                :disabled="disabled"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="报告名称及编号：" prop="taskRegisterName">
              <el-input
                v-model="formData.reportName"
                maxlength="100"
                :disabled="disabled"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="24">
            <el-form-item label="电子记录：" prop="isBridgeDetect">
              <el-input
                v-model="formData.electronicRecord"
                maxlength="100"
                :disabled="disabled"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="t-layout--basis t-dialog-footer" v-if="!disabled">
      <ProxyButton
        :code="$ActionTypes.SAVE"
        :show-icon="false"
        type="primary"
        @click="doSave"
      />
    </div>
  </div>
</template>

<script>
import api from '@/api/test-and-detection/origin-record-export';

export default {
  name: 'SetCover',
  data () {
    return {
      formData: {
        projectName: '',
        trustDept: '',
        detectDate: '',
        pages: '',
        detectContent: '',
        reportName: '',
        electronicRecord: ''
      },
      disabled: false
    };
  },
  props: {
    params: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    rules () {
      return {};
    }
  },
  async created () {
    this.init(this.params);
  },
  methods: {
    init ({ action, record } = {}) {
      // const { $ActionTypes } = this;
      this.doEdit(record);
      // switch (action) {
      //   case $ActionTypes.EDIT:
      //     this.doEdit(record);
      //     break;
      // }
    },
    fmtResult (result, { taskRegisterId }) {
      const { entity } = result;

      this.formData = Object.assign({ taskRegisterId }, entity);
    },
    async doEdit ({ id }) {
      try {
        const { data } = await api.edit({ taskRegisterId: id });

        if (data.code === 200) {
          this.fmtResult(data.data, { taskRegisterId: id });
          this.disabled = false;
        }
      } catch (e) {}
    },
    doSave () {
      this.$refs.elForm.validate(async valid => {
        if (valid) {
          const { data } = await api.save(this.formData);

          if (data.code === 200) {
            this.$message.success('保存成功!');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
        }
      });
    }
  }
};
</script>

<style scoped lang="scss">
  .form-header {
    padding: 0 16px;
    margin-bottom: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: mix(#122a88, #fff, 15%);;
  }
</style>
