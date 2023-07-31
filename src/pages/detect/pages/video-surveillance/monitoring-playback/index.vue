<template>
  <div class="flex" style="height: 100%; min-width: 1200px; min-height: 800px;">
    <div class="flex flex-col shrink-0" style="width: 240px;">
      <div class="shrink-0 mb-16 tree-collapse-button-group">
        <el-dropdown @command="handleExpandLevel">
          <span class="el-icon-folder"> 展开</span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item :command="1">第一级</el-dropdown-item>
            <el-dropdown-item :command="2">第二级</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
        <span class="el-icon-folder-opened ml-16" @click="onExpandAll(false)"> 收起</span>
      </div>
      <div class="grow" style="overflow: auto;">
        <el-tree
          ref="elTree"
          node-key="id"
          :data="dataSource"
          :props="defaultProps"
          default-expand-all
          :default-expanded-keys="defaultExpandedKeys"
          :expand-on-click-node="false"
          @node-click="onNodeClick"
        >
          <template v-slot="{ data }">
            <span :class="['custom-tree-node', data.disabled && 'is-disabled']" :title="data.text">{{ data.text }}</span>
          </template>
        </el-tree>
      </div>
    </div>
    <div class="grow" style="overflow: hidden; margin-left: 16px;">
      <Player ref="iPlayer" :live="false" :iWndowType="2" style="height: 100%;" @destroy-window-item="destroyWindowItem" />
    </div>
  </div>
</template>

<script>
import Player from '@/components/player';
import { CameraManagementService } from '@/api/video-surveillance/camera-management';
import api from '@/api/safe_manage/field_plan/index.js';
import dataRetrunApi from '@/api/instruments-equipment/data-return-record/index.js';

