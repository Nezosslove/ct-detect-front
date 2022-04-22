<template>
  <div class="container" v-loading="loading">
    <div class="form-container">
      <el-form
        ref="ctForm"
        :model="formData"
        :rules="rules"
        label-width="150px"
        size="small"
      >
        <el-row type="flex" class="row-bg" :gutter="20">
          <el-col :span="12">
            <el-form-item label="编码：" prop="code">
              <el-input class="form-input" v-model="formData.code"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名称：" prop="name">
              <el-input class="form-input" v-model="formData.name"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" class="row-bg" :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否有效：" prop="effectiveFlag">
              <el-radio-group v-model="formData.effectiveFlag">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="菜单类型：" prop="type">
              <el-radio-group v-model="formData.type" @change="typeChangeFn">
                <el-radio label="1">系统</el-radio>
                <el-radio label="0">菜单</el-radio>
                <el-radio label="2">url</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" class="row-bg" :gutter="20">
          <el-col :span="12">
            <el-form-item class="btn-select-form-item" label="权限操作按钮：" prop="operateBtns">
              <btnSelect
                v-model="formData.operateBtns"
                :dictionary-list="dictionaryBtnsList"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="图标：" prop="icon">
              <el-input class="form-input" v-model="formData.icon"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row class="row-bg">
          <el-col>
            <el-form-item label="url/router：" prop="router">
              <el-input class="form-input" v-model="formData.router"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" class="row-bg">
          <el-col :span="24">
            <el-form-item label="组件：" prop="component">
              <el-input class="form-input" v-model="formData.component"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" class="row-bg">
          <el-col :span="24">
            <el-form-item label="重定向：" prop="redirect">
              <el-input class="form-input" v-model="formData.redirect"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row type="flex" class="row-bg">
          <el-col :span="24">
            <el-form-item label="备注：" prop="memo">
              <el-input
                  type="textarea"
                  :rows="5"
                  v-model="formData.memo">
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="btn">
      <el-button size="small" type="primary" @click="saveFn">保存</el-button>
    </div>
  </div>
</template>

<script>
import menuApi from '@/api/back/menu';
import btnSelect from './btnSelect';
export default {
  name: 'list',
  components: {
    btnSelect
  },
  data () {
    return {
      loading: false,
      formData: {
        id: '',
        delFlag: '',
        sortOrder: 0,
        name: '',
        redirect: '',
        code: '',
        component: '',
        router: '',
        icon: '',
        memo: '',
        effectiveFlag: '1',
        type: '0',
        operateBtns: [],
        createDate: '',
        updateDate: '',
        keepalived: '0',
        parentId: '',
        parentIds: ''
      },
      type: '',
      dictionaryBtnsList: {},
      rules: {
        code: [
          { required: true, message: '请输入菜单编码!', trigger: 'blur' }
        ],
        name: [
          { required: true, message: '请输入菜单名称!', trigger: 'blur' }
        ]
      },
      params: {}
    };
  },
  methods: {
    /**
     * @Description 获取表单数据
     * @author wangkangzhang
     * @date 2021/6/16
    */
    async getFormData (item) {
      this.loading = true;
      this.dictionaryBtnsList = {};
      this.$refs.ctForm.resetFields();
      this.type = item.type;
      this.params = item.params;
      let params = {};
      // 编辑
      if (this.type === 'edit') {
        params = {
          id: this.params.treeNodeId
        };
      } else {
        // 新增
        params = {
          parentId: this.params.parentId,
          parentIds: this.params.parentIds
        };
      }
      const { data } = await menuApi[item.type](params, true);
      if (data.code === this.$constant.responseCode.OK) {
        this.setBtns(data);
        data.data.entity.operateBtns = data.data.entity.operateBtns ? data.data.entity.operateBtns.split(',') : [];
        this.formData = data.data.entity;
        if (this.type === 'add') {
          this.$set(this.formData, 'parentId', this.params.parentId);
          this.$set(this.formData, 'parentIds', this.params.parentIds);
        }
        this.setRules(this.formData.type); // 设置校验规则
        this.dictionaryBtnsList = data.data.dictionaryList;
        console.log(this.dictionaryBtnsList);
        this.loading = false;
      }
    },
    /**
     *菜单保存
     *@author chenguang
     *@date 2021-07-06
     */
    async saveFn () {
      try {
        this.$refs.ctForm.validate(async (valid) => {
          if (valid) {
            this.loading = true;
            const obj = Object.assign({}, this.formData, { operateBtns: this.formData.operateBtns.join(',') });
            const { data } = await menuApi.save(obj);
            if (data.code === this.$constant.responseCode.OK) {
              this.$message({
                message: '操作成功！',
                type: 'success'
              });
              this.$emit('refreshTree', {});
              this.loading = false;
            }
          } else {
            return false;
          }
        });
      } catch (e) {
        console.log(e);
      }
    },
    /**
     *菜单类型改变
     *@author chenguang
     *@date 2021-11-10
     */
    typeChangeFn (val) {
      this.setRules(val);
    },
    /**
     *通过菜单类型设置表单校验规则
     *@author chenguang
     *@date 2021-11-10
     */
    setRules (val) {
      if (val === '1' || val === '0') { // 系统 或 菜单
        this.rules = {
          code: [
            { required: true, message: '请输入菜单编码!', trigger: 'blur' },
            { validator: this.menuCodeValidator, trigger: 'blur', transform: this.menuCodeValidateTransform }
          ],
          name: [
            { required: true, message: '请输入菜单名称!', trigger: 'blur' }
          ]
        };
        this.$refs.ctForm.validateField('code');
      } else { // url
        this.rules = {
          code: [
            { required: true, message: '请输入菜单编码!', trigger: 'blur' }
          ],
          name: [
            { required: true, message: '请输入菜单名称!', trigger: 'blur' }
          ]
        };
      }
    },
    /**
     *菜单编码唯一性校验数据转换
     *@author chenguang
     *@date 2021-11-10
     */
    menuCodeValidateTransform (val) {
      return { code: val, id: this.formData.id };
    },
    /**
     *菜单编码唯一性校验
     *@author chenguang
     *@date 2021-11-10
     */
    menuCodeValidator (rule, value, callback) {
      const tip = this.formData.type === '0' ? '该菜单编码已存在' : '该系统编码已存在';
      // 新增的情况下value中的id为undefind
      const obj = (value.id === undefined || value.id === '') ? { code: value.code, type: this.formData.type } : { code: value.code, id: value.id, type: this.formData.type };
      menuApi.validateMenuCode(obj).then(({ data }) => {
        if (data.code === 200) {
          if (data.data) {
            // eslint-disable-next-line standard/no-callback-literal
            callback();
          } else {
            // eslint-disable-next-line standard/no-callback-literal
            callback(tip);
          }
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
  .container {
    height: 100%;
    box-sizing: border-box;
    position: relative;
    .form-container {
      width: 100%;
      height: calc(100% - 60px);
      overflow-y: auto;
      overflow-x: hidden;
      /*height: 500px;*/
      .el-select {
        width: 100%;
      }
      .el-checkbox {
        margin-left: 0;
      }
    }
    .btn {
      margin-bottom: 5px;
      width: 100%;
      height: 40px;
      line-height: 40px;
      padding: 5px 0;
      text-align: center;
      position: absolute;
      bottom: 0;
      border-radius: 5px;
      border-top: 1px solid #f1f1f1;
    }
  }
  .btn-select-form-item {
    ::v-deep .el-form-item__content {
      border: 1px solid #DCDFE6;
      border-radius: 4px;
      padding: 0px 8px;
    }
  }
</style>
