<template>
  <div style="position: relative;" > <!--v-ct-loading="show"-->
    <el-button @click="confirm">确认</el-button>
    <el-form ref="ruleForm" :model="ruleForm" :rules="rules" label-width="100px">
<!--      <el-form-item label="文件上传" prop="sessionId" style="height: 200px;">-->
<!--        <ct-uploader ref="uploader" bucket="test" accept=".png" v-model="ruleForm.sessionId" @item-upload-success="itemUploadSuccess" />-->
<!--      </el-form-item>-->
    </el-form>
    <ct-select-tree v-model="treeId" valueType="array" :tree-data="treeData" :linkCheck="true" chk-style="checkbox"/>
  </div>
</template>

<script>
import userApi from '@/api/back/user/index';
export default {
  name: 'index',
  components: {
  },
  data () {
    return {
      treeData: [],
      ruleForm: {
        userId: ''
      },
      url: 'https://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg',
      srcList: [],
      rules: {
        userId: [
          { required: true, message: '非空', trigger: 'blur' }
        ]
      },
      show: true,
      treeId: ['2c9de0817ed6e6aa017ed6e6ccaf0016', '2c9de0817ed6e6aa017ed6e6ccaf0018', '2c9de0817ed6e6aa017ed6e6ccb0001a', '2c9de0817ed6e6aa017ed6e6ccb0001c', '2c9de0817ed6e6aa017ed6e6ccb0001e', '2c9de0817ed6e6aa017ed6e6ccb10020', '2c9de0817ed6e6aa017ed6e6ccb10022', '2c9de0817ed6e6aa017ed6e6ccb10024', '2c9de0817ed6e6aa017ed6e6ccb20026', '2c9de0817ed6e6aa017ed6e6ccb20028']
      // treeId: '2c9de0817ed6e6aa017ed6e6ccaf0016,2c9de0817ed6e6aa017ed6e6ccaf0018,2c9de0817ed6e6aa017ed6e6ccb0001a,2c9de0817ed6e6aa017ed6e6ccb0001c,2c9de0817ed6e6aa017ed6e6ccb0001e,2c9de0817ed6e6aa017ed6e6ccb10020,2c9de0817ed6e6aa017ed6e6ccb10022,2c9de0817ed6e6aa017ed6e6ccb10024,2c9de0817ed6e6aa017ed6e6ccb20026,2c9de0817ed6e6aa017ed6e6ccb20028'
    };
  },
  created () {
    userApi.getUserTree({}).then(({ data }) => {
      this.treeData = data.data.list;
    });
  },
  methods: {
    confirm () {
      console.log(this.treeId);
    },
    itemUploadSuccess (item) {
      console.log(item);
    }
  }
};
</script>

<style lang="scss" scoped>
</style>
