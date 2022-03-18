<template>
  <div class="permissionConfig-container" v-loading="loading">
    <top-tool-bar style="padding: 0 16px 16px;">
      <el-button v-if="operateBtns.includes('save')" class="btn-save" @click="saveFn">保存</el-button>
    </top-tool-bar>
    <div class="permission-collapse" :style="{ height: permissionHelght + 'px' }">
        <el-collapse v-model="activeCollapse" accordion>
          <el-collapse-item class="system-item" v-for="item in nodes" :key="item.id" :name="item.id">
            <template slot="title">
              <div class="system-title-box">
                <el-checkbox v-model="item.checked" @change="comfirmCheck(item)"><span class="system-item-title">{{item.text}}</span></el-checkbox>
              </div>
            </template>
            <permission-item v-for="subItem in item.children" :key="subItem.id" :item="subItem" @subItemComfirmChange="subItemComfirmChange"/>
          </el-collapse-item>
        </el-collapse>
    </div>
  </div>
</template>

<script>
import topToolBar from '@/pages/detect/components/topToolBar';
import permissionApi from '@/api/back/permission/index';
import permissionItem from './permissionItem';
export default {
  name: 'permissionConfig',
  components: {
    permissionItem,
    topToolBar
  },
  data () {
    return {
      loading: false,
      roleId: '',
      nodes: [],
      selectNodes: [],
      activeCollapse: '',
      permissionHelght: 1
    };
  },
  mounted () {
    /**
     *无法准确定位滚动区父元素的高度，只能通过js计算其父元素的高度再一步步减下来
     */
    this.permissionHelght = document.getElementsByClassName('permissionPanel').item(0).offsetHeight - 40 - 2 - 15 - 50;
  },
  methods: {
    async saveFn () {
      this.selectNodes = [];
      this.getCheckedNodes(this.nodes);
      const permitList = this.selectNodes.map(item => {
        return { id: item.id, type: item.type, url: item.actionUrl };
      });
      const { data } = await permissionApi.save({ roleId: this.roleId, list: permitList });
      if (data.code === this.$constant.responseCode.OK) {
        this.$message({
          type: 'success',
          message: '保存成功'
        });
      }
    },
    getCheckedNodes (nodes) {
      for (const item of nodes) {
        if (item.checked) {
          this.selectNodes.push(item);
        }
        if (item.children.length !== 0) {
          this.getCheckedNodes(item.children);
        }
      }
    },
    /**
     *获取权限数据
     *@author chenguang
     *@date 2021-07-14
     */
    async getData (roleId) {
      this.loading = true;
      this.roleId = roleId;
      const { data } = await permissionApi.getTree({ roleId: roleId }, true);
      if (data.code === this.$constant.responseCode.OK) {
        this.setBtns(data);
        this.nodes = data.data.list;
        this.activeCollapse = this.nodes[0].id;
      }
      this.loading = false;
    },
    comfirmCheck (item) {
      for (const subItem of item.children) {
        subItem.checked = item.checked;
      }
    },
    subItemComfirmChange (item) {
      const parentItemArr = this.nodes.filter(node => node.id === item.parentId);
      const parentItem = parentItemArr[0];
      if (item.result) { // 子模块被选中
        parentItem.checked = true;
      } else {
        let hasSubItemChecked = false;
        for (const subItem of parentItem.children) {
          if (subItem.checked) {
            hasSubItemChecked = true;
            break;
          }
        }
        if (!hasSubItemChecked) {
          parentItem.checked = false; // 所有子选项都为false,则父选项也置为false
        }
      }
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~@/pages/detect/css/variables.scss';
.permissionConfig-container {
  display: flex;
  flex-flow: column;
  .permission-collapse {
    overflow-y: auto;
  }
}
.system-item {
  margin-left: 24px;
  background-color: $backgroundColor;
}
::v-deep .el-collapse-item__header {
  background-color: $backgroundColor;
}
::v-deep  .el-collapse-item__content {
  background-color: $backgroundColor;
}
::v-deep .el-checkbox__input {
  vertical-align: baseline;
}
.system-item-title {
  color: $mainColor;
  font-size: 24px;
  font-weight: bold;
}
.system-title-box {
  margin-bottom: 4px;
}
</style>
