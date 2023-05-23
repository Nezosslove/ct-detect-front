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
        <el-row type="flex" justify="center">
          <el-col :span="14">
            <el-form-item label="beanName名称" prop="beanName">
              <el-select class="w-full" v-model="formData.beanName" clearable :disabled="disabled" placeholder="请选择">
                <el-option
                  v-for="item in beanNameList"
                  :key="item.displayValue"
                  :label="item.displayName"
                  :value="item.displayValue"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="center">
          <el-col :span="14">
            <el-form-item label="cronExpression表达式" prop="cronExpression">
              <el-input v-model="formData.cronExpression" :disabled="disabled" maxlength="255" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="center">
          <el-col :span="14">
            <el-form-item label="params" prop="params">
              <el-input v-model="formData.params" :disabled="disabled" maxlength="255" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="center">
          <el-col :span="14">
            <el-form-item label="remark" prop="remark">
              <el-input v-model="formData.remark" type="textarea" :rows="4" :disabled="disabled" maxlength="255" />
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
import ScheduledTaskSettingAPI from '@/api/back/scheduledTaskSetting';

export default {
  name: 'PageDetail',
  data () {
    return {
      loading: false,
      disabled: false,
      initialization: false,
      formData: {},
      beanNameList: []
    };
  },
  computed: {
    rules () {
      return {
        beanName: [
          { required: true, message: '请输入beanName名称!', trigger: 'change' }
        ],
        cronExpression: [
          { required: true, message: '请输入cronExpression表达式!', trigger: 'blur' },
          {
            validator: (rule, value, callback) => {
              if (value && value.split(' ').length !== 6) {
                callback(new Error('cron表达式错误'));
              } else {
                callback();
              }
            },
            trigger: 'blur'
          }
        ]
      };
    }
  },
  methods: {
    init (command, data) {
      this.disabled = command === 'show';
      this.fetchDetail(command, data);
    },

    _fmtData (data) {
      const { beanNameList, entity } = data;

      this.beanNameList = Object.freeze(beanNameList);
      this.formData = entity;

      if (!this.disabled) {
        this.initialization = true;
      }
    },

    async fetchDetail (command, params) {
      try {
        const { data } = await ScheduledTaskSettingAPI[command](params);

        if (data.code === 200) {
          this._fmtData(data.data);
        }
      } catch (e) {}
    },

    back () {
      this.$emit('back');
    },

    save () {
      this.loading = true;

      this.$refs.elForm.validate(async valid => {
        if (valid) {
          const { data } = await ScheduledTaskSettingAPI.save(this.formData);

          if (data.code === 201) {
            this.$message.success('保存成功');
            this.$emit('after-save');
          } else {
            this.$message.error(data.msg);
          }
          this.loading = false;
        } else {
          this.loading = false;
        }
      });
    }
  }
};
</script>