export default {
  name: 'index',
  components: {
    Player
  },

  props: {
    entry: String,
    id: String
  },

  data () {
    this.playList = [];
    this.treeItems = [];

    return {
      defaultProps: {
        children: 'channelManagerList',
        label: 'text',
        disabled: 'disabled'
      },
      dataSource: [],
      defaultExpandedKeys: []
    };
  },

  mounted () {
    this.init();
  },

  methods: {
    init () {
      if (this.entry === 'fieldPlan') {
        this.getChannelTree2(this.id);
      } else if (this.entry === 'dataReturn') {
        this.getChannelTree3(this.id);
      } else {
        this.getChannelTree();
      }
    },

    async getChannelTree () {
      this.cacheChannels = {};
      this.treeItems = [];

      try {
        const { data } = await CameraManagementService.getChannelTree();

        if (data.code === 200) {
          const { tableList } = data.data;
          const run = (data, parent) => {
            if (!data) {
              return;
            }

            data.forEach(item => {
              if (parent) {
                item.text = item.channelName;
                item.isChannel = true;
                this.cacheChannels[item.id] = this.serialize({
                  ...parent,
                  id: item.id,
                  ipAddress: item.ipAddress,
                  channelCode: item.channelCode,
                  channelName: item.channelName,
                  title: `${parent.name} ${item.channelName}`
                });
              } else {
                item.text = item.name;

                if (+item.isOnline === 0) {
                  item.disabled = true;
                  item.channelManagerList = [];
                }
              }

              run(item.channelManagerList, item);
            });
          };

          run(tableList);

          this.dataSource = tableList;
        }
      } catch (e) {}
    },

    async getChannelTree2 (id) {
      this.cacheChannels = {};
      this.treeItems = [];

      try {
        const { data } = await api.getChannelTree({ id });

        if (data.code === 200) {
          const { videoRecorderManagerList } = data.data;
          const run = (data, parent) => {
            if (!data) {
              return;
            }

            data.forEach(item => {
              if (parent) {
                item.text = item.channelName;
                item.isChannel = true;
                this.cacheChannels[item.id] = this.serialize({
                  ...parent,
                  id: item.id,
                  ipAddress: item.ipAddress,
                  channelCode: item.channelCode,
                  channelName: item.channelName,
                  title: `${parent.name} ${item.channelName}`
                });
              } else {
                item.text = item.name;

                if (+item.isOnline === 0) {
                  item.disabled = true;
                  item.channelManagerList = [];
                }
              }

              run(item.channelManagerList, item);
            });
          };

          run(videoRecorderManagerList);

          this.dataSource = videoRecorderManagerList;
        }
      } catch (e) {}
    },

    async getChannelTree3 (id) {
      this.cacheChannels = {};
      this.treeItems = [];

      try {
        const { data } = await dataRetrunApi.playback({ id });

        if (data.code === 200) {
          const { videoRecorderManagerList } = data.data;
          const run = (data, parent) => {
            if (!data) {
              return;
            }

            data.forEach(item => {
              if (parent) {
                item.text = item.channelName;
                item.isChannel = true;
                this.cacheChannels[item.id] = this.serialize({
                  ...parent,
                  id: item.id,
                  ipAddress: item.ipAddress,
                  channelCode: item.channelCode,
                  channelName: item.channelName,
                  title: `${parent.name} ${item.channelName}`
                });
              } else {
                item.text = item.name;

                if (+item.isOnline === 0) {
                  item.channelManagerList = [];
                }
              }

              if (+item.isOnline === 0) {
                item.disabled = true;
              }

              run(item.channelManagerList, item);
            });
          };

          run(videoRecorderManagerList);

          this.dataSource = videoRecorderManagerList;
        }
      } catch (e) {}
    },

    onNodeClick (data, node, treeItem) {
      if (data.isChannel) {
        this.put(data, treeItem);
      }
    },

    put (data, treeItem) {
      const config = this.cacheChannels[data.id];

      if (!config || this.playList.filter(item => item).length > 3 || this.playList.some(item => item && item.id === data.id)) {
        return;
      }

      const index = this.playList.findIndex(item => item === null);

      if (index > -1) {
        this.playList[index] = config;
      } else {
        this.playList.push(config);
      }

      this.play(this.playList);

      const el = treeItem.$el.querySelector('.el-tree-node__content');

      this.treeItems.push({
        id: config.id,
        el: treeItem
      });

      el.classList.add('selected-tree-node');
    },

    serialize (record) {
      return {
        title: record.title,
        id: record.id
      };
    },

    handleExpandLevel (val) {
      if (!this.$refs.elTree) {
        return;
      }

      const level = +val;
      const nodes = this.$refs.elTree.store._getAllNodes();

      nodes.forEach(item => {
        if (item.childNodes.length && item.level > level + 1) {
          item.collapse();
        }
      });

      nodes.forEach(item => {
        if (item.level === level) {
          if (item.parent) {
            item.parent.expand();
          }

          if (item.childNodes.length) {
            item.expand();
          }
        }
      });
    },

    onExpandAll (expand) {
      if (!this.$refs.elTree) {
        return;
      }
      const nodes = this.$refs.elTree.store._getAllNodes();

      if (expand) {
        nodes.forEach(item => {
          if (item.childNodes.length) {
            item.expand();
          }
        });
      } else {
        nodes.forEach(item => {
          if (item.childNodes.length) {
            item.collapse();
          }
        });
      }
    },

    play (playList) {
      this.$nextTick(() => {
        this.$refs.iPlayer.play(playList);
      });
    },

    destroyWindowItem ({ id }) {
      const index = this.playList.findIndex(item => item && item.id === id);
      const resultIndex = this.treeItems.findIndex(item => item.id === id);

      if (index > -1) {
        this.playList[index] = null;
      }

      if (resultIndex > -1) {
        const treeItem = this.treeItems[resultIndex].el;

        treeItem.$el.querySelector('.el-tree-node__content').classList.remove('selected-tree-node');
        this.treeItems.splice(resultIndex, 1);
      }
    }
  }
};
</script>

<style lang="scss">
.custom-tree-node {
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;

  &.is-disabled {
    opacity: .5;
    cursor: not-allowed;
  }
}

.selected-tree-node {
  color: #fff !important;
  background-color: var(--t-color-primary) !important;
}
</style>
