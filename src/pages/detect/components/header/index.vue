<template>
  <div class="header-wrapper">
    <div class="title-wrapper">
      <div class="logo-wrapper"></div>
      <span class="title-box">{{systemTitle}}</span>
    </div>
    <div class="header-toolbox">
      <div class="toolbox-container">
        <div class="date-box">{{timeFn}}</div>
        <div class="user-avator">
          <el-avatar :src="`/static/avatar/${personalMsg.avatar}`"></el-avatar>
        </div>
        <div class="user-msg-box">
            <div class="user-msg">{{personalMsg.username}}</div>
            <div class="user-msg company">{{personalMsg.loginName}}</div>
        </div>
        <div class="logout-box" @click="logoutFn">
          <svg-icon fill="#ffffff" :size=30 icon-class="logout"></svg-icon>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import avator from './images/navigation_avatar.png';
import userApi from '@/api/back/user';
export default {
  name: 'index',
  data () {
    return {
      circleUrl: avator
    };
  },
  computed: {
    ...mapGetters([
      'systemTitle',
      'personalMsg'
    ]),
    // 计算今天的日期
    timeFn () {
      const time = new Date();
      const years = time.getFullYear();
      let month = time.getMonth() + 1;
      let date = time.getDate();
      if (month < 10) {
        month = '0' + month;
      }
      if (date < 10) {
        date = '0' + date;
      }
      return years + '-' + month + '-' + date;
    }
  },
  methods: {
    logoutFn () {
      userApi.logout({}).then(({ data }) => {
        if (data.code === this.$constant.responseCode.OK) {
          window.open('/login/', '_self');
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
@import "~@/pages/detect/css/variables.scss";
.header-wrapper {
  display: grid;
  height: 100%;
  grid-template-columns: repeat(12, 1fr);
  grid-template-rows: repeat(5, 1fr);
  grid-column-gap: 16px;
  padding: 0px 16px;
  background-image: url("./images/navigation_background.png");
}
.title-wrapper {
  grid-area: 2/1/span 3/ span 6;
}
.header-toolbox {
  grid-area: 2/9/span 3/ span 4;
}
.logo-wrapper {
  margin-right: 16px;
  float: left;
  width: 60px;
  height: 60px;
  background-image: url("./images/logo_icon.png");
  background-size: 100% 100%;
}
.title-box {
  font-size: 30px;
  font-weight: bold;
  color: white;
  line-height: 60px;
}
.toolbox-container {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  grid-template-rows: 60px;
  grid-column-gap: 8px;
}
.date-box {
  color: white;
  grid-area: 1/3/span 1/ span 3;
  font-weight: bold;
  line-height: 60px;
}
.user-avator {
  grid-area: 1/6/span 1/ span 1;
}
.user-msg-box {
  grid-area: 1/7/span 1/ span 5;
  margin: 12px 0px;
  .user-msg {
    font-weight: bold;
    color: white;
  }
  .company {
    overflow: hidden;/*超出部分隐藏*/
    white-space: nowrap;/*不换行*/
    text-overflow:ellipsis;/*超出部分文字以...显示*/
  }
}
.logout-box {
  transition: background-color ease-in-out .3s;
  grid-area: 1/12/span 1/ span 1;
  text-align: center;
  margin: 15px 0;
  border-radius: 25%;
}
.logout-box:hover {
  cursor: pointer;
  background-color: #317ae2;
}
::v-deep .el-avatar {
  margin: 10px 0px;
}
</style>
