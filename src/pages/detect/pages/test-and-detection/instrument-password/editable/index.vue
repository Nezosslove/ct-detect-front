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
          <el-col :span="24">
            <el-form-item label="设备编号" prop="beanName">
              <el-select class="w-full" v-model="formData.code" clearable :disabled="disabled" placeholder="请选择" filterable>
                <el-option
                  v-for="item in codeList"
                  :key="item.id"
                  :label="item.displayName"
                  :value="item.displayValue"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" justify="center">
          <el-col :span="24">
            <el-form-item label="密码" prop="cronExpression">
              <el-table
                :data="instrumentPasswordList"
                border
                size="small"
                style="width: 500px;"
              >
                <el-table-column
                  label="序号"
                  type="index"
                  width="50"
                  align="center"
                />
                <el-table-column prop="action" label="操作" width="120" align="center">
                  <template v-slot="{ row, $index }">
                    <el-button v-if="row.isAddAction" type="text" @click="insertRow">新 增</el-button>
                    <el-button v-else type="text" style="color: #f56c6c;" @click="removeRow($index)">删 除</el-button>
                  </template>
                </el-table-column>
                <el-table-column prop="password" label="值" align="center">
                  <template v-slot="{ row }">
                    <el-input v-if="!row.isAddAction" v-model="row.password" maxlength="20" :disabled="disabled"/>
                  </template>
                </el-table-column>
              </el-table>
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
import InstrumentPasswordAPI from '@/api/test-and-detection/instrument-passwaord';

export default {
  name: 'PageDetail',
  data () {
    return {
      loading: false,
      disabled: false,
      initialization: false,
      formData: {},
      codeList: [],

      instrumentPasswordList: []
    };
  },
  computed: {
    rules () {
      return {

      };
    }
  },
  methods: {
    init ({ action, record }) {
      this.disabled = action === 'show';
      this.fetchDetail(action, record);
    },

    _fmtData (data) {
      const { codeList, entity } = data;
      const { instrumentPasswordList } = entity;

      this.codeList = Object.freeze(codeList);
      this.formData = entity;
      this.instrumentPasswordList = instrumentPasswordList || [];

      const { params, $ActionTypes } = this;

      if (params.action !== $ActionTypes.SHOW) {
        this.instrumentPasswordList.push({
          password: null,
          isAddAction: true
        });
      }

      if (!this.disabled) {
        this.initialization = true;
      }
    },

    async fetchDetail (command, params) {
      try {
        const { data } = await InstrumentPasswordAPI[command](params);
        if (data.code === 200) {
          this._fmtData(data.data);
        }
      } catch (e) {}
    },

    back () {
      this.$emit('back');
    },

    doSave () {
      this.loading = true;

      this.$refs.elForm.validate(async valid => {
        if (valid) {
          const { data } = await InstrumentPasswordAPI.save(this.formData);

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
    },

    insertRow () {
      const len = this.instrumentPasswordList.length;
      this.instrumentPasswordList.splice(len - 1, 0, { password: '' });
    },
    removeRow (index) {
      this.instrumentPasswordList.splice(index, 1);
    }
  }
};
</script>
