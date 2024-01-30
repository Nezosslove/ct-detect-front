<template>
  <section id="dashboard" class="vs-wrapper">
    <header class="vs-hd" @dblclick="fullscreen">
      <div class="vs-today">{{ today }}</div>
      <div class="vs-title">
        <h2>试验检测一体化管理平台</h2>
      </div>
      <div class="vs-weather">
        <svg-icon :size="30" :icon-class="weatherInfo.icon" /> {{ weatherInfo.text }}
      </div>
    </header>
    <main class="vs-bd">
      <div class="vs-bd__left vs-gradient-outline">
        <div class="vs-mod-title">
          <svg-icon :size="30" icon-class="diamond" /> 母体信息总览
        </div>
        <div class="maternal-list">
          <div v-for="item of maternal" class="maternal-list__item" :key="item.title">
            <h4 class="maternal-list__item-title">{{ item.title }}</h4>
            <div class="maternal-list__item-content">
              <svg-icon :size="56" :icon-class="item.icon" fill="currentColor" />
              <span class="maternal-list__item-value">
                <span>{{ item.value }}</span>
                <i>{{ item.unit }}</i>
              </span>
            </div>
          </div>
        </div>
        <div class="vs-percent-chart">
          <div ref="percentChart" style="width: 128px; height: 128px;"></div>
          <div class="vs-percent-chart__title">年度质量计划完成百分比</div>
        </div>
      </div>
      <div class="vs-bd__center">
        <div class="vs-nav">
          <div class="vs-nav-list">
            <div class="vs-nav-list__item is-active">
              <span class="vs-nav-list__item-title">实验室</span>
              <i></i>
              <i></i>
              <i></i>
              <i></i>
            </div>
            <div class="vs-nav-list__item">
              <span class="vs-nav-list__item-title">外业</span>
              <i></i>
              <i></i>
              <i></i>
              <i></i>
            </div>
            <div class="vs-nav-list__item">
              <span class="vs-nav-list__item-title">监测项目</span>
              <i></i>
              <i></i>
              <i></i>
              <i></i>
            </div>
          </div>
        </div>
        <div class="vs-map">
          <div ref="mapChart" style="width: 100%; height: 100%;"></div>
        </div>
        <div class="vs-bd__bottom">
          <span class="vs-message-button">
            <svg-icon :size="30" icon-class="tips" title="动态信息提示" />
          </span>
          <div class="vs-message">
            <div class="vs-message__title">
              <svg-icon :size="30" icon-class="tips" /> 动态信息提示
            </div>
            <div class="vs-message__arrow"></div>
          </div>
          <div class="vs-video-wrapper">
            <div class="vs-video__inner">
              <div class="vs-video__head">
                <svg-icon :size="30" icon-class="camera" style="color: #51D1FF" />
                <span>{{ monitorInfo.name }}</span>
              </div>
              <div class="vs-video__player" style="overflow: hidden;">
                <Player ref="iPlayer" :videoInfoList="videoInfoList" live style="height: 100%;" />
              </div>
              <div class="vs-video__list">
                <div
                  v-for="(item, index) of videoList"
                  class="vs-video__list__item"
                  :key="item.id"
                  @click="toggleVideo(item, index)"
                >
                  <header>
                    <span style="color: #51D1FF">
                      <svg-icon :size="16" icon-class="camera" />
                    </span>
                    <span :title="item.channelName">{{ item.channelName }}</span>
                  </header>
                  <div
                    :class="[
                      'vs-video__list__item-thumbnail',
                      playVideoIndex === index && 'is-active',
                      item.online !== '1' && 'is-offline'
                    ]"
                    :style="item.snapURL ? {
                      'background-image': `url(${item.snapURL})`
                    }: {}"
                  >
                    <span v-if="item.online !== '1'">设备离线</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="vs-bd__right vs-gradient-outline">
        <div class="vs-mod-title">
          <svg-icon :size="44" icon-class="lab" />
          <h3>
            <i></i>
            <span>{{ curLaboratoryName }}</span>
          </h3>
        </div>
        <div class="vs-card">
          <div class="vs-card__hd">
            <h3>实验室概况</h3>
          </div>
          <div class="vs-card__bd">
            <div class="laboratory-info-list">
              <div v-for="item of laboratoryCountInfo" class="laboratory-info-list__item" :key="item.title">
                <div class="laboratory-info-list__item-content">
                  <svg-icon :size="22" :icon-class="item.icon" fill="currentColor" />
                  <span class="laboratory-info-list__item-value" :title="item.value">
                    {{ item.value }}
                  </span>
                </div>
                <h4 class="laboratory-info-list__item-title" :title="item.title">{{ item.title }}</h4>
              </div>
            </div>
          </div>
        </div>
        <div class="vs-card">
          <div class="vs-card__hd">
            <h3>重点监管试验任务数量</h3>
          </div>
          <div class="vs-card__bd">
            <div ref="taskNumber" style="width: 100%; height: 120px;"></div>
          </div>
        </div>
        <div class="vs-card">
          <div class="vs-card__hd">
            <h3>重点监管试验任务</h3>
          </div>
          <div class="vs-card__bd">
            <div class="vs-tb">
              <div class="vs-tb__hd">
                <div class="vs-tb__row">
                  <div class="vs-tb__cell" v-for="col of detectTaskColumns" :key="col.prop">
                    {{ col.label }}
                  </div>
                </div>
              </div>
              <div class="vs-tb__bd">
                <div
                  v-for="(row, index) of dataReturnRecordList"
                  :key="row.id"
                  :class="['vs-tb__row', index === activeRowIndex && 'is-active']"
                  @click="handleShowDetectMdbDataClick(row.id, index)"
                >
                  <div class="vs-tb__cell" v-for="col of detectTaskColumns" :key="col.prop" :title="row[col.prop]">
                    {{ row[col.prop] }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="vs-card" style="margin-bottom: 0;">
          <div class="vs-card__hd">
            <h3>重点监管试验数据</h3>
          </div>
          <div class="vs-card__bd" style="padding-bottom: 0; border: 0;">
            <div ref="detectData" style="width: 100%; height: 200px;"></div>
          </div>
        </div>
      </div>
    </main>
  </section>
</template>

<script>
import './style.scss';
import * as echarts from 'echarts';
import DashboardAPI from '@/api/dashboard';
import geoAtlas from '@public/geoAtlas.json';
import Player from '@/components/player';
import { EasyCVRChannelService } from '@/api/video-surveillance/easycvr-channel';

echarts.registerMap('gd', geoAtlas);

export function numberFormatter (val, length = 2) {
  if (val === null || val === undefined) {
    return val;
  }
  const [a, b = ''] = String(val).split('.');
  const float = b ? '.' + (b + '0000').slice(0, length) : '';

  return a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + float;
}

const toEven = val => val < 10 ? '0' + val : val;

const getDate = () => {
  const d = new Date();
  const days = ['日', '一', '二', '三', '四', '五', '六'];

  return `${d.getFullYear()}-${toEven(d.getMonth() + 1)}-${toEven(d.getDate())} 星期${days[d.getDay()]}`;
};

export default {
  name: 'index',

  components: {
    Player
  },

  data () {
    this.timerMap = {
      today: null,
      maternal: null
    };

    this.dashboardConfig = {};

    return {
      today: getDate(),
      weatherInfo: {
        icon: '',
        text: ''
      },
      monitorInfo: {
        url: '',
        name: ''
      },
      maternal: [
        {
          title: '年度委托数量',
          icon: 'icon_number_annual_entrusted',
          value: 0,
          unit: '件',
          field: ''
        },
        {
          title: '年度报告数量',
          icon: 'icon_number_annual_reports',
          value: 0,
          unit: '件',
          field: 'taskRegisterSize'
        },
        {
          title: '年度项目数量',
          icon: 'icon_number_annual_project',
          value: 0,
          unit: '件',
          field: 'projectRegisterSize'
        },
        {
          title: '人员数量',
          icon: 'icon_number_personnel',
          value: 0,
          unit: '人',
          field: 'userSize'
        },
        {
          title: '仪器数量',
          icon: 'icon_number_instruments',
          value: 0,
          unit: '件',
          field: 'instrumentSize'
        },
        {
          title: '年度应急次数',
          icon: 'icon_annual_emergency_response_times',
          value: 0,
          unit: '件',
          field: ''
        }
      ],
      curLaboratoryName: '',
      laboratoryCountInfo: [
        {
          title: '持证人员数量(人)',
          icon: 'icon_number_certified_personnel',
          value: 0,
          unit: '件'
        },
        {
          title: '仪器设备数量',
          icon: 'icon_number_instruments_equipment',
          value: 0,
          unit: '件'
        },
        {
          title: '占地面积(㎡)',
          icon: 'icon_area_covered',
          value: 0,
          unit: '件'
        },
        {
          title: '授权参数数量',
          icon: 'icon_number_auth_params',
          value: 0,
          unit: '件'
        }
      ],
      detectTaskColumns: [
        {
          label: '试验类型',
          prop: 'testType'
        },
        {
          label: '设备',
          prop: 'instrumentName'
        },
        {
          label: '试验时间',
          prop: 'testDate'
        }
      ],
      activeRowIndex: 0,
      videoList: [],
      dataReturnRecordList: [],
      playVideoIndex: 0,
      videoInfoList: []
    };
  },

  created () {
    this.getDashboardConfig();
  },

  mounted () {
    this.init();

    this.timerMap.today = setInterval(() => {
      this.today = getDate();
      this.getWeather();
    }, 60 * 1000);

    window.addEventListener('resize', this.resize, false);
  },

  beforeDestroy () {
    this.clearTimer();
    clearTimeout(this._detectMdbDataTimer);
    this.clearTooltipTimer();
    window.removeEventListener('resize', this.resize, false);
  },

  methods: {
    init () {
      const initGetData = () => {
        /** 母体信息总览 */
        this.getWeather();
        this.getMaternal();
        this.getLaboratoryInfo();
      };

      this.getDashboardConfig().finally(() => {
        initGetData();
      });
    },

    resize () {
      clearTimeout(this.chartTimer);

      this.chartTimer = setTimeout(() => {
        if (this.percentChart) {
          this.percentChart.resize();
        }

        if (this.taskNumberChart) {
          this.taskNumberChart.resize();
        }

        if (this.detectDataChart) {
          this.detectDataChart.resize();
        }

        if (this.mapChart) {
          this.mapChart.resize();
        }
      }, 100);
    },

    async getSnapURL (item) {
      try {
        const { data } = await EasyCVRChannelService.getSnapURL({
          channel: item.channelID
        });

        if (data.code === 200) {
          item.snapURL = data.data.entity;
        }
      } catch (e) {}
    },

    async getDashboardConfig () {
      try {
        const { data } = await DashboardAPI.edit();

        if (data.code === 200) {
          this.dashboardConfig = data.data.entity;
        }
      } catch (e) {}
    },

    /** 天气信息 */
    async getWeather () {
      try {
        const { data } = await DashboardAPI.getWeather();

        if (data.code === 200) {
          const result = data.data.entity;

          if (result.type.indexOf('雨') > -1) {
            this.weatherInfo.icon = 'rain';
          } else if (result.type.indexOf('阴') > -1) {
            this.weatherInfo.icon = 'cloudy_day';
          } else if (result.type.indexOf('多云') > -1) {
            this.weatherInfo.icon = 'cloudy';
          } else if (result.type.indexOf('晴') > -1) {
            this.weatherInfo.icon = 'sunshine';
          } else {
            this.weatherInfo.icon = 'cloudy';
          }

          this.weatherInfo.text = `${result.type} ${result.low.split(' ')[1]}~${result.high.split(' ')[1]}`;
        }
      } catch (e) {}
    },

    /** 实验室信息 */
    async getMaternal () {
      try {
        const { data } = await DashboardAPI.getMaternal();

        if (data.code === 200) {
          const obj = data.data.entity || {};

          Object.keys(obj).forEach(key => {
            const item = this.maternal.find(v => v.field === key);

            if (item) {
              item.value = numberFormatter(obj[key]);
            }
          });

          this.renderPercentChart();

          if (this.timerMap.maternal) {
            clearInterval(this.timerMap.maternal);
          }

          this.timerMap.maternal = setInterval(() => {
            this.getMaternal();
          }, +(this.dashboardConfig.refresh || 60) * 1000);
        }
      } catch (e) {}
    },

    /** 母体信息总览 */
    async getLaboratoryInfo () {
      try {
        const { data } = await DashboardAPI.getLaboratoryManager({
          type: '实验室'
        });

        if (data.code === 200) {
          const { tableList } = data.data;

          this.labSourceData = tableList.filter(item => item.mapPoint).map(v => ({
            ...v,
            name: v.deptName,
            value: v.mapPoint.split(','),
            labList: null
          }));

          this.renderMapChart(this.labSourceData);
        }
      } catch (e) {}
    },

    toggleVideo (item, index) {
      this.playVideoIndex = index || 0;
      this.play(item);
    },

    /** 视频列表 */
    async getVideoList (lab) {
      const findOnlineVideo = () => {
        const index = this.videoList.findIndex(item => +item.online === 1);

        if (index > -1) {
          this.playVideoIndex = index;
          this.play(this.videoList[index]);
        } else {
          this.playVideoIndex = 0;
        }
      };

      if (lab.labList) {
        this.videoList = Object.freeze(lab.labList);
        findOnlineVideo();
        return;
      }

      try {
        const { data } = await DashboardAPI.getVideoRecorderManager({
          laboratoryManagerId: lab.id
        });

        if (data.code === 200) {
          lab.labList = data.data.tableList || [];

          lab.labList.forEach(item => {
            item.channelName = item.name;
            item.snapURL = null;

            this.getSnapURL(item);
          });

          this.videoList = lab.labList;

          console.log('256', this.videoList);

          findOnlineVideo();
        }
      } catch (e) {}
    },

    handleShowDetectMdbDataClick (dataReturnRecordId, index) {
      this.showDetectMdbData(dataReturnRecordId, index);
      this.autoRunDataReturnRecord();
    },

    showDetectMdbData (dataReturnRecordId, index) {
      this.activeRowIndex = index;
      this.getDetectMdbData(dataReturnRecordId);
    },

    autoRunDataReturnRecord () {
      const dataReturnRecordList = this.dataReturnRecordList;

      clearInterval(this._detectMdbDataTimer);

      if (dataReturnRecordList.length > 1) {
        this._detectMdbDataTimer = setInterval(() => {
          this.activeRowIndex = (this.activeRowIndex + 1) % dataReturnRecordList.length;
          this.showDetectMdbData(dataReturnRecordList[this.activeRowIndex].id, this.activeRowIndex);
        }, 1000 * 3);
      }
    },

    async getDataReturnRecord (deptId) {
      clearTimeout(this._detectMdbDataTimer);

      if (this.detectDataChart) {
        this.detectDataChart.dispose();
        this.detectDataChart = null;
      }

      try {
        const { data } = await DashboardAPI.getDataReturnRecord({ deptId });

        if (data.code === 200) {
          const { dataReturnRecordNum, dataReturnRecordList } = data.data.entity;
          const _dataReturnRecordList = dataReturnRecordList || [];

          this.renderTaskNumberChart(dataReturnRecordNum);
          this.dataReturnRecordList = _dataReturnRecordList;

          if (_dataReturnRecordList.length) {
            this.showDetectMdbData(_dataReturnRecordList[0].id, 0);
          }

          this.autoRunDataReturnRecord();
        }
      } catch (e) {}
    },

    async getDetectMdbData (dataReturnRecordId) {
      try {
        const { data } = await DashboardAPI.getDetectMdbData({ dataReturnRecordId });

        if (data.code === 200) {
          this.renderDetectMdbDataChart(data.data.entity);
        }
      } catch (e) {}
    },

    setLaboratoryCountInfo (data) {
      const { certifiedPersonNum = 0, instrumentNum = 0, areaCovered = 0, authorizationNum = 0 } = data || {};
      const { laboratoryCountInfo } = this;

      laboratoryCountInfo[0].value = numberFormatter(certifiedPersonNum);
      laboratoryCountInfo[1].value = numberFormatter(instrumentNum);
      laboratoryCountInfo[2].value = numberFormatter(areaCovered);
      laboratoryCountInfo[3].value = numberFormatter(authorizationNum);
    },

    renderPercentChart () {
      if (!this.percentChart) {
        this.percentChart = echarts.init(this.$refs.percentChart);
      }

      const value = 58;
      const options = {
        title: {
          text: `${value}%`,
          x: 'center',
          y: 'center',
          textStyle: {
            color: '#26f7e9',
            fontSize: 30,
            fontWeight: 'normal'
          }
        },
        series: [
          {
            name: '外环',
            type: 'pie',
            radius: ['94%', '100%'],
            silent: true,
            clockwise: true,
            startAngle: 90,
            label: {
              show: false
            },
            data: [
              {
                value: value,
                itemStyle: {
                  normal: {
                    color: {
                      type: 'linear',
                      x: 0,
                      y: 0,
                      x2: 0,
                      y2: 1,
                      colorStops: [{
                        offset: 0,
                        color: '#26f7e9'
                      }, {
                        offset: 1,
                        color: '#0d67ff'
                      }],
                      global: false
                    }
                  }
                }
              },
              {
                value: 100 - value,
                label: {
                  normal: {
                    show: false
                  }
                },
                itemStyle: {
                  normal: {
                    color: '#125760'
                  }
                }
              }
            ]
          },
          {
            name: '',
            type: 'pie',
            radius: ['70%', '86%'],
            silent: true,
            clockwise: true,
            startAngle: 90,
            label: {
              show: false
            },
            data: [
              {
                value: value,
                itemStyle: {
                  normal: {
                    color: {
                      type: 'linear',
                      x: 0,
                      y: 0,
                      x2: 0,
                      y2: 1,
                      colorStops: [{
                        offset: 0,
                        color: '#26f7e9'
                      }, {
                        offset: 1,
                        color: '#0d67ff'
                      }],
                      global: false
                    }
                  }
                }
              },
              {
                value: 100 - value,
                label: {
                  normal: {
                    show: false
                  }
                },
                itemStyle: {
                  normal: {
                    color: '#125760'
                  }
                }
              }
            ]
          }
        ]
      };

      this.percentChart.setOption(options);
    },

    renderTaskNumberChart (data) {
      if (!this.taskNumberChart) {
        this.taskNumberChart = echarts.init(this.$refs.taskNumber);
      }

      data = data || {};

      const options = {
        grid: {
          containLabel: true,
          top: 30,
          right: 0,
          bottom: 0,
          left: 10
        },
        xAxis: {
          type: 'category',
          data: Object.keys(data),
          axisLine: {
            show: true,
            lineStyle: { color: '#CAE8EA', type: 'solid' }
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#CAE8EA'
          }
        },
        yAxis: {
          name: '单位：项',
          nameTextStyle: {
            fontSize: 12,
            color: '#E6F7FFB2'
          },
          minInterval: 1,
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#CAE8EA'
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: 'rgba(225,252,253,.24)',
              type: [10, 10]
            }
          }
        },
        series: [
          {
            type: 'bar',
            barWidth: 20,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#0EECE4' },
                { offset: 1, color: '#058FE7' }
              ])
            },
            data: Object.values(data)
          }
        ]
      };

      this.taskNumberChart.setOption(options);
    },

    renderDetectMdbDataChart ({ xData, detectMdbData, xDataType, yDataType }) {
      if (!this.detectDataChart) {
        this.detectDataChart = echarts.init(this.$refs.detectData);
      }

      const options = {
        grid: {
          containLabel: true,
          top: 30,
          right: 20,
          bottom: 30,
          left: 10
        },
        xAxis: {
          name: xDataType,
          nameTextStyle: {
            fontSize: 12,
            color: '#E6F7FFB2'
          },
          nameLocation: 'center',
          type: 'category',
          axisLine: {
            show: true,
            lineStyle: { color: '#CAE8EA', type: 'solid' }
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            show: false
          },
          data: xData
        },
        yAxis: {
          name: yDataType,
          nameTextStyle: {
            fontSize: 12,
            color: '#E6F7FFB2'
          },
          axisLine: {
            show: false
          },
          axisTick: {
            show: false
          },
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#CAE8EA'
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: 'rgba(225,252,253,.24)',
              type: [10, 10]
            }
          }
        },
        series: Object.values(detectMdbData).map((item) => {
          return {
            type: 'line',
            symbol: 'none',
            smooth: true,
            lineStyle: {
              width: 1,
              color: '#fff'
            },
            connectNulls: true,
            data: item.yData
          };
        })
      };

      this.detectDataChart.setOption(options, true);
    },

    clearTooltipTimer () {
      if (this.tooltipTimer) {
        clearInterval(this.tooltipTimer);
      }
    },

    autoRunTooltip (dataIndex) {
      const length = this.labSourceData ? this.labSourceData.length : 0;

      this.clearTooltipTimer();

      const showTip = dataIndex => {
        const lab = this.labSourceData[dataIndex];

        if (this.mapChart) {
          if (this.oldDataIndex !== undefined) {
            this.mapChart.dispatchAction({
              type: 'downplay',
              seriesIndex: 0,
              dataIndex: this.oldDataIndex
            });
          }

          this.mapChart.dispatchAction({
            type: 'highlight',
            seriesIndex: 0,
            dataIndex
          });

          this.mapChart.dispatchAction({
            type: 'showTip',
            geoId: 'geo_gd',
            seriesIndex: 0,
            dataIndex
          });
        }

        this.oldDataIndex = dataIndex;
        this.curLaboratoryName = lab.deptName;
        this.setLaboratoryCountInfo(lab);
        this.getVideoList(lab);
        this.getDataReturnRecord(lab.deptId);
      };

      showTip(dataIndex);

      if (length > 1) {
        this.tooltipTimer = setInterval(() => {
          dataIndex = (dataIndex + 1) % length;
          showTip(dataIndex);
        }, +(this.dashboardConfig.rotationInterval || 60) * 1000);
      }
    },

    renderMapChart (data = []) {
      if (this.mapChart) {
        this.mapChart.dispose();
        this.mapChart = null;
      }

      const mapChart = this.mapChart = echarts.init(this.$refs.mapChart);
      const options = {
        geo: {
          id: 'geo_gd',
          type: 'map',
          map: 'gd',
          selectedMode: false,
          roam: true,
          label: {
            show: true
          },
          scaleLimit: {
            min: 0.8,
            max: 5
          },
          padding: 0,
          itemStyle: {
            color: 'rgba(65,137,242,1)',
            borderColor: '#51d1ff'
          },
          emphasis: {
            itemStyle: {
              color: 'rgba(65,137,242,1)'
            }
          },
          tooltip: {
            show: true,
            alwaysShowContent: true,
            triggerOn: 'click',
            enterable: true,
            backgroundColor: 'transparent',
            borderColor: 'transparent',
            hideDelay: 100000,
            padding: [1],
            extraCssText: 'box-shadow: none; pointer-events: none !important;',
            position: (point, params, dom, rect, size) => {
              return [rect.x + 18, rect.y + 16];
            },
            formatter: (params) => {
              const { data } = params;

              if (!data) {
                return '';
              }

              return (
                `<div class="map-tooltip">
                 <div class="map-tooltip__box">
                   <span class="map-tooltip__box__arrow"></span>
                   <span class="map-tooltip__title">${data.deptName}</span>
                   <span class="map-tooltip__content">${data.location}</span>
                 </div>
               </div>`
              );
            }
          }
        },
        tooltip: {
          show: true,
          trigger: 'item',
          alwaysShowContent: true,
          triggerOn: 'click'
        },
        series: [
          {
            type: 'effectScatter',
            coordinateSystem: 'geo',
            zlevel: 2,
            rippleEffect: {
              color: 'rgba(148,191,255,1)',
              number: 3,
              period: 4,
              brushType: 'fill',
              scale: 3
            },
            symbolSize: 16,
            itemStyle: {
              color: 'rgb(250,226,129)'
            },
            label: {
              show: true,
              offset: [0, 24],
              color: '#fff',
              formatter (params) {
                return params.data.deptName;
              }
            },
            emphasis: {
              itemStyle: {
                color: 'rgb(39,255,234)'
              }
            },
            data
          }
        ]
      };
      let dataIndex = 0;

      mapChart.setOption(options);
      this.autoRunTooltip(dataIndex);

      mapChart.on('click', (params) => {
        if (params.componentType === 'series') {
          dataIndex = params.dataIndex;
        }
        this.autoRunTooltip(dataIndex);
      });
    },

    clearTimer () {
      for (const key in this.timerMap) {
        clearInterval(this.timerMap[key]);
      }
    },

    play (record) {
      this.monitorInfo.name = record.channelName;

      this.videoInfoList = [{
        channelId: record.channelID,
        deviceId: record.parentDeviceID
      }];
    },

    fullscreen () {
      const isFullscreen = document.fullscreen || document.webkitIsFullScreen || document.mozFullScreen || false;
      const el = document.querySelector('#dashboard');

      if (isFullscreen) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitCancelFullScreen) {
          document.webkitCancelFullScreen();
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
        }
      } else {
        if (el.requestFullScreen) {
          el.requestFullScreen();
        } else if (el.webkitRequestFullScreen) {
          el.webkitRequestFullScreen();
        } else if (el.mozRequestFullScreen) {
          el.mozRequestFullScreen();
        }
      }
    }
  }
};
</script>
