<template>
  <div :class="!childrenTypeOfModule ? 'permission-item' : ''">
    <el-checkbox v-if="!childrenTypeOfModule" v-model="item.checked" @change="moduleComfirmCheck(item)"><i class="title-icon zlback" :class="item.iconSkin"></i><span class="module-item-title">{{item.text}}</span></el-checkbox>
    <template v-if="childrenTypeOfModule">
      <permission-item v-for="subItem in item.children" :key="subItem.id" :item="subItem" @subItemComfirmChange="subItemComfirmChange"/>
    </template>
    <template v-else>
      <div v-if="item.children.length > 0" style="border-top: 1px solid #c9d6dc;">
        <div class="btn-group-container">
      <div class="url-wrapper" v-for="urlItem in item.children" :key="urlItem.id">
          <div class="btn-wrapper">
            <el-checkbox class="url-check-box"  v-model="urlItem.checked" @change="urlComfirmCheck(urlItem)">{{urlItem.text}}</el-checkbox>
          </div>
          <div class="btn-wrapper" v-for="btnItem in urlItem.children" :key="btnItem.id">
            <el-checkbox v-model="btnItem.checked" @change="btnComfirmCheck(btnItem, urlItem)">{{btnItem.text}}</el-checkbox>
          </div>
      </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
export default {
  name: 'permissionItem',
  data () {
    return {
      subItemComfirmOperation: false,
      childrenTypeOfModule: false // 子节点类型是否为模块
    };
  },
  props: {
    item: {
      require: true,
      type: Object
    }
  },
  methods: {
    /**
     *模块选择框确认
     *@author chenguang
     *@date 2021-04-15
     */
    moduleComfirmCheck (item) {
      for (const urlItem of item.children) {
        urlItem.checked = item.checked;
        for (const btnItem of urlItem.children) {
          btnItem.checked = item.checked;
        }
      }
      this.$emit('subItemComfirmChange', { result: item.checked, parentId: item.parentId });
    },
    /**
     *url选择框确认
     *@author chenguang
     *@date 2021-04-15
     */
    urlComfirmCheck (urlItem) {
      for (const btnItem of urlItem.children) { // 子功能选择框与url的选择框保持同步
        btnItem.checked = urlItem.checked;
      }
      if (urlItem.checked) { // 选中
        if (!this.item.checked) { // 如果菜单未被选中
          this.subItemComfirmOperation = true; // 会触发watch中的item.checked，需要区分触发的操作
          this.item.checked = true; // 菜单选中状态
          this.$emit('subItemComfirmChange', { result: true, parentId: this.item.parentId });
        }
      } else {
        let hasSubItemChecked = false;
        for (const subItem of this.item.children) {
          if (subItem.checked) {
            hasSubItemChecked = true;
            break;
          }
        }
        if (!hasSubItemChecked) {
          this.item.checked = false; // 所有子选项都为false,则父选项也置为false
          this.$emit('subItemComfirmChange', { result: false, parentId: this.item.parentId });
        }
      }
    },
    /**
     *功能选择框确认
     *@author chenguang
     *@date 2021-07-20
     */
    btnComfirmCheck (btnItem, urlItem) {
      if (btnItem.checked) { // 选中
        urlItem.checked = btnItem.checked;
        if (!this.item.checked) { // 如果菜单未被选中
          this.subItemComfirmOperation = true; // 会触发watch中的item.checked，需要区分触发的操作
          this.item.checked = true; // 菜单选中状态
          this.$emit('subItemComfirmChange', { result: true, parentId: this.item.parentId });
        }
      } else {
        let hasSubItemChecked = false;
        for (const subItem of this.item.children) {
          if (subItem.checked) {
            hasSubItemChecked = true;
            break;
          }
        }
        if (!hasSubItemChecked) {
          this.item.checked = false; // 所有子选项都为false,则父选项也置为false
          this.$emit('subItemComfirmChange', { result: false, parentId: this.item.parentId });
        }
      }
    },
    /**
     *子模块的值发生改变触发此回调
     *@author chenguang
     *@date 2021-04-15
     */
    subItemComfirmChange (item) {
      if (item.result) { // 子模块被选中
        this.subItemComfirmOperation = true;
        this.item.checked = true;
        this.$emit('subItemComfirmChange', { result: true, parentId: this.item.parentId });
      } else {
        let hasSubItemChecked = false;
        for (const subItem of this.item.children) {
          if (subItem.checked) {
            hasSubItemChecked = true;
            break;
          }
        }
        if (!hasSubItemChecked) {
          this.item.checked = false; // 所有子选项都为false,则父选项也置为false
          this.$emit('subItemComfirmChange', { result: false, parentId: this.item.parentId });
        }
      }
    }
  },
  watch: {
    item: {
      handler: function (val) {
        if (val.children.length !== 0) {
          if (val.children[0].type === 'module') {
            this.childrenTypeOfModule = true;
          }
        }
      },
      immediate: true
    },
    'item.checked' (val) {
      if (this.subItemComfirmOperation) { // 如果是子节点选中触发的,则不对其他功能做任何赋值
        this.subItemComfirmOperation = false;
      } else {
        for (const urlItem of this.item.children) {
          urlItem.checked = val;
          for (const btnItem of urlItem.children) {
            btnItem.checked = val;
          }
        }
      }
    }
  }
};
</script>

<style lang="scss" scoped>
@import '~@/pages/detect/css/variables.scss';
.title-icon {
  font-size: 20px;
  color: $mainColor;
}
.permission-item {
  background-color: $backgroundColor;
  margin-left: 16px;
  margin-bottom: 12px;
  border-top: 1px solid $mainColor1;
  border-bottom: 1px solid $mainColor1;
  border-right: 1px solid $mainColor1;
  border-left: 3px solid $mainColor1;
  border-radius: 4px;
  padding: 4px;
}
.url-wrapper {
  display: block;
  border-bottom: 1px solid #c9d6dc;
  .url-check-box {
    ::v-deep.el-checkbox__label {
      font-weight: bold;
      font-size: 16px;
    }
  }
}
.btn-wrapper {
  display: inline-block;
  width: 10%;
}
.btn-group-container {
  margin: 8px 28px;
}
.module-item-title {
  font-size: 20px;
  font-weight: bold;
  color: $mainColor;
}
</style>
