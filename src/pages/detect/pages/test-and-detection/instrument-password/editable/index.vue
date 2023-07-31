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
          <el-col :span="12">
            <el-form-item label="设备编号" prop="code">
              <el-select
                class="w-full"
                v-model="formData.code"
                clearable
                :disabled="disabledCode"
                placeholder="请选择"
                filterable
                @change="handleCodeChange"
              >
                <el-option
                  v-for="item in codeList"
                  :key="item.id"
                  :label="item.displayName"
                  :value="item.displayValue"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="型号字典" prop="instrumentType">
              <el-select
                class="w-full"
                v-model="formData.instrumentType"
                clearable
                :disabled="disabled"
                placeholder="请选择"
                filterable
              >
                <el-option
                  v-for="item in instrumentTypeList"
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
            <el-form-item label="密码" prop="instrumentPasswordList">
              <el-table
                :data="formData.instrumentPasswordList"
                border
                size="small"
                style="width: 500px"
              >
                <el-table-column
                  label="序号"
                  type="index"
                  width="50"
                  align="center"
                />
                <el-table-column
                  v-if="!disabled"
                  prop="action"
                  label="操作"
                  width="120"
                  align="center"
                >
                  <template v-slot="{ row, $index }">
                    <el-button
                      v-if="row.isAddAction"
                      type="text"
                      @click="insertRow"
                      >新 增</el-button
                    >
                    <el-button
                      v-else
                      type="text"
                      style="color: #f56c6c"
                      @click="removeRow($index)"
                      >删 除</el-button
                    >
                  </template>
                </el-table-column>
                <el-table-column label="值" align="center">
                  <template v-slot="{ row, $index }">
                    <el-form-item
                      v-if="!row.isAddAction"
                      :prop="'instrumentPasswordList.' + $index + '.password'"
                      style="margin-bottom: 18px"
                      :rules="[
                        { required: true, message: '密码不能为空', trigger: 'blur' },
                      ]"
                    >
                      <el-input
                        v-model="row.password"
                        maxlength="20"
                        :disabled="disabled"
                      />
                    </el-form-item>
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
import { validateRequired } from '@/common/js/shared';

export default {
  name: 'editable',
  data () {
    // const validatePass = (rule, value, callback) => {
    //   if (value.length === 1) {
    //     callback(new Error('请输入密码'));
    //   } else {
    //     callback();
    //   }
    // };
    return {
      loading: false,
      disabled: false,
      initialization: false,
      formData: {},
      codeList: [],
      instrumentTypeList: [],
      instrumentPasswordList: [],
      // validatePass

      removeIds: []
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
      return {
        code: [validateRequired()],
        instrumentType: [validateRequired()]
        // instrumentPasswordList: [{ required: true, validator: this.validatePass }]
      };
    },
    disabledCode () {
      // 编辑时设备编号不可编辑
      return this.disabled || this.params.action === 'edit';
    }
  },
  methods: {
    init ({ action, record }) {
      this.disabled = action === 'show';
      this.fetchDetail(action, record);
    },

    _fmtData (data) {
      const { codeList, instrumentTypeList, entity } = data;
      const { instrumentPasswordList } = entity;

      this.codeList = Object.freeze(codeList);
      this.instrumentTypeList = Object.freeze(instrumentTypeList);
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

      this.$refs.elForm.validate(async (valid) => {
        if (valid) {
          await this.removeRow(this.instrumentPasswordList.length - 1);
          const { data } = await InstrumentPasswordAPI.save({ ...this.formData, removeIds: this.removeIds });

          if (data.code === 200) {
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
    async removeRow (index) {
      if (this.instrumentPasswordList[index].id) {
        // this.$confirm('此操作将永久删除该密码, 是否继续?', '提示', {
        //   confirmButtonText: '确定',
        //   cancelButtonText: '取消',
        //   type: 'warning'
        // }).then(async () => {
        //   await this.removePassApi(this.instrumentPasswordList[index].id);
        //   this.instrumentPasswordList.splice(index, 1);
        // }).catch((e) => {});
        this.removeIds.push(this.instrumentPasswordList[index].id);
        this.instrumentPasswordList.splice(index, 1);
      } else {
        this.instrumentPasswordList.splice(index, 1);
      }
    },

    async removePassApi (id) {
      const { data } = await InstrumentPasswordAPI.removePassword({ id });
      if (data.code === 200) {
        this.$message.success('删除成功!');
      } else {
        this.$message.error(data.msg);
      }
    },

    handleCodeChange (val) {
      const type = this.codeList.find(code => code.displayValue === val).type;
      this.$set(this.formData, 'instrumentType', type ?? '');
    }
  }
};
</script>
