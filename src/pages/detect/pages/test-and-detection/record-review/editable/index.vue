<template>
  <div class="t-layout">
    <div class="t-layout--auto">
      <el-form
        ref="elForm"
        class="t-form-editable"
        :model="formData"
        :rules="rules"
        label-position="right"
        label-width="140px"
        size="small"
      >
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="项目名称：" prop="projectName">
              <el-input
                v-model="formData.projectName"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="任务名称：" prop="taskRegisterName">
              <el-input
                v-model="formData.taskRegisterName"
                disabled
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="记录表：" prop="recordChartConfigId">
              <el-select
                v-model="formData.recordChartConfigId"
                :disabled="disabled"
                filterable
                @change="handleRecordChartChange"
              >
                <el-option
                 v-for="record in recordChartConfigList"
                 :label="fullTableName(record)"
                 :value="record.id"
                 :key="record.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="使用的表编号：" prop="recordCode">
              <el-select
                v-model="formData.recordCode"
                maxlength="20"
                :disabled="disabled || recordCodeList.length === 0"
              >
                <el-option
                  v-for="code in recordCodeList"
                  :key="code"
                  :label="code"
                  :value="code"
                />
              </el-select>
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
import { validateRequired } from '@/common/js/shared';
import api from '@/api/test-and-detection/record-review';

export default {
  name: 'Editable',
  props: {
    params: {
      type: Object,
      default: () => ({})
    },
    taskRegisterId: {
      type: String,
      default: ''
    }
  },
  data () {
    return {
      disabled: false,
      formData: {},
      recordChartConfigList: [],
      recordCodeList: []
    };
  },
  computed: {
    isAddAction ({ params, $ActionTypes }) {
      return params && params.action === $ActionTypes.ADD;
    },
    rules () {
      return {
        projectName: [validateRequired()],
        taskRegisterName: [validateRequired()],
        recordCode: [validateRequired()],
        recordChartConfigId: [validateRequired()]
      };
    }
  },
  methods: {
    init ({ action, record } = {}) {
      const { $ActionTypes } = this;

      switch (action) {
        case $ActionTypes.SHOW:
          this.doShow(record);
          break;
        case $ActionTypes.ADD:
          this.doAdd(record);
          break;
        case $ActionTypes.EDIT:
          this.doEdit(record);
          break;
      }
    },
    fmtResult (result) {
      const { entity, recordChartConfigList } = result;

      this.formData = entity;
      this.recordChartConfigList = recordChartConfigList;
      if (this.formData.recordChartConfigId) this.handleRecordChartChange(this.formData.recordChartConfigId, false);
    },
    fmtRequest (formData) {
      return {
        ...formData
      };
    },
    async doShow ({ id }) {
      try {
        const { data } = await api.show({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = true;
        }
      } catch (e) {}
    },
    async doAdd () {
      try {
        const { data } = await api.add({ taskRegisterId: this.taskRegisterId });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    async doEdit ({ id }) {
      try {
        const { data } = await api.edit({ id });

        if (data.code === 200) {
          this.fmtResult(data.data);
          this.disabled = false;
        }
      } catch (e) {}
    },
    doSave () {
      this.$refs.elForm.validate(async (valid) => {
        if (valid) {
          const { data } = await api.save(this.fmtRequest(this.formData));

          if (data.code === 200) {
            this.$message.success('保存成功!');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
        }
      });
    },
    handleRecordChartChange (val, reset = true) {
      if (reset) {
        this.recordCodeList = [];
        this.$set(this.formData, 'recordCode', '');
      }

      this.$nextTick(() => {
        const record = this.recordChartConfigList.find(item => item.id === val);
        this.recordCodeList = record?.tableCodeList || [];
        this.formData.tableName = record?.tableName || '';
        this.formData.template = record?.template || '';
        this.formData.fullTableName = this.fullTableName(record) || '';
      });
    },
    fullTableName (record) {
      const codeList = record.tableCodeList?.join(' ') || '';
      return record.tableName + codeList;
    }
  }
};
</script>
