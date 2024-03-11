<template>
  <div class="iPlayer" @mouseenter="onPlayerMouseenter" @mouseleave="onPlayerMouseleave">
    <div class="iPlayer-content">
      <div v-if="showCloseButton" class="iPlayer-header">
        <span class="iPlayer-title"></span>
        <span class="iPlayer-close" @click="destroyPlayerInstance">
          <i>关闭</i>
        </span>
      </div>
      <div class="iPlayer-body" @dblclick="onDblclickVideoArea">
        <div ref="videoCanvasRef" class="iPlayer-video-canvas"></div>
        <div v-show="showEZoomPanel" ref="EZoomPanelRef" class="iPlayer-EZoom-panel" @mousedown="onEZoomPanelMousedown">
          <div ref="EZoomOutlineRef" class="iPlayer-EZoom-outline"></div>
        </div>
      </div>
      <div class="iPlayer-footer">
        <div v-show="isPlayerMouseenter" class="iPlayer-control-bar iPlayer-controls">
          <div class="iPlayer-control-bar__inner">
            <div class="iPlayer-control-bar__left">
              <div class="iPlayer-ctrl-btn">
                <span v-show="!isPlaying" class="iPlayer-ctrl-btn__result" title="播放" @click="onClickVideoPlay">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 4v16l13 -8z" /></svg>
                </span>
                <span v-show="isPlaying" class="iPlayer-ctrl-btn__result" title="暂停" @click="onClickVideoPause">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M6 5m0 1a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z" /><path d="M14 5m0 1a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z" /></svg>
                </span>
              </div>
              <div class="iPlayer-ctrl-btn iPlayer-ctrl-btn__volume" @mouseenter="onVolumeMouseenter" @mouseleave="onVolumeMouseleave">
                <span v-show="!isMute" class="iPlayer-ctrl-btn__result" title="音量" @click="onClickVideoMute">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M15 8a5 5 0 0 1 0 8" /><path d="M17.7 5a9 9 0 0 1 0 14" /><path d="M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5" /></svg>
                </span>
                <span v-show="isMute" class="iPlayer-ctrl-btn__result" title="音量" @click="onClickVideoSound">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M15 8a5 5 0 0 1 1.912 4.934m-1.377 2.602a5 5 0 0 1 -.535 .464" /><path d="M17.7 5a9 9 0 0 1 2.362 11.086m-1.676 2.299a9 9 0 0 1 -.686 .615" /><path d="M9.069 5.054l.431 -.554a.8 .8 0 0 1 1.5 .5v2m0 4v8a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l1.294 -1.664" /><path d="M3 3l18 18" /></svg>
                </span>
                <div v-show="showVolumePanel" class="iPlayer-ctrl-btn__layer iPlayer-ctrl-btn__layer__volume">
                  <div class="iPlayer-ctrl__volume__box">
                    <span class="iPlayer-ctrl__volume__text">{{ volume }}%</span>
                    <div ref="volumeLevelRef" class="iPlayer-ctrl__volume__level" @mousedown="onVolumeMousedown">
                      <span class="iPlayer-ctrl__volume__thumb" :style="{ transform: 'translateY(-' + volume + 'px)' }"></span>
                      <span class="iPlayer-ctrl__volume__track">
                        <span class="iPlayer-ctrl__volume__bar" :style="{ height: volume + '%' }"></span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="iPlayer-ctrl-btn iPlayer-ctrl-btn__EZoom">
                <span :class="['iPlayer-ctrl-btn__result', showEZoomPanel && 'is-active']" title="电子放大" @click="onClickVideoEZoom">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" /><path d="M7 10l6 0" /><path d="M10 7l0 6" /><path d="M21 21l-6 -6" /></svg>
                </span>
                <div class="iPlayer-ctrl-btn__layer iPlayer-ctrl-btn__layer__EZoom">电子放大操作方法：使用鼠标框选需要放大的区域。</div>
              </div>
              <div class="iPlayer-ctrl-btn">
                <span class="iPlayer-ctrl-btn__result" title="截图" @click="onClickVideoCapture">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2" /><path d="M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" /></svg>
                </span>
              </div>
              <div class="iPlayer-ctrl-btn">
                <span :class="['iPlayer-ctrl-btn__result', isRecording && 'is-active']" title="录屏" @click="onClickVideoRecord">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M15 10l4.553 -2.276a1 1 0 0 1 1.447 .894v6.764a1 1 0 0 1 -1.447 .894l-4.553 -2.276v-4z" /><path d="M3 6m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z" /></svg>
                </span>
                <div v-show="isRecording" class="iPlayer-ctrl-btn__layer iPlayer-ctrl-btn__layer__record">
                  <div class="iPlayer-ctrl-btn__record__box">
                    <span class="iPlayer-ctrl-btn__record__stop" title="停止录制" @click="stopRecord"></span>
                    <span class="iPlayer-ctrl-btn__record__duration">{{ recordingTime }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="iPlayer-control-bar__right">
              <div v-if="!live" class="iPlayer-ctrl-btn" @mouseenter="onPlayRateMouseenter" @mouseleave="onPlayRateMouseleave">
                <span class="iPlayer-ctrl-btn__result" title="倍数">
                  <svg class="iPlayer-svg-icon" width="22" height="22" viewBox="0 0 36 22">
                    <defs><clipPath id="master_svg0_38_2095"><rect x="0" y="0" width="24" height="24" rx="0"/></clipPath></defs>
                    <g><g><path d="M11.300460000000001,12.58767L11.300460000000001,16.916800000000002L12.53223,16.916800000000002L12.53223,16.4942L15.42546,16.4942L15.42546,16.8666L16.72168,16.8666L16.72168,12.58767L11.300460000000001,12.58767ZM12.53223,15.3377L12.53223,13.755L15.42546,13.755L15.42546,15.3377L12.53223,15.3377ZM15.25,8.70257C15.10677,9.33994,14.82031,10.16709,14.57682,10.75433L12.42122,10.75433L13.23405,10.47862C13.148109999999999,9.9988,12.926110000000001,9.268329999999999,12.66471,8.70257L15.25,8.70257ZM13.13737,6.47178C13.248370000000001,6.80121,13.34505,7.19509,13.41309,7.546L10.84928,7.546L10.84928,8.70257L12.575199999999999,8.70257L11.551110000000001,9.02842C11.76237,9.55479,11.97005,10.253029999999999,12.048829999999999,10.75433L10.419599999999999,10.75433L10.419599999999999,11.93239L17.624000000000002,11.93239L17.624000000000002,10.75433L15.81934,10.75433C16.05208,10.238710000000001,16.295569999999998,9.5906,16.514,8.96755L15.48991,8.70257L17.2409,8.70257L17.2409,7.546L14.74154,7.546C14.66634,7.16644,14.51237,6.66514,14.3584,6.26052L13.13737,6.47178ZM9.64974,6.42165C9.09831,7.94346,8.16374,9.5906,7.186198,10.68272C7.404622,11.00856,7.769857,11.72471,7.888021,12.02549C8.11003,11.78916,8.32845,11.52777,8.55046,11.24131L8.55046,16.916800000000002L9.80371,16.916800000000002L9.80371,9.13584C10.21191,8.34092,10.58431,7.546,10.87077,6.79405L9.64974,6.42165ZM22.662100000000002,6.52191C22.4867,6.93727,22.1787,7.54242,21.935200000000002,7.92914L22.7731,8.30153C23.0596,7.96136,23.4105,7.45648,23.7721,6.95876L22.662100000000002,6.52191ZM22.1143,13.2752C21.9137,13.669,21.6488,14.0164,21.3551,14.3172L20.4528,13.8696L20.7822,13.2752L22.1143,13.2752ZM18.877299999999998,14.2957C19.3857,14.4962,19.9229,14.7647,20.4528,15.0476C19.8226,15.4379,19.0885,15.7315,18.282899999999998,15.9106C18.5049,16.1433,18.755499999999998,16.616,18.877299999999998,16.916800000000002C19.8691,16.6375,20.7607,16.232799999999997,21.5091,15.6635C21.8278,15.864,22.1143,16.0646,22.343400000000003,16.2472L23.124,15.3699C22.9056,15.2159,22.6299,15.0476,22.343400000000003,14.8686C22.9056,14.2169,23.3353,13.4112,23.6074,12.43011L22.8949,12.16156L22.6943,12.20811L21.3086,12.20811L21.484,11.75694L20.3203,11.53493C20.241500000000002,11.75694,20.1556,11.97536,20.055300000000003,12.20811L18.6589,12.20811L18.6589,13.2752L19.5039,13.2752C19.2962,13.6583,19.0778,14.0056,18.877299999999998,14.2957ZM18.734,6.9730799999999995C18.999000000000002,7.39919,19.264,7.97211,19.339199999999998,8.34808L18.4727,8.34808L18.4727,9.37933L20.098300000000002,9.37933C19.593400000000003,9.95225,18.887999999999998,10.46429,18.2399,10.743590000000001C18.4834,10.99782,18.7699,11.45257,18.9238,11.76768C19.4717,11.44183,20.055300000000003,10.9656,20.560200000000002,10.42849L20.560200000000002,11.46332L21.7812,11.46332L21.7812,10.206479999999999C22.200200000000002,10.55739,22.6299,10.940529999999999,22.8734,11.18402L23.5645,10.2208C23.3675,10.06683,22.7624,9.68369,22.2539,9.37933L23.8724,9.37933L23.8724,8.34808L21.7812,8.34808L21.7812,6.389419999999999L20.560200000000002,6.389419999999999L20.560200000000002,8.34808L19.4287,8.34808L20.3418,7.95062C20.252299999999998,7.55316,19.9658,6.9945699999999995,19.6829,6.57562L18.734,6.9730799999999995ZM24.7318,6.42165C24.4883,8.40179,23.9941,10.33539,23.1133,11.54567C23.3783,11.74261,23.8724,12.19737,24.0586,12.41937C24.2699,12.11501,24.4668,11.76768,24.6423,11.38454C24.8535,12.2654,25.1042,13.046,25.4229,13.7478C24.8535,14.6896,24.0479,15.395,22.9378,15.9106C23.1562,16.1684,23.5107,16.727,23.6182,16.9955C24.653,16.458399999999997,25.4551,15.7853,26.0745,14.9474C26.5687,15.7172,27.1846,16.3689,27.9437,16.8487C28.1299,16.515700000000002,28.5166,16.0323,28.7995,15.796C27.9652,15.3269,27.3063,14.6215,26.7871,13.7478C27.3171,12.64854,27.6465,11.30935,27.8542,9.687280000000001L28.5488,9.687280000000001L28.5488,8.46267L25.5983,8.46267C25.7308,7.8611,25.8525,7.24522,25.9421,6.60785L24.7318,6.42165ZM26.6224,9.687280000000001C26.5114,10.66481,26.3467,11.54209,26.096,12.29763C25.7988,11.49554,25.5768,10.618269999999999,25.4229,9.687280000000001L26.6224,9.687280000000001Z" fill="currentColor" fill-opacity="1"/></g><g><rect x="1" y="1" width="34" height="20" rx="10" fill-opacity="0" stroke-opacity="1" stroke="currentColor" fill="currentColor" stroke-width="2"/></g></g>
                  </svg>
                </span>
                <div v-show="showPlayRatePanel" class="iPlayer-ctrl-btn__layer iPlayer-ctrl-btn__layer__play-speed">
                  <ul class="iPlayer-ctrl-btn__play-speed__box">
                    <li v-for="item in playSpeedList" :key="item.value" @click="onClickVideoPlayRate(item.value)">{{ item.value }}x</li>
                  </ul>
                </div>
              </div>
              <div class="iPlayer-ctrl-btn">
                <span v-show="!isFullscreen" class="iPlayer-ctrl-btn__result" title="全屏" @click="onClickVideoFullscreen">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M16 4l4 0l0 4" /><path d="M14 10l6 -6" /><path d="M8 20l-4 0l0 -4" /><path d="M4 20l6 -6" /><path d="M16 20l4 0l0 -4" /><path d="M14 14l6 6" /><path d="M8 4l-4 0l0 4" /><path d="M4 4l6 6" /></svg>
                </span>
                <span v-show="isFullscreen" class="iPlayer-ctrl-btn__result js-ctrl-btn" title="推出全屏" @click="onClickVideoExitFullscreen">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M5 9l4 0l0 -4" /><path d="M3 3l6 6" /><path d="M5 15l4 0l0 4" /><path d="M3 21l6 -6" /><path d="M19 9l-4 0l0 -4" /><path d="M15 9l6 -6" /><path d="M19 15l-4 0l0 4" /><path d="M15 15l6 6" /></svg>
                </span>
              </div>
            </div>
          </div>
        </div>
        <div v-if="!live" class="iPlayer-progress-bar">
          <div class="iPlayer-progress-bar__inner">
            <div ref="progressWrapRef" class="iPlayer-progress-bar__left">
              <canvas ref="progressCanvasRef" @mousedown="onCanvasMousedown"></canvas>
            </div>
            <div class="iPlayer-progress-bar__right">
              <div class="iPlayer-scale-btn">
                <span class="iPlayer-scale-btn__result" @click="onProgressZoomIn">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 5l0 14" /><path d="M5 12l14 0" /></svg>
                </span>
                <span class="iPlayer-scale-btn__result" @click="onProgressZoomOut">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M5 12l14 0" /></svg>
                </span>
              </div>
              <div class="iPlayer-date-btn">
                <span class="iPlayer-date-btn__result" @click="openDatePicker">
                  <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" /><path d="M16 3v4" /><path d="M8 3v4" /><path d="M4 11h16" /><path d="M11 15h1" /><path d="M12 15v3" /></svg>
                </span>
                <div class="iPlayer-date-btn__datepicker">
                  <DatePicker :value="playbackDate" :visible.sync="showDatePicker" @change="onDatePickerChange" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-if="live" v-show="isPlayerMouseenter" class="iPlayer-PTZ-panel">
        <div class="iPlayer-PTZ-panel__inner">
          <span v-for="item in ptzButtons" :key="item.value" :class="['iPlayer-PTZ-btn', item.value === 'AUTO' && 'is-disabled']">
            <span v-if="item.value === 'AUTO'" @click="onClickVideoTalk">
              <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="currentColor" viewBox="0 0 16 16">
                <path d="M13 8c0 .564-.094 1.107-.266 1.613l-.814-.814A4 4 0 0 0 12 8V7a.5.5 0 0 1 1 0zm-5 4c.818 0 1.578-.245 2.212-.667l.718.719a5 5 0 0 1-2.43.923V15h3a.5.5 0 0 1 0 1h-7a.5.5 0 0 1 0-1h3v-2.025A5 5 0 0 1 3 8V7a.5.5 0 0 1 1 0v1a4 4 0 0 0 4 4m3-9v4.879L5.158 2.037A3.001 3.001 0 0 1 11 3"/>
                <path d="M9.486 10.607 5 6.12V8a3 3 0 0 0 4.486 2.607m-7.84-9.253 12 12 .708-.708-12-12z"/>
              </svg>
            </span>
            <span v-if="item.value !== 'AUTO'" @mousedown="onPTZControlMousedown(item.value, item.value)" @mouseup="onPTZControlMouseup(item.value, 'stop')">
              <svg v-if="item.show" class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M6 15l6 -6l6 6" /></svg>
            </span>
          </span>
        </div>
        <div class="iPlayer-EZoom-control">
          <span class="EZoom-in" @mousedown="onPTZControlMousedown('zoomin', 'zoomin', )" @mouseup="onPTZControlMouseup('zoomin', 'stop')">
            <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 5l0 14" /><path d="M5 12l14 0" /></svg>
          </span>
          <span class="PTZ-speed">
            <input v-model="PTZSpeed" @input="onPTZSpeedInput" />
          </span>
          <span class="EZoom-out" @mousedown="onPTZControlMousedown('zoomout', 'zoomout')" @mouseup="onPTZControlMouseup('zoomout', 'stop')">
            <svg class="iPlayer-svg-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M5 12l14 0" /></svg>
          </span>
        </div>
        <div style="text-align: center; font-size: 12px; color: #fff;">云台速度</div>
      </div>
    </div>
  </div>
</template>

<script>
import { EasyCVRChannelService } from '@/api/video-surveillance/easycvr-channel';
import DatePicker from './DatePicker.vue';

const on = (el, type, listener, options = false) => {
  el && el.addEventListener(type, listener, options);
};

const off = (el, type, listener, options = false) => {
  el && el.removeEventListener(type, listener, options);
};

function padZero (val) {
  return val < 10 ? '0' + val : val;
}

function fmtDate (date, t = 'yyyy-MM-dd hh:mm:ss') {
  const n = {
    'M+': padZero(date.getMonth() + 1),
    'd+': padZero(date.getDate()),
    'h+': padZero(date.getHours()),
    'm+': padZero(date.getMinutes()),
    's+': padZero(date.getSeconds()),
    'q+': Math.floor((date.getMonth() + 3) / 3),
    S: date.getMilliseconds()
  };

  if (/(y+)/.test(t)) {
    t = t.replace(RegExp.$1, (date.getFullYear() + '').slice(4 - RegExp.$1.length));
  }

  for (const r in n) {
    new RegExp('(' + r + ')').test(t) && (t = t.replace(RegExp.$1, n[r]));
  }

  return t;
}

function replaceSlash (time) {
  return time.replace(/-/g, '/');
}

const toSeconds = (value) => {
  return value / 1000;
};

/** 对齐刻度线 */
const alignTickMark = value => value;

const fmtTickText = value => {
  return `${padZero(parseInt(value / 60 / 60 % 24))}:${padZero(parseInt(value / 60 % 60))}`;
};

function toDate (str) {
  if (!str) {
    return '';
  }

  str = String(str);
  str = `${str.slice(0, 4)}/${str.slice(4, 6)}/${str.slice(6, 8)} ${str.slice(8, 10)}:${str.slice(10, 12)}:${str.slice(12, 14)}`;

  return new Date(str).getTime();
}

const DPR = window.devicePixelRatio || 1;
const ONE_DAY_SECONDS = 24 * 60 * 60;
const AxisZoomInfoOptions = [
  {
    level: 0,
    divider: 10,
    itemWidth: 10,
    timeSpan: 10,
    timePer: (10 * 10) / 10,
    align: true,
    alignTickMark (value) {
      return Math.floor(value / 10) * 10;
    },
    fmtTickText (value) {
      return `${padZero(parseInt(value / 60 / 60 % 24))}:${padZero(parseInt(value / 60 % 60))}:${padZero(parseInt(value % 60))}`;
    }
  },
  {
    level: 1,
    divider: 5,
    itemWidth: 36,
    timeSpan: 1800,
    timePer: (5 * 36) / 1800,
    alignTickMark,
    fmtTickText
  },
  {
    level: 2,
    divider: 1,
    itemWidth: 72,
    timeSpan: 3600,
    timePer: 72 / 3600,
    alignTickMark,
    fmtTickText
  }
];

export default {
  name: 'iPlayerControl',

  inheritAttrs: false,

  components: {
    DatePicker
  },

  props: {
    /** 是否直播 */
    live: {
      type: Boolean,
      default: true
    },

    /** 窗口索引 */
    windowIndex: {
      type: Number,
      default: 1
    },

    showCloseButton: {
      type: Boolean,
      default: false
    },

    videoInfo: Object
  },

  data () {
    this.playerInstance = null;
    this.currZoomLevel = 2;
    this.ctx = null;
    this.playbackList = [];

    return {
      isPlayerMouseenter: false,

      /** 正在播放 */
      isPlaying: false,

      /** 静音 */
      isMute: true,

      /** 正在录屏 */
      isRecording: false,

      /** 录制持续时间 */
      recordingTime: '00:00',

      /** 是否全屏 */
      isFullscreen: false,

      /** 是否在对话 */
      isTalking: false,

      /** 云台控制按钮 */
      ptzButtons: [
        { name: '左上', value: 'TL', show: false },
        { name: '上', value: 'up', show: true },
        { name: '右上', value: 'TR', show: false },
        { name: '左', value: 'left', show: true },
        { name: '自动', value: 'AUTO', show: true },
        { name: '右', value: 'right', show: true },
        { name: '右下', value: 'BL', show: false },
        { name: '下', value: 'dowm', show: true },
        { name: '左下', value: 'BR', show: false }
      ],

      showEZoomPanel: false,
      showVolumePanel: false,
      showPlayRatePanel: false,
      volume: 0,
      showDatePicker: false,
      playbackDate: null,
      PTZSpeed: 50,
      playSpeed: 1,
      playSpeedList: [
        { value: 0.5 },
        { value: 1 },
        { value: 2 },
        { value: 4 }
      ],

      /** 播放地址 */
      videoURL: ''
    };
  },

  mounted () {
    this.createPlayerInstance();
    this.init();
    this.onFullscreenChange();
    window.addEventListener('resize', this.resize, false);
  },

  beforeDestroy () {
    /** 清除保活定时器 */
    clearTimeout(this._liveKeepAliveTimer);
    clearTimeout(this._playbackKeepAliveTimer);
    window.removeEventListener('resize', this.resize, false);

    this.destroyPlayerInstance();
    this.offFullscreenChange();
  },

  methods: {
    /** 初始化 */
    init () {
      if (this.live) {
        this._reqLive();
      } else {
        let playbackDate = fmtDate(new Date());

        if (this.videoInfo) {
          if (this.videoInfo.startPlayTime) {
            playbackDate = fmtDate(new Date(replaceSlash(this.videoInfo.startPlayTime)));
          }
        }

        this.playbackDate = playbackDate;

        this.setAxisOptions({
          startPlayTime: playbackDate
        });
        this._reqPlaybackList(playbackDate);
      }
    },

    /** 创建播放器实例 */
    createPlayerInstance () {
      const playerInstance = this.playerInstance = new window.Jessibuca({
        decoder: process.env.NODE_ENV === 'development' ? '/player/decoder.js' : '/detect/player/decoder.js',
        container: this.$refs.videoCanvasRef,
        videoBuffer: 0.1,
        isResize: false,
        text: '',
        loadingText: '加载中',
        debug: false,
        forceNoOffscreen: true,
        isNotMute: false,
        isFlv: true,
        timeout: 10,
        useMSE: false
      });

      this.$emit('player-created', playerInstance);

      /** 触发播放事件 */
      playerInstance.on('play', () => {
        this.isPlaying = true;
        this.isMute = playerInstance.isMute();
        this._playDuration = 0;
      });

      /** 触发暂停事件 */
      playerInstance.on('pause', () => {
        this.isPlaying = false;
      });

      /** 触发声音事件，返回boolean值 */
      playerInstance.on('mute', () => {
        this.isMute = true;
      });

      /** 录制开始的事件 */
      playerInstance.on('recordStart', () => {
        this.isRecording = true;
      });

      /** 录制结束的事件 */
      playerInstance.on('recordEnd', () => {
        this.isRecording = false;
      });

      function fmtRecordingTime (timestamp) {
        return `${padZero(Math.floor(timestamp / 60))}:${padZero(timestamp % 60)}`;
      }

      /** 录制的时候，返回的录制时长，1s一次 */
      playerInstance.on('recordingTimestamp', (ts) => {
        this.recordingTime = fmtRecordingTime(ts);
      });

      if (!this.live) {
        /** 当前视频帧pts，单位毫秒ms */
        playerInstance.on('timeUpdate', (ts) => {
          const t = parseInt(ts / 1000);
          let diff = t - this._playDuration;

          if (diff > 0 && !this.isHandleAxisTime) {
            diff = diff * AxisZoomInfoOptions[this.currZoomLevel].timePer;
            this.setAxisRunningPosition(this.currPosition + diff);
            this._playDuration = t;
          }
        });
      }

      /** 错误信息 */
      playerInstance.on('error', (error) => {
        console.log('Player Error:', error);
      });
    },

    /** 销毁播放器实例 */
    destroyPlayerInstance () {
      if (this.playerInstance) {
        this.playerInstance.destroy();
      }

      if (!this.live) {
        clearTimeout(this._playbackKeepAliveTimer);
        if (this.videoURL) {
          this._reqStopPlayback();
        }
      } else {
        //
      }

      this.isPlaying = false;
      this.isMute = true;
      this.isRecording = false;
      this.isTalking = false;
      this.volume = 0;
      this.$emit('player-destroyed');
    },

    onPlayerMouseenter () {
      this.isPlayerMouseenter = true;
    },

    onPlayerMouseleave () {
      this.isPlayerMouseenter = false;
    },

    /** 更新播放窗口大小 */
    resize () {
      if (this.playerInstance) {
        this.playerInstance.resize();
      }

      if (!this.live) {
        const { middle } = this.getTimeAxisThreePoint();

        this.isHandleAxisTime = true;
        this.setStartPlayTime(new Date(middle));
        this.updateProgressCanvasSize();
        this.resetAxisRunningPosition();
        this.drawProgress();
        this.isHandleAxisTime = false;
        console.log(middle);
      }
    },

    /** 双击全屏 */
    onDblclickVideoArea () {
      if (this.isFullscreen) {
        this.exitFullscreen();
      } else {
        this.fullscreen();
      }
    },

    updateEZoomOutlineRect (left, top, width, height) {
      Object.assign(this.$refs.EZoomOutlineRef.style, {
        top: top + 'px',
        left: left + 'px',
        width: width + 'px',
        height: height + 'px'
      });
    },

    transformVideoCanvas (offsetX, offsetY, scale) {
      const videoCanvasRef = this.$refs.videoCanvasRef;

      videoCanvasRef && (videoCanvasRef.style.transform = `matrix(${scale}, 0, 0, ${scale}, ${Math.min(offsetX, 0)}, ${Math.min(offsetY, 0)})`);
    },

    transformVideoCanvasReset () {
      this._scale = 1;
      this._offsetX = 0;
      this._offsetY = 0;
      this.transformVideoCanvas(0, 0, 1);
    },

    onEZoomPanelMousedown (evt) {
      this._startX = evt.clientX;
      this._startY = evt.clientY;
      this._ratio = null;
      this._isEZoomPanelMousedown = true;

      on(document, 'mousemove', this._onEZoomPanelMousemove);
      on(document, 'mouseup', this._onEZoomPanelMouseup);
    },

    _onEZoomPanelMousemove (evt) {
      if (!this._isEZoomPanelMousedown) {
        return;
      }

      const { _startX, _startY } = this;
      const rect = this.$refs.EZoomPanelRef.getBoundingClientRect();
      let top = Math.min(_startY, evt.clientY) - rect.top;
      let left = Math.min(_startX, evt.clientX) - rect.left;
      let width = Math.abs(evt.clientX - _startX);
      let height = Math.abs(evt.clientY - _startY);

      if (width < 16 || height < 16) {
        return;
      }

      if (left < 0) {
        left = 0;
        width = _startX - rect.left;
      } else if (left > rect.width - width) {
        width = rect.width - left;
      }

      if (top < 0) {
        top = 0;
        height = _startY - rect.top;
      } else if (top > rect.height - height) {
        height = rect.height - top;
      }

      this._centerX = parseInt(left + width / 2, 10);
      this._centerY = parseInt(top + height / 2, 10);

      this.updateEZoomOutlineRect(left, top, width, height);

      this._ratio = width / rect.width;

      if (evt.clientX < _startX) {
        this._ratio = -1 * this._ratio;
      }
    },

    _onEZoomPanelMouseup () {
      this._isEZoomPanelMousedown = false;

      if (this._offsetX == null || this._offsetY == null) {
        this._offsetX = 0;
        this._offsetY = 0;
      }

      if (this._scale == null) {
        this._scale = 1;
      }

      this.updateEZoomOutlineRect(-10, -10, 0, 0);

      if (this._ratio !== null) {
        if (this._ratio < 0) {
          this.transformVideoCanvasReset();
        } else {
          const rect = this.$refs.EZoomPanelRef.getBoundingClientRect();
          const lastScale = this._scale;

          this._scale = Math.min(this._scale + this._ratio, 4);
          this._offsetX = (this._offsetX + this._centerX) / (lastScale * rect.width) * (rect.width * this._scale) - this._centerX;
          this._offsetY = (this._offsetY + this._centerY) / (lastScale * rect.height) * (rect.height * this._scale) - this._centerY;
        }

        this.transformVideoCanvas(-this._offsetX, -this._offsetY, this._scale);
      }

      off(document, 'mousemove', this._onEZoomPanelMousemove);
      off(document, 'mouseup', this._onEZoomPanelMouseup);
    },

    /** 点击播放按钮 */
    onClickVideoPlay () {
      if (this.videoURL && this.playerInstance) {
        this.transformVideoCanvasReset();
        this.setVolume(this.volume);
        this.playerInstance.play(this.videoURL);
      }
    },

    /** 点击暂停按钮 */
    onClickVideoPause () {
      if (this.playerInstance) {
        if (this.playerInstance.isPlaying()) {
          this.playerInstance.pause();
        }
      }
    },

    /** 点击声音按钮 */
    onClickVideoSound () {
      if (this.playerInstance) {
        if (!this.LastVolume) {
          this.LastVolume = 50;
        }
        this.setVolume(this.LastVolume);
      }
    },

    /** 点击静音按钮 */
    onClickVideoMute () {
      if (this.playerInstance) {
        this.LastVolume = this.volume;
        this.setVolume(0);
      }
    },

    onVolumeMouseenter () {
      clearTimeout(this._volumeShowTimer);
      this.showVolumePanel = true;
    },

    onVolumeMouseleave () {
      this._volumeShowTimer = setTimeout(() => {
        this.showVolumePanel = false;
        this._isVolumeMousedown = false;
      }, 200);
    },

    /** 设置音量 */
    setVolume (value) {
      const volume = Math.min(Math.max(0, parseInt(value)), 100);

      this.isMute = volume <= 0;
      this.volume = volume;
      /** 设置音量大小，取值 0 — 1 */
      this.playerInstance.setVolume(Number((volume / 100).toFixed(1)));
    },

    onVolumeMousedown (evt) {
      const rect = this.$refs.volumeLevelRef.getBoundingClientRect();

      evt.preventDefault();

      this._isVolumeMousedown = true;
      this._volumeLevelbottom = rect.bottom;

      this.setVolume(this._volumeLevelbottom - evt.clientY);

      on(this.$el, 'mousemove', this._onVolumeMousemove);
      on(this.$el, 'mouseup', this._onVolumeMouseup);
    },

    _onVolumeMousemove (evt) {
      if (!this._isVolumeMousedown) {
        return;
      }
      this.setVolume(this._volumeLevelbottom - evt.clientY);
    },

    _onVolumeMouseup () {
      this._isVolumeMousedown = false;

      off(this.$el, 'mousemove', this._onVolumeMousemove);
      off(this.$el, 'mouseup', this._onVolumeMouseup);
    },

    /** 点击对讲按钮 */
    onClickVideoTalk () {
      return this.$message.warning('浏览器不支持音频输入');
    },

    onPTZSpeedInput (evt) {
      let value = evt.target.value.replace(/[^\d]/g, '');

      if (value) {
        value = Math.max(0, Math.min(+value, 100));
      }

      this.PTZSpeed = String(value);
    },

    /** 云台控制 */
    onPTZControlMousedown (direction, command) {
      if (!this.playerInstance || !this.playerInstance.isPlaying()) {
        return;
      }
      this._reqPTZControl(direction, command);
    },

    onPTZControlMouseup (direction, command) {
      if (!this.playerInstance || !this.playerInstance.isPlaying()) {
        return;
      }
      this._reqPTZControl(direction, command);
    },

    /** 点击电子放大按钮 */
    onClickVideoEZoom () {
      if (!this.videoURL || !this.playerInstance) {
        return;
      }

      if (this.showEZoomPanel) {
        this.transformVideoCanvasReset();
      }
      this.showEZoomPanel = !this.showEZoomPanel;
    },

    /** 点击截图按钮 */
    onClickVideoCapture () {
      if (!this.videoURL || !this.playerInstance) {
        return;
      }

      this.playerInstance.screenshot(Date.now(), 'png', 1);
    },

    /** 点击录屏按钮 */
    onClickVideoRecord () {
      if (this.isRecording) {
        this.stopRecord();
      } else {
        this.startRecord();
      }
    },

    /** 开始录屏 */
    startRecord () {
      if (this.playerInstance) {
        if (this.playerInstance.isPlaying()) {
          this.recordingTime = '00:00';
          this.playerInstance.startRecord(Date.now(), 'mp4');
        }
      }
    },

    /** 停止录屏 */
    stopRecord () {
      if (this.playerInstance) {
        if (this.playerInstance.isRecording()) {
          this.playerInstance.stopRecordAndSave();
        }
      }
    },

    /** 点击播放倍数按钮 */
    onClickVideoPlayRate (value) {
      if (!this.playerInstance || !this.videoURL) {
        return;
      }
      this._reqPlaySpeed(value);
    },

    onPlayRateMouseenter () {
      clearTimeout(this._playRateTimer);
      this.showPlayRatePanel = true;
    },

    onPlayRateMouseleave () {
      this._playRateTimer = setTimeout(() => {
        this.showPlayRatePanel = false;
      }, 200);
    },

    /** 点击全屏按钮 */
    onClickVideoFullscreen () {
      this.fullscreen();
    },

    /** 检测全屏 */
    checkFullscreen () {
      this.isFullscreen = (document.fullscreen || document.webkitIsFullScreen || document.mozFullScreen || false);

      return this.isFullscreen;
    },

    /** 全屏 */
    fullscreen () {
      const el = this.$el;

      if (el.requestFullScreen) {
        el.requestFullScreen();
      } else if (el.webkitRequestFullScreen) {
        el.webkitRequestFullScreen();
      } else if (el.mozRequestFullScreen) {
        el.mozRequestFullScreen();
      }
    },

    /** 点击退出全屏按钮 */
    onClickVideoExitFullscreen () {
      this.exitFullscreen();
    },

    /** 退出全屏 */
    exitFullscreen () {
      if (this.isFullscreen) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitCancelFullScreen) {
          document.webkitCancelFullScreen();
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
        }
      }
    },

    onFullscreenChange () {
      on(this.$el, 'fullscreenchange', this.checkFullscreen);
      on(this.$el, 'webkitfullscreenchange', this.checkFullscreen);
      on(this.$el, 'mozfullscreenchange', this.checkFullscreen);
    },

    offFullscreenChange () {
      off(this.$el, 'fullscreenchange', this.checkFullscreen);
      off(this.$el, 'webkitfullscreenchange', this.checkFullscreen);
      off(this.$el, 'mozfullscreenchange', this.checkFullscreen);
    },

    /** 打开日期选择器 */
    openDatePicker (evt) {
      evt.stopPropagation();
      this.showDatePicker = !this.showDatePicker;
    },

    onDatePickerChange (date) {
      this.playbackDate = date;
      this.showDatePicker = false;
      this._reqPlaybackList(`${date} 00:00:00`);
    },

    /** 放大时间范围 */
    onProgressZoomIn () {
      if (this.currZoomLevel >= AxisZoomInfoOptions.length - 1) {
        return;
      }

      this.isHandleAxisTime = true;

      const { middle } = this.getTimeAxisThreePoint();

      this.setStartPlayTime(new Date(middle));

      this.currZoomLevel++;

      this.resetAxisRunningPosition();
      this.setAxisRunningPosition(this.currPosition);
      this.isHandleAxisTime = false;
      // TODO...
    },

    /** 缩小时间范围 */
    onProgressZoomOut () {
      if (this.currZoomLevel <= 0) {
        return;
      }

      this.isHandleAxisTime = true;

      const { middle } = this.getTimeAxisThreePoint();

      this.setStartPlayTime(new Date(middle));

      this.currZoomLevel--;

      this.resetAxisRunningPosition();
      this.setAxisRunningPosition(this.currPosition);
      this.isHandleAxisTime = false;
      // TODO...
    },

    resetAxisRunningPosition () {
      const { startPlayTime, fromAxisTime, viewWidth, currZoomLevel } = this;

      if (!startPlayTime) {
        return;
      }

      const zoomLevelInfo = AxisZoomInfoOptions[currZoomLevel];
      const center = (viewWidth / 2 / zoomLevelInfo.timePer) * 1000;

      this.currPosition = zoomLevelInfo.alignTickMark(
        toSeconds(startPlayTime.getTime() - fromAxisTime.getTime() - center) * zoomLevelInfo.timePer
      );
    },

    setAxisRunningPosition (value) {
      this.currPosition = AxisZoomInfoOptions[this.currZoomLevel].alignTickMark(value);
      this.drawProgress();
    },

    onCanvasMousedown (evt) {
      this.touchStartX = evt.clientX;
      this.startValue = this.currPosition;
      this.isHandleAxisTime = true;

      on(document, 'mousemove', this._onCanvasMousemove);
      on(document, 'mouseup', this._onCanvasMouseup);
    },

    _onCanvasMousemove (evt) {
      requestAnimationFrame(() => {
        this.setAxisRunningPosition(this.startValue + this.touchStartX - evt.clientX);
      });
    },

    _onCanvasMouseup (evt) {
      const { middle } = this.getTimeAxisThreePoint();

      if (!this.isHandleAxisTime || Math.abs(evt.clientX - this.touchStartX) < 1) {
        return;
      }

      this.isHandleAxisTime = false;

      if (this.playbackList.length) {
        const time = new Date(middle).getTime();
        const result = this.playbackList.find(item => item.startTime <= time && time <= item.endTime);

        if (result) {
          const playTime = fmtDate(new Date(middle));

          this.currPlaybackIndex = result.index;
          this.playStartAt = playTime.replace(/[-\s:]/g, '');
          this.playEndAt = result.endAt;
          this.setStartPlayTime(new Date(middle), true);
          this._reqPlayback();
        } else {
          this.onClickVideoPause();
          this._reqStopPlayback();
        }
      }

      off(document, 'mousemove', this._onCanvasMousemove);
      off(document, 'mouseup', this._onCanvasMouseup);
    },

    setStartPlayTime (value, render) {
      let t;

      if (!value) {
        t = new Date();
      } else if (typeof value === 'string') {
        t = new Date(replaceSlash(value));
      } else if (typeof value === 'object' && value instanceof Date) {
        t = value;
      }

      console.log('Current StartPlayTime: ', fmtDate(t));

      this.startPlayTime = t;
      this.fromAxisTime = new Date(t.getFullYear(), t.getMonth(), t.getDate(), 0, 0, 0);

      if (render) {
        this.resetAxisRunningPosition();
        this.drawProgress();
      }
    },

    setAxisOptions (options = {}) {
      this.updateProgressCanvasSize();
      this.currZoomLevel = 2;

      this.setStartPlayTime(options.startPlayTime, true);
    },

    updateProgressCanvasSize () {
      const progressWrapRef = this.$refs.progressWrapRef;
      const progressCanvasRef = this.$refs.progressCanvasRef;

      if (!progressWrapRef || !progressCanvasRef) {
        return;
      }

      this.ctx = progressCanvasRef.getContext('2d');

      this.viewWidth = progressWrapRef.clientWidth;
      this.viewHeight = progressWrapRef.clientHeight;

      progressCanvasRef.width = this.viewWidth * DPR;
      progressCanvasRef.height = this.viewHeight * DPR;
      progressCanvasRef.style.width = `${this.viewWidth}px`;
      progressCanvasRef.style.height = `${this.viewHeight}px`;

      this.ctx.scale(DPR, DPR);
    },

    /** 获取时间轴起点、中点、终点时间 */
    getTimeAxisThreePoint () {
      const { fromAxisTime, currPosition, viewWidth, currZoomLevel } = this;
      const { timePer } = AxisZoomInfoOptions[currZoomLevel];
      const start = Math.round(fromAxisTime.getTime() + currPosition / timePer * 1000);
      const end = Math.round(start + viewWidth / timePer * 1000);
      const middle = Math.round(start + (end - start) / 2);

      return { start, end, middle };
    },

    /** 计算可视范围 */
    calcBoundingRect (callback) {
      const { timePer } = AxisZoomInfoOptions[this.currZoomLevel];
      const { start, end } = this.getTimeAxisThreePoint();

      this.playbackList.forEach(function (item) {
        if (item.startTime > end || item.endTime < start) {
          return;
        }

        const x1 = Math.max(item.startTime, start);
        const x2 = Math.min(item.endTime, end);
        const l = Math.round(toSeconds(x1 - start) * timePer);
        const w = Math.round(toSeconds(x2 - x1) * timePer);

        callback(item, l, w);
      });
    },

    /** 绘制回放列表区间 */
    drawPlaybackShapes () {
      const { ctx, viewHeight } = this;

      ctx.save();
      ctx.beginPath();
      ctx.fillStyle = 'rgba(23, 136, 241, .5)';

      this.calcBoundingRect(function (item, left, width) {
        ctx.fillRect(left, 0, width, viewHeight);
      });

      ctx.restore();
    },

    /** 绘制中间点 */
    drawCenterSplitLine () {
      const { ctx, viewWidth, viewHeight, currZoomLevel } = this;
      const { alignTickMark } = AxisZoomInfoOptions[currZoomLevel];
      const centerX = alignTickMark(viewWidth / 2);

      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = 'rgb(23, 136, 241)';
      ctx.lineWidth = 2;
      ctx.moveTo(centerX, 0);
      ctx.lineTo(centerX, viewHeight);
      ctx.stroke();
      ctx.restore();
    },

    /** 绘制进度 */
    drawProgress () {
      const { ctx, viewWidth, viewHeight, currZoomLevel } = this;
      const { itemWidth, divider, timeSpan, fmtTickText } = AxisZoomInfoOptions[currZoomLevel];
      const currPosition = parseInt(this.currPosition);
      let offset = 0;

      if (currPosition > 0) {
        offset = itemWidth - currPosition % itemWidth;
      } else if (currPosition < 0) {
        offset = -itemWidth - currPosition % itemWidth;
      }

      ctx.clearRect(0, 0, viewWidth, viewHeight);

      if (this.playbackList.length) {
        this.drawPlaybackShapes();
      }

      ctx.beginPath();
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgb(255, 255, 255)';
      ctx.strokeStyle = 'rgb(255, 255, 255)';
      ctx.lineWidth = 1;

      for (let i = offset; i < viewWidth; i += itemWidth) {
        const scaleNumber = i + currPosition;

        ctx.moveTo(i, 3);

        if (scaleNumber % (divider * itemWidth) === 0) {
          let value = scaleNumber / (divider * itemWidth) * timeSpan;

          if (value < 0) {
            value = Math.abs((value % ONE_DAY_SECONDS) + ONE_DAY_SECONDS);
          }
          ctx.fillText(fmtTickText(value), i, 35);
          ctx.lineTo(i, 20);
        } else {
          ctx.lineTo(i, 10);
        }
      }

      ctx.stroke();
      this.drawCenterSplitLine();
    },

    /** 直播 后台接口 */
    async _reqLive (keepAlive) {
      clearTimeout(this._liveKeepAliveTimer);

      try {
        const params = {
          ...this.videoInfo,
          protocol: 'flv',
          type: keepAlive ? 'keepalive' : ''
        };

        const { data } = await EasyCVRChannelService.live(params);

        if (data.code === 200) {
          const { entity } = data.data;
          const _videoURL = this.videoURL;

          this.videoURL = entity.url;

          setTimeout(() => {
            if (!keepAlive) {
              if (_videoURL !== this.videoURL || (this.playerInstance && !this.playerInstance.isPlaying())) {
                this.onClickVideoPlay();
              }
            }
          }, 200);

          this._liveKeepAliveTimer = setTimeout(() => {
            if (this.videoURL) {
              this._reqLive(true);
            } else {
              clearTimeout(this._liveKeepAliveTimer);
            }
          }, 1000 * 10);
        }
      } catch (e) {
        console.log(e);
      }
    },

    /** 获取回放列表 后台接口 */
    async _reqPlaybackList (date) {
      if (!date) {
        return;
      }

      clearTimeout(this._playbackKeepAliveTimer);
      this._reqStopPlayback();

      this.currPlaybackIndex = 0;
      this.playStartAt = '';
      this.playEndAt = '';
      this.videoURL = null;

      const [dd, tt = '00:00:00'] = date.split(/\s+/);
      const [hh = '00', mm = '00', ss = '00'] = tt.split(':');
      let startPlayTime = `${dd} ${hh}:${mm}:${ss}`;
      const _startPlayTime = new Date(replaceSlash(startPlayTime)).getTime();

      try {
        const { data } = await EasyCVRChannelService.queryPlaybackList({
          ...this.videoInfo,
          protocol: 'flv',
          date: dd
        });

        if (data.code === 200) {
          const { tableList = [] } = data.data;

          if (!tableList || !tableList.length) {
            this.$message.warning('暂无数据');
          }

          const playbackList = this.playbackList = (tableList || []).map((item, index) => {
            return {
              ...item,
              startTime: toDate(item.startAt),
              endTime: toDate(item.endAt),
              index
            };
          });

          if (playbackList.length) {
            const result = playbackList.find(item => item.startTime <= _startPlayTime && _startPlayTime <= item.endTime);

            if (result) {
              this.currPlaybackIndex = result.index;
              this.playStartAt = startPlayTime.replace(/[^0-9]/g, '');
              this.playEndAt = result.endAt;
            } else {
              this.playStartAt = playbackList[0].startAt;
              this.playEndAt = playbackList[0].endAt;
              startPlayTime = fmtDate(new Date(playbackList[0].startTime));
            }
          }

          this.setAxisOptions({
            startPlayTime
          });

          if (this.playStartAt && this.playEndAt) {
            this._reqPlayback();
          }
        }
      } catch (e) {
        console.log(e);
      }
    },

    /** 回放 后台接口 */
    async _reqPlayback (keepAlive) {
      clearTimeout(this._playbackKeepAliveTimer);

      if (!keepAlive) {
        await this._reqStopPlayback();
      }

      try {
        const video = this.playbackList[this.currPlaybackIndex];
        const { data } = await EasyCVRChannelService.playback({
          ...this.videoInfo,
          channel: this.videoInfo.channelId,
          url: this.videoURL || '',
          duration: video.duration,
          file: video.name,
          stime: this.playStartAt,
          etime: this.playEndAt,
          protocol: 'flv'
        });

        if (data.code === 200) {
          this.videoURL = data.data.entity;

          if (!keepAlive) {
            setTimeout(() => {
              this.onClickVideoPlay();
            }, 200);
          }

          this._playbackKeepAliveTimer = setTimeout(() => {
            if (this.videoURL) {
              this._reqPlayback(true);
            } else {
              clearTimeout(this._playbackKeepAliveTimer);
            }
          }, 1000 * 6);
        }
      } catch (e) {
        console.log(e);
      }
    },

    /** 停止回放 后台接口 */
    async _reqStopPlayback () {
      clearTimeout(this._playbackKeepAliveTimer);

      try {
        await EasyCVRChannelService.stopPlayback({
          ...this.videoInfo,
          stream_type: 'playback',
          protocol: 'flv',
          url: this.videoURL
        });
      } catch (e) {
        console.log(e);
      } finally {
        this.videoURL = null;
      }
    },

    /** 云台控制 后台接口 */
    async _reqPTZControl (direction, command) {
      try {
        const { data } = await EasyCVRChannelService.ptzControl({
          ...this.videoInfo,
          channel: this.videoInfo.channelId,
          device: this.videoInfo.deviceId,
          speed: this.PTZSpeed,
          command,
          direction
        });

        if (data.code === 200) {
          this._reqLive();
        }
      } catch (e) {
        console.log(e);
      }
    },

    /** 回放速度 后台接口 */
    async _reqPlaySpeed (scale) {
      try {
        const video = this.playbackList[this.currPlaybackIndex];
        const { data } = await EasyCVRChannelService.playbackControl({
          ...this.videoInfo,
          channel: this.videoInfo.channelId,
          device: this.videoInfo.deviceId,
          protocol: 'flv',
          command: 'scale',
          url: this.videoURL,
          backurl: this.videoURL,
          scale,
          duration: video.duration,
          file: video.name,
          stime: this.playStartAt,
          etime: this.playEndAt
        });

        if (data.code === 200) {
          //
        }
      } catch (e) {
        console.log(e);
      }
    }
  }
};
</script>
