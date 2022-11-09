<template>
  <div>
    <ul class="apps-list">
      <li
        class="apps-list__item"
        v-for="item of appList"
        :key="item.code"
        @click="goto(item)"
      >
        <div class="apps-list__item-image">
          <img :src="item.image" />
        </div>
        <div class="apps-list__item-title">{{ item.name }}</div>
      </li>
    </ul>
  </div>
</template>

<script>
import api from '@/api/back/menu';
import storage from '@/common/js/storage';

export default {
  name: 'index',
  data () {
    return {
      appList: []
    };
  },
  mounted () {
    this.getOneMenu();
  },
  methods: {
    async getOneMenu () {
      try {
        const { data } = await api.getOneMenu();

        if (data.code === 200) {
          const { list } = data.data;
          const appList = list.map((v) => {
            if (v.icon) {
              v.image = require('./app-icons/' + v.icon + '.png');
            }
            return v;
          });

          this.appList = Object.freeze(appList);

          const codes = appList.map(v => v.code).filter(v => v);

          storage.set('sys_codes', codes.join('|'));
        }
      } catch (e) {}
    },
    goto (route) {
      const url = route.redirect ? route.redirect : route.router;

      if (url) {
        window.open(`/detect${url}?code=${route.code}`);
      } else {
        this.$message.info('该模块尚未开发');
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.apps-list {
  display: flex;
  flex-wrap: wrap;
  list-style: none;
  padding: 0;
  margin: 0;

  .apps-list__item {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 300px;
    height: 200px;
    font-size: 14px;
    color: #fff;
    background-color: #122a88;
    margin-bottom: 20px;
    border-radius: 8px;
    overflow: hidden;
    user-select: none;
    cursor: pointer;
    margin-right: 20px;
  }

  .apps-list__item-image {
    width: 56px;
    height: 56px;

    img {
      display: block;
      max-width: 100%;
    }
  }

  .apps-list__item-title {
    margin-top: 16px;
  }
}
</style>
