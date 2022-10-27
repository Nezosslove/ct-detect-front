<template>
  <div class="t-layout">
    <div class="t-layout--basis">
      <el-steps class="el-steps-custom t-pt-16" :active="currentStep" align-center>
        <el-step title="基本信息"></el-step>
        <el-step title="功能授权"></el-step>
        <el-step title="关联用户"></el-step>
      </el-steps>
    </div>
    <div class="t-layout--auto" style="overflow: auto;">
      <el-form
        ref="elForm"
        class="t-form-editable"
        :model="formData"
        :rules="rules"
        label-position="right"
        label-width="140px"
        size="small"
      >
        <el-row v-show="currentStep === 1">
          <el-col :span="12">
            <el-form-item label="角色名称：" prop="name">
              <el-input v-model="formData.name" :disabled="disabled" maxlength="50"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row v-show="currentStep === 2">
          <el-col :span="24">
            <ProxyTree
              ref="proxyTree"
              :setting="setting"
              :dataSource="dataSource"
              :checkable="true"
              :disabled="disabled"
              multiple
              @change="onChange"
              @register="onRegister"
            />
          </el-col>
        </el-row>
        <el-row v-if="currentStep === 3" class="user">
          <ProxyButton @click="openAssociatedUsersDialog" v-if="!disabled" style="margin-bottom: 24px;">添加关联用户</ProxyButton>
          <div class="list-user">
            <div
              class="list-user-item"
              v-for="(item, index) of selectedUserList"
              :key="item.id"
            >
              <span>{{ item.username }}({{ item.phone }})</span>
              <i class="el-icon-delete" @click.stop="onUserDelete(item, index)" v-if="!disabled"></i>
            </div>
          </div>
        </el-row>
      </el-form>
    </div>
    <ct-dialog
      title="添加关联用户"
      :visible.sync="showAssociatedUsersDialog"
      :close-on-click-modal="false"
      width="70%"
      height="70%"
    >
      <div class="t-layout associated-users-selector">
        <header class="t-layout--basis">
          <el-checkbox :indeterminate="isIndeterminate" v-model="checkAll" @change="onCheckAllChange">
            <span>全选</span>
            <el-input
              v-model="search"
              prefix-icon="el-icon-search"
              size="small"
              placeholder="姓名或手机号搜索"
            />
          </el-checkbox>
        </header>
        <div class="t-layout--auto">
          <el-checkbox-group v-model="userIds" @change="onCheckUserChange">
            <el-checkbox
              v-for="item of usersFilter"
              :label="item.id"
              :key="item.id"
            >
              <span>{{ item.username }}</span>
              <span>{{ item.phone }}</span>
            </el-checkbox>
          </el-checkbox-group>
        </div>
        <footer class="t-layout--basis t-pb-16 t-pt-16">
          <span class="selected-result">选中：{{ userIds.length }}人</span>
          <ProxyButton type="primary" @click="onSure">确 定</ProxyButton>
        </footer>
      </div>
    </ct-dialog>
    <div class="t-layout--basis t-dialog-footer">
      <ProxyButton v-show="enableCancelButton" @click="onCancel">取 消</ProxyButton>
      <ProxyButton v-show="enablePrevButton" @click="onPrev">上一步</ProxyButton>
      <ProxyButton v-show="enableNextButton" type="primary" @click="onNext">下一步</ProxyButton>
      <ProxyButton v-if="enableSaveButton" type="primary" @click="doSave">保 存</ProxyButton>
    </div>
  </div>
</template>

<script>
import controller from './controller';

export default {
  name: 'index',
  mixins: [controller]
};
</script>

<style lang="scss" scoped>
.list-user {
  display: flex;
  flex-wrap: wrap;

  .list-user-item {
    flex: 0 0 25%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 24px;
    font-size: 14px;
    background-color: #f5f5f5;
    box-sizing: border-box;
    border-radius: 2px;
    margin: 0 16px 16px;

    .el-icon-delete {
      color: #FF2E2E;
      cursor: pointer;
    }
  }
}
</style>

<style lang="scss">
.associated-users-selector {
  .el-checkbox {
    width: 100%;
    display: flex;
    align-items: center;
    margin-bottom: 8px;

    .el-checkbox__label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin: 4px 0;
      width: calc(100% - 30px);
      color: #8e8e8e;

      .el-input {
        width: 160px;

        .el-input__inner {
          border-radius: 20px;
        }
      }

      span {
        &:last-child {
          margin-right: 42px;
        }
      }
    }
  }

  footer {
    display: flex;
    justify-content: center;
    align-content: center;
    position: relative;

    .selected-result {
      position: absolute;
      top: 50%;
      left: 0;
      transform: translateY(-50%);
    }
  }
}
</style>
