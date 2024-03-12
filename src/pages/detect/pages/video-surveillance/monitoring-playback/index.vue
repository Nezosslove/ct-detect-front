<template>
  <div class="flex" style="height: 100%; min-width: 1000px; min-height: 600px;">
    <div class="flex flex-col shrink-0" style="width: 320px;">
      <div v-if="!entry" class="shrink-0 mb-16 tree-collapse-button-group">
        <el-dropdown @command="handleExpandLevel">
          <span class="el-icon-folder"> 展开</span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item v-for="i in level" :key="i" :command="i">展开到第{{ i }}级</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
        <span class="el-icon-folder-opened ml-16" @click="onCollapseAll()"> 收起</span>
      </div>
      <div v-if="!entry" class="shrink-0 mb-16 tree-collapse-button-group">
        <el-input v-model="search" clearable prefix-icon="el-icon-search" size="small" placeholder="搜索" @input="onSearch"/>
      </div>
      <div class="grow" style="overflow: auto;">
        <el-tree
          ref="elTree"
          node-key="id"
          :data="dataSource"
          :props="defaultProps"
          @node-click="onNodeClick"
        >
          <template v-slot="{ data }">
            <div :class="['custom-tree-node', data.disabled && 'is-disabled']">
              <span :class="['custom-tree-node__icon', data.isPlaying && 'is-playing']">
                <svg-icon v-if="data.nodeType === 'directory'" :size="16" icon-class="fold"/>
                <svg-icon v-else-if="data.nodeType === 'device'" :size="16" icon-class="device"/>
                <svg-icon v-else :size="16" icon-class="camera"/>
              </span>
              <span :class="['custom-tree-node__text']" :title="data.name">{{ data.name }}</span>
            </div>
          </template>
        </el-tree>
      </div>
    </div>
    <div class="grow" style="overflow: hidden; margin-left: 16px;">
      <Player ref="iPlayer" :live="false" :windowType="2" :videoInfoList="playList" style="height: 100%;" @player-destroyed="destroyWindowItem" />
    </div>
  </div>
</template>

<script>
import Player from '@/components/player';
import { EasyCVRChannelService } from '@/api/video-surveillance/easycvr-channel';
import api from '@/api/safe_manage/field_plan/index.js';
import dataRetrunApi from '@/api/instruments-equipment/data-return-record/index.js';

export default {
  name: 'index',
  components: {
    Player
  },

  props: {
    entry: String,
    id: String,
    startPlayTime: String
  },

  data () {
    this.treeItems = [];

    return {
      defaultProps: {
        children: 'children',
        label: 'name',
        disabled: 'disabled'
      },
      dataSource: [],
      defaultExpandedKeys: [],
      search: '',
      level: 1,
      playList: []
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
        this.getGroups();
      }
    },

    async getGroups () {
      try {
        const { data } = await EasyCVRChannelService.getGroups({
          key: this.search
        });

        if (data.code === 200) {
          const { tableList } = data.data;
          const { playList } = this;
          let level = 1;

          const run = (list, l) => {
            if (!list) {
              return;
            }

            level = Math.max(level, l);

            list.forEach(item => {
              if (item.nodeType === 'device') {
                if (+item.online === 0) {
                  item.children = [];
                  item.disabled = true;
                }
              }

              if (item.nodeType !== 'directory' && item.nodeType !== 'device') {
                item.id = `channel_${item.parentDeviceID}_${item.channelID}`;
                item.disabled = +item.online === 0;

                if (!item.disabled) {
                  item.isPlaying = !!playList.find(i => i && (i.channelId === item.channelID && i.deviceId === item.parentDeviceID));
                }
                item.isChannel = true;
              } else {
                item.id = `channel_${item.id}_${item.name}`;
                item.name = `${item.name}（${item.sum}/在线${item.number}）`;

                run(item.children, l + 1);
              }
            });
          };

          run(tableList, level);

          this.level = level;
          this.dataSource = tableList || [];
        }
      } catch (e) {}
    },

    async getChannelTree2 (id) {
      try {
        const { data } = await api.getChannelTree({ id });

        if (data.code === 200) {
          const { videoRecorderManagerList: tableList } = data.data;
          const { playList } = this;

          const run = (list) => {
            if (!list) {
              return;
            }

            list.forEach(item => {
              item.id = `channel_${item.parentDeviceID}_${item.channelID}`;
              item.disabled = +item.online === 0;

              if (!item.disabled) {
                item.isPlaying = !!playList.find(i => i && (i.channelId === item.channelID && i.deviceId === item.parentDeviceID));
              }
              item.isChannel = true;
            });
          };

          run(tableList);

          this.dataSource = tableList || [];
        }
      } catch (e) {}
    },

    async getChannelTree3 (id) {
      try {
        const { data } = await dataRetrunApi.playback({ id });

        if (data.code === 200) {
          const { videoRecorderManagerList: tableList } = data.data;
          const { playList } = this;

          const run = (list) => {
            if (!list) {
              return;
            }

            list.forEach(item => {
              item.id = `channel_${item.parentDeviceID}_${item.channelID}`;
              item.disabled = +item.online === 0;

              if (!item.disabled) {
                item.isPlaying = !!playList.find(i => i && (i.channelId === item.channelID && i.deviceId === item.parentDeviceID));
              }
              item.isChannel = true;
            });
          };

          run(tableList);

          this.dataSource = tableList || [];
        }
      } catch (e) {}
    },

    onSearch () {
      this.getGroups();
    },

    onNodeClick (data) {
      if (data.isChannel && +data.online === 0) {
        return this.$message.info('通道已离线，无法播放');
      }

      const _playList = this.playList.filter(item => item);

      if (_playList.length === 4) {
        return this.$message.info('分屏已满');
      }

      if (!data.isChannel || data.isPlaying || _playList.find(item => item.channelId === data.channelID && item.deviceId === data.parentDeviceID)) {
        return;
      }

      this.put(data);
    },

    put (data) {
      const index = this.playList.findIndex(item => item === null);
      const config = {
        channelId: data.channelID,
        deviceId: data.parentDeviceID,
        startPlayTime: this.startPlayTime || ''
      };

      data.isPlaying = true;

      if (index > -1) {
        this.$set(this.playList, index, config);
        this.treeItems[index] = data;
      } else {
        this.playList.push(config);
        this.treeItems.push(data);
      }

      // this.play(this.playList);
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

      Object.values(this.$refs.elTree.store.nodesMap).forEach(node => {
        if (!node.isLeaf) {
          node.expanded = node.level < level;
        }
      });
    },

    onCollapseAll () {
      if (!this.$refs.elTree) {
        return;
      }

      Object.values(this.$refs.elTree.store.nodesMap).forEach(node => {
        if (!node.isLeaf) {
          node.expanded = false;
        }
      });
    },

    destroyWindowItem (windowIndex) {
      this.$set(this.playList, windowIndex, null);

      if (this.treeItems[windowIndex]) {
        this.treeItems[windowIndex].isPlaying = false;
      }
      this.treeItems[windowIndex] = null;
    }
  }
};
</script>

<style lang="scss">
.custom-tree-node {
  display: flex;
  align-items: center;
  flex: 1;

  &.is-disabled {
    opacity: .5;
    cursor: not-allowed;
  }

  svg {
    flex-shrink: 0;
  }

  &__icon {
    position: relative;

    &.is-playing::after {
      position: absolute;
      right: 0;
      bottom: 0;
      width: 8px;
      height: 8px;
      background-color: #36ab36;
      content: "";
      border-radius: 50%;
    }
  }

  &__text {
    flex-grow: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    margin-left: 6px;
  }
}
</style>
