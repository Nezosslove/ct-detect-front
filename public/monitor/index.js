;(function ($, WebVideoCtrl) {
  const topWindow = window.top
  const noop = function () {}

  const isDef = function (val) {
    return val !== null && val !== undefined
  }

  const isFunction = function (val) {
    return typeof val === 'function'
  }

  const toEven = function (val) {
    return val < 10 ? '0' + val : val
  }

  function mitt (all) {
    all = all || new Map()

    return {
      all,

      on (type, handler) {
        const handlers = all.get(type)

        if (handlers) {
          handlers.push(handler)
        } else {
          all.set(type, [handler])
        }
      },

      off (type, handler) {
        const handlers = all.get(type)

        if (handlers) {
          if (handler) {
            handlers.splice(handlers.indexOf(handler) >>> 0, 1)
          } else {
            all.set(type, [])
          }
        }
      },

      emit (type, evt) {
        let handlers = all.get(type)

        if (handlers) {
          handlers.slice().map((handler) => {
            handler(evt)
          })
        }

        handlers = all.get('*')

        if (handlers) {
          handlers.slice().map((handler) => {
            handler(type, evt)
          })
        }
      }
    }
  }

  /** 日期选择 */
  function useDatePicker (options) {
    options = options || {}

    let curDate = options.date ? new Date(options.date) : new Date(),
      year = curDate.getFullYear(),
      month = curDate.getMonth(),
      currentYear = curDate.getFullYear(),
      currentMonth = curDate.getMonth(),
      currentDay = curDate.getDate(),
      today = new Date().getTime(),
      todayFmt = joinDate(currentYear, currentMonth + 1, currentDay),
      activeDate = '',
      el = typeof options.el === 'string' ? document.querySelector(options.el) : options.el,
      onSelect = options.onSelect || function () {},
      $body = null,
      $viewSelected = null

    function joinDate () {
      return [].slice.call(arguments).map(value => toEven(value)).join('-')
    }

    function setSelected (target) {
      activeDate = target.title
      $(target).parent().addClass('is-selected').siblings().removeClass('is-selected')
      onSelect(activeDate)
    }

    function prevMonth () {
      if (month - 1 < 0) {
        year -= 1
        month = 11
      } else {
        month -= 1
      }
      render()
    }

    function prevYear () {
      year -= 1
      render()
    }

    function nextMonth () {
      if (month + 1 > 11) {
        year += 1
        month = 0
      } else {
        month += 1
      }
      render()
    }

    function nextYear () {
      year += 1
      render()
    }

    function bindEvent (el) {
      el.bind('click', function (e) {
        switch (e.target.dataset.btn) {
          case 'date':
            setSelected(e.target)
            break
          case 'nextMonth':
            nextMonth()
            break
          case 'nextYear':
            nextYear()
            break
          case 'prevMonth':
            prevMonth()
            break
          case 'prevYear':
            prevYear()
            break
          default:
            break
        }
      })
    }

    function init () {
      el.html(`
                <div class="iPlayer-datepicker">
                    <div class="iPlayer-datepicker__header">
                        <div>
                            <span>
                                <svg class="iPlayer-svg-icon" data-btn="prevYear"><use href="#iPlayer-svg-icon__arrow_left_double"></use></svg>
                            </span>
                            <span>
                                <svg class="iPlayer-svg-icon" data-btn="prevMonth"><use href="#iPlayer-svg-icon__arrow_left"></use></svg>
                            </span>
                        </div>
                        <div class="iPlayer-datepicker__view-selected"></div>
                        <div>
                            <span>
                                <svg class="iPlayer-svg-icon" data-btn="nextMonth"><use href="#iPlayer-svg-icon__arrow_right"></use></svg>
                            </span>
                            <span>
                                <svg class="iPlayer-svg-icon" data-btn="nextYear"><use href="#iPlayer-svg-icon__arrow_right_double"></use></svg>
                            </span>
                        </div>
                    </div>
                    <div class="iPlayer-datepicker__week">
                        <span>日</span>
                        <span>一</span>
                        <span>二</span>
                        <span>三</span>
                        <span>四</span>
                        <span>五</span>
                        <span>六</span>
                    </div>
                    <div class="iPlayer-datepicker__body"></div>
                </div>
            `)

      $body = el.find('.iPlayer-datepicker__body')
      $viewSelected = el.find('.iPlayer-datepicker__view-selected')
      bindEvent(el.find('.iPlayer-datepicker'))
      render()
    }

    function render () {
      let fullDay = new Date(year, month + 1, 0).getDate(),
        startWeek = new Date(year, month, 1).getDay(),
        total = (fullDay + startWeek) % 7 === 0 ? (fullDay + startWeek) : fullDay + startWeek + (7 - (fullDay + startWeek) % 7),
        lastMonthDay = new Date(year, month, 0).getDate(),
        str = ''

      for (let i = 0; i < total; i++) {
        const nowDate = joinDate(year, month + 1, (i + 1 - startWeek))

        if (i < startWeek) {
          str += `<div style="visibility: hidden;"><span>${lastMonthDay - startWeek + 1 + i}</span></div>`
        } else if (i < (startWeek + fullDay)) {
          const disabled = new Date(`${nowDate} 00:00:00`).getTime() > today
          let addClass = ''

          activeDate === nowDate && (addClass = 'is-selected')
          nowDate === todayFmt && (addClass = 'is-today')

          if (disabled) {
            addClass += ' is-disabled'
          }
          str += `<div class="${addClass}"><span data-btn="date" title="${nowDate}">${i + 1 - startWeek}</span></div>`
        } else {
          str += `<div style="visibility: hidden;"><span>${i + 1 - (startWeek + fullDay)}</span></div>`
        }
      }

      $body.html(str)
      $viewSelected.html(joinDate(year, month + 1))
    }

    init();

    return { prevMonth, prevYear, nextMonth, nextYear }
  }

  function usePlayerUtils (options) {
    options = options || {}

    const isDev = !options.isProd
    const isLive = options.live
    const _$szDeviceIdentifyList = new Set()
    let _$windowInfoList = []
    let _$iWndIndex = 0

    function print (message) {
      if (isDev) {
        if (isFunction(message)) {
          message = message()
        }
        console.log(message)
      }
    }

    function getWindowStatus (iWndIndex) {
      if (!isDef(iWndIndex)) {
        iWndIndex = 0
      }
      return WebVideoCtrl.I_GetWindowStatus(iWndIndex)
    }

    function getWindowInfo (iWndIndex) {
      return _$windowInfoList.find(item => item.iWndIndex === iWndIndex)
    }

    return {
      mitt: mitt(),

      /** 检查浏览器是否支持无插件 */
      supportNoPlugin () {
        return WebVideoCtrl.I_SupportNoPlugin()
      },

      /** 窗口分割数 */
      changeWndNum (type) {
        WebVideoCtrl.I_ChangeWndNum(parseInt(Math.ceil(Math.sqrt(type)), 10))
      },

      canHandle () {
        return _$windowInfoList.some(function (item) {
          return item.iWndIndex === _$iWndIndex
        })
      },

      /** 初始化插件参数及插入插件 */
      initPlugin (options = {}) {
        if (!this.supportNoPlugin()) {
          if (+window.WebVideoCtrl.I_CheckPluginInstall() === -1) {
            options.cbUnSupportedNoPlugin('您暂未安装播放插件')
            return
          }
        }

        const that = this

        _$windowInfoList = []
        _$iWndIndex = 0

        // WINDOW_COUNT
        WebVideoCtrl.I_InitPlugin(options.szWidth, options.szHeight, {
          szColorProperty: 'plugin-background:242424; sub-background:242424; sub-border:595959; sub-border-select:1788F1',
          iPackageType: 2,
          iWndowType: options.iWndowType || 1,
          bNoPlugin: true,
          bDebugMode: isDev,
          cbSelWnd (xmlDoc) {
            _$iWndIndex = parseInt($(xmlDoc).find("SelectWnd").eq(0).text(), 10)
            that.mitt.emit('window-selected', { iWndIndex: _$iWndIndex, iWndInfo: getWindowStatus(_$iWndIndex) })
          },
          cbInitPluginComplete () {
            WebVideoCtrl.I_InsertOBJECTPlugin(options.szContainerID)

            setTimeout(function () {
              options.cbInitPluginComplete()
            }, 200)
          }
        })
      },

      initWindowInfo (iWndIndex, options, callback) {
        if (!options) {
          return
        }

        _$windowInfoList.push({
          ...options,
          szDeviceIdentify: `${options.szIP}_${options.iPort}`,
          iAudioChannels: []
        })

        this.login(_$windowInfoList[_$windowInfoList.length - 1], function () {
          callback && callback()
        })
      },

      /** 登录设备 */
      login ({ szIP, iProtocol, iPort, szUserName, szPassword, szDeviceIdentify }, callback) {
        const iRet = WebVideoCtrl.I_Login(szIP, iProtocol || 1, iPort, szUserName, szPassword, {
          success () {
            _$szDeviceIdentifyList.add(szDeviceIdentify)

            setTimeout(function () {
              callback && callback()
            }, 30);

            print(function () {
              return szDeviceIdentify + ' 登录成功'
            })
          },
          error () {
            print(function () {
              return szDeviceIdentify + ' 登录失败'
            })
          }
        })

        if (-1 === +iRet) {
          setTimeout(function () {
            callback && callback()
          }, 30);
        }

        print(function () {
          if (-1 === +iRet) {
            return szDeviceIdentify + ' 已登录过'
          }
        })
      },

      /** 退出 */
      logout (szDeviceIdentify) {
        const logout = function (szDeviceIdentify) {
          if (!szDeviceIdentify) {
            return
          }

          if (0 === +WebVideoCtrl.I_Logout(szDeviceIdentify)) {
            _$szDeviceIdentifyList.delete(szDeviceIdentify)
          } else {
            print(function () {
              return szDeviceIdentify + ' 退出失败'
            })
          }
        }

        if (szDeviceIdentify) {
          logout(szDeviceIdentify)
        } else {
          Array.from(_$szDeviceIdentifyList).forEach(logout)
        }
      },

      /** 获取通道 */
      getChannelInfo (szDeviceIdentify) {
        function addChannel (type, id, name, bZero) {
          console.log(type, id, name, bZero)
        }

        /** 模拟通道 */
        WebVideoCtrl.I_GetAnalogChannelInfo(szDeviceIdentify, {
          async: false,
          success (xmlDoc) {
            const oChannels = $(xmlDoc).find('VideoInputChannel')

            $.each(oChannels, function (i) {
              let id = $(this).find('id').eq(0).text(),
                name = $(this).find('name').eq(0).text()
              if ('' === name) {
                name = 'Camera ' + (i < 9 ? '0' + (i + 1) : (i + 1))
              }
              addChannel('AnalogChannel', id, name, false)
            })
          },
          error () {
            print(function () {
              return szDeviceIdentify + ' 获取模拟通道失败'
            })
          }
        })

        /** 数字通道 */
        WebVideoCtrl.I_GetDigitalChannelInfo(szDeviceIdentify, {
          async: false,
          success (xmlDoc) {
            const oChannels = $(xmlDoc).find("InputProxyChannelStatus")

            $.each(oChannels, function (i) {
              let id = $(this).find("id").eq(0).text(),
                name = $(this).find("name").eq(0).text(),
                online = $(this).find("online").eq(0).text()
              if ('false' === online) {// 过滤禁用的数字通道
                return true
              }
              if ('' === name) {
                name = "IPCamera " + (i < 9 ? "0" + (i + 1) : (i + 1))
              }
              addChannel('DigitalChannel', id, name, false)
            })
          },
          error () {
            print(function () {
              return szDeviceIdentify + ' 获取数字通道失败'
            })
          }
        })

        /** 零通道 */
        WebVideoCtrl.I_GetZeroChannelInfo(szDeviceIdentify, {
          async: false,
          success (xmlDoc) {
            const oChannels = $(xmlDoc).find("ZeroVideoChannel")

            $.each(oChannels, function (i) {
              let id = $(this).find("id").eq(0).text(),
                name = $(this).find("name").eq(0).text()
              if ('' === name) {
                name = "Zero Channel " + (i < 9 ? "0" + (i + 1) : (i + 1))
              }
              if ('true' === $(this).find("enabled").eq(0).text()) {// 过滤禁用的零通道
                addChannel('ZeroChannel', id, name, true)
              }
            })
          },
          error () {
            print(function () {
              return '获取零通道失败'
            })
          }
        })
      },

      /** 获取端口 */
      getDevicePort (szDeviceIdentify) {
        const deviceInfo = {}
        const oPort = WebVideoCtrl.I_GetDevicePort(szDeviceIdentify)

        if (isDef(oPort)) {
          deviceInfo.devicePort = parseInt(oPort.iDevicePort, 10)
          deviceInfo.rtspPort = parseInt(oPort.iRtspPort, 10)

          print(function () {
            return szDeviceIdentify + ' 获取端口成功！'
          })
        } else {
          print(function () {
            return szDeviceIdentify + ' 获取端口失败！'
          })
        }
      },

      startRealPlay (iWndIndex, callback) {
        const that = this,
          oWndInfo = getWindowStatus(iWndIndex),
          result = _$windowInfoList.find(item => item.iWndIndex === iWndIndex)

        const startRealPlay = function () {
          const { iRtspPort, iStreamType, iChannelID, bZeroChannel, szDeviceIdentify } = result

          WebVideoCtrl.I_StartRealPlay(szDeviceIdentify, {
            iWndIndex,
            iRtspPort,
            iStreamType,
            iChannelID,
            bZeroChannel,
            success () {
              callback && callback()
              that.mitt.emit('startRealPlay', { iWndIndex, status: true })

              print(function () {
                return szDeviceIdentify + ' 开始预览成功'
              })
            },
            error (status) {
              that.mitt.emit('startRealPlay', { iWndIndex, status: false })

              print(function () {
                if (403 === status) {
                  return szDeviceIdentify + ' 设备不支持Websocket取流！'
                }
                return szDeviceIdentify + ' 开始预览失败！'
              })
            }
          })
        }

        /** 已经在播放了，先停止 */
        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_Stop({
            success () {
              startRealPlay()
            }
          })
        } else {
          startRealPlay()
        }
      },

      /** 停止预览 */
      stopRealPlay (iWndIndex, callback) {
        this.stop(iWndIndex, callback)
      },

      /** 停止 */
      stop (iWndIndex, callback) {
        const oWndInfo = getWindowStatus(iWndIndex),
          that = this

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_Stop({
            iWndIndex,
            success () {
              callback && callback()
              that.mitt.emit('stop', { iWndIndex: _$iWndIndex, status: true })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止成功！'
              })
            },
            error () {
              that.mitt.emit('stop', { iWndIndex: _$iWndIndex, status: false })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止失败！'
              })
            }
          });
        }
      },

      /** 暂停 */
      pause (iWndIndex) {
        const oWndInfo = getWindowStatus()

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_Pause({
            iWndIndex,
            success () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 暂停成功！'
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 暂停失败！'
              })
            }
          });
        }
      },

      /** 恢复 */
      resume (iWndIndex) {
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_Resume({
            iWndIndex,
            success () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 恢复成功！'
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 恢复失败！'
              })
            }
          });
        }
      },

      /** 开始回放 */
      startPlayback (iWndIndex, szStartTime, szEndTime, callback) {
        const result = _$windowInfoList.find(item => item.iWndIndex === iWndIndex),
          that = this,
          oWndInfo = getWindowStatus(iWndIndex),
          bChecked = false

        if (!result) {
          return
        }

        const { iRtspPort, iChannelID, bZeroChannel, szDeviceIdentify } = result

        if (null == szDeviceIdentify) {
          return
        }

        if (bZeroChannel) {// 零通道不支持回放
          return
        }

        const startPlayback = function () {
          if (bChecked) {// 启用转码回放
            WebVideoCtrl.I_StartPlayback(szDeviceIdentify, {
              iWndIndex,
              iRtspPort,
              iStreamType: 1,
              iChannelID,
              szStartTime,
              szEndTime,
              oTransCodeParam: {
                TransFrameRate: "14",// 0：全帧率，5：1，6：2，7：4，8：6，9：8，10：10，11：12，12：16，14：15，15：18，13：20，16：22
                TransResolution: "1",// 255：Auto，3：4CIF，2：QCIF，1：CIF
                TransBitrate: "19"// 2：32K，3：48K，4：64K，5：80K，6：96K，7：128K，8：160K，9：192K，10：224K，11：256K，12：320K，13：384K，14：448K，15：512K，16：640K，17：768K，18：896K，19：1024K，20：1280K，21：1536K，22：1792K，23：2048K，24：3072K，25：4096K，26：8192K
              },
              success () {
                callback && callback()
                that.mitt.emit('startPlayback', { iWndIndex, status: true })

                print(function () {
                  return szDeviceIdentify + ' 开始回放成功！'
                })
              },
              error (status) {
                that.mitt.emit('startPlayback', { iWndIndex, status: false })

                print(function () {
                  if (403 === status) {
                    return szDeviceIdentify + ' 设备不支持Websocket取流！'
                  } else {
                    return szDeviceIdentify + ' 开始回放失败！'
                  }
                })
              }
            })
          } else {
            WebVideoCtrl.I_StartPlayback(szDeviceIdentify, {
              iWndIndex,
              iRtspPort,
              iStreamType: 1,
              iChannelID,
              szStartTime,
              szEndTime,
              success () {
                callback && callback()
                that.mitt.emit('startPlayback', { iWndIndex, status: true })

                print(function () {
                  return szDeviceIdentify + ' 开始回放成功！'
                })
              },
              error (status) {
                that.mitt.emit('startPlayback', { iWndIndex, status: false })

                print(function () {
                  if (403 === status) {
                    return szDeviceIdentify + ' 设备不支持Websocket取流！'
                  } else {
                    return szDeviceIdentify + ' 开始回放失败！'
                  }
                })
              }
            });
          }
        }

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_Stop({
            iWndIndex,
            success () {
              startPlayback()
            }
          })
        } else {
          startPlayback()
        }
      },

      /** 停止回放 */
      stopPlayback (iWndIndex, callback) {
        this.stop(iWndIndex, callback)
      },

      /** 打开声音 */
      openSound (iWndIndex) {
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo)) {
          const allWndInfo = WebVideoCtrl.I_GetWindowStatus()

          for (let i = 0, iLen = allWndInfo.length; i < iLen; i++) {
            const oWndInfo = allWndInfo[i]

            if (oWndInfo.bSound) {
              WebVideoCtrl.I_CloseSound(oWndInfo.iIndex)
              break
            }
          }

          const iRet = WebVideoCtrl.I_OpenSound(iWndIndex)

          print(function () {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + ' 打开声音成功！'
            } else {
              return oWndInfo.szDeviceIdentify + ' 打开声音失败！'
            }
          })
        }
      },

      /** 关闭声音 */
      closeSound (iWndIndex) {
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo)) {
          const iRet = WebVideoCtrl.I_CloseSound(iWndIndex)

          print(function () {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + ' 关闭声音成功！'
            } else {
              return oWndInfo.szDeviceIdentify + ' 关闭声音失败！'
            }
          })
        }
      },

      /** 设置音量 */
      setVolume (iWndIndex, iVolume) {
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo)) {
          if (iVolume > 0) {
            if (!oWndInfo.bSound) {
              this.openSound(iWndIndex)
            }
          } else {
            if (oWndInfo.bSound) {
              this.closeSound(iWndIndex)
            }
          }

          const iRet = WebVideoCtrl.I_SetVolume(iVolume, iWndIndex)

          print(function () {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + '音量设置成功！'
            } else {
              return oWndInfo.szDeviceIdentify + '音量设置失败！'
            }
          })
        }
      },

      /** 抓图 */
      capturePic (iWndIndex) {
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo)) {
          const xmlDoc = WebVideoCtrl.I_GetLocalCfg()
          let szCaptureFileFormat = '0'

          if (xmlDoc != null) {
            szCaptureFileFormat = $(xmlDoc).find('CaptureFileFormat').eq(0).text()
          }

          const szPicName = oWndInfo.szDeviceIdentify + '_' + oWndInfo.iChannelID + '_' + Date.now()

          WebVideoCtrl.I2_CapturePic(szPicName + ('0' === szCaptureFileFormat ? '.jpg': '.bmp'), {
            iWndIndex,
            bDateDir: true
          }).then(function (){
            print(function () {
              return oWndInfo.szDeviceIdentify + ' 抓图成功！'
            })
          }, function (){
            print(function () {
              return oWndInfo.szDeviceIdentify + ' 抓图失败！'
            })
          })
        }
      },

      /** 开始录像 */
      startRecord (iWndIndex, callback) {
        const that = this
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo)) {
          const szChannelID = oWndInfo.iChannelID,
            szFileName = oWndInfo.szDeviceIdentify + '_' + szChannelID + '_' + Date.now()

          if (oWndInfo.bRecord) {
            return
          }

          WebVideoCtrl.I_StartRecord(szFileName, {
            iWndIndex,
            bDateDir: false,
            success () {
              callback && callback()

              that.mitt.emit('startRecord', { iWndIndex, status: true })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 开始录像成功！'
              })
            },
            error () {
              that.mitt.emit('startRecord', { iWndIndex, status: false })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 开始录像失败！'
              })
            }
          })
        }
      },

      /** 停止录像 */
      stopRecord (iWndIndex, callback) {
        const that = this
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo) && oWndInfo.bRecord) {
          WebVideoCtrl.I_StopRecord({
            iWndIndex,
            success () {
              callback && callback()

              that.mitt.emit('stopRecord', { iWndIndex, status: true })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止录像成功！'
              })
            },
            error () {
              that.mitt.emit('stopRecord', { iWndIndex, status: false })

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止录像失败！'
              })
            }
          })
        }
      },

      /** 获取对讲通道 */
      getAudioInfo (iWndIndex, callback) {
        const windowInfo = getWindowInfo(iWndIndex)

        if (!isDef(windowInfo)) {
          return
        }

        WebVideoCtrl.I_GetAudioInfo(windowInfo.szDeviceIdentify, {
          success (xmlDoc) {
            var oAudioChannels = $(xmlDoc).find("TwoWayAudioChannel")

            windowInfo.iAudioChannels = []

            $.each(oAudioChannels, function () {
              windowInfo.iAudioChannels.push(+$(this).find('id').eq(0).text())
            })

            callback && callback(windowInfo.iAudioChannels)

            print(function () {
              return windowInfo.szDeviceIdentify + ' 获取对讲通道成功！'
            })
          },
          error (status, xmlDoc) {
            print(function () {
              return windowInfo.szDeviceIdentify + ' 获取对讲通道失败！' + ' status: ' + status + ' xmlDoc: ' + xmlDoc
            })
          }
        })
      },

      /** 开始对讲 */
      startVoiceTalk (iWndIndex, callback) {
        const windowInfo = getWindowInfo(iWndIndex)
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo)) {
          if (windowInfo.iAudioChannels.length) {
            startVoiceTalk(windowInfo.iAudioChannels[0])
          } else {
            this.getAudioInfo(function (iAudioChannels) {
              startVoiceTalk(iAudioChannels[0])
            })
          }

          function startVoiceTalk (iAudioChannel) {
            windowInfo.iAudioChannel = iAudioChannel

            if (isNaN(iAudioChannel)) {
              alert('请选择对讲通道！')
              return
            }

            const iRet = WebVideoCtrl.I_StartVoiceTalk(oWndInfo.szDeviceIdentify, iAudioChannel)

            if (0 === +iRet) {
              callback && callback()
            }

            print(function () {
              if (0 === +iRet) {
                return oWndInfo.szDeviceIdentify + ` 开始对讲成功！（对讲通道：${iAudioChannel}）`
              } else {
                return oWndInfo.szDeviceIdentify + ` 开始对讲失败！（对讲通道：${iAudioChannel}）`
              }
            })
          }
        }
      },

      /** 停止对讲 */
      stopVoiceTalk (iWndIndex, callback) {
        const iRet = WebVideoCtrl.I_StopVoiceTalk()

        if (0 === +iRet) {
          callback && callback()
        }

        print(function () {
          const oWndInfo = getWindowStatus(iWndIndex)
          const windowInfo = getWindowInfo(iWndIndex)

          if (isDef(oWndInfo)) {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + ` 停止对讲成功！（对讲通道：${windowInfo.iAudioChannel}）`
            }
            return oWndInfo.szDeviceIdentify + ` 停止对讲失败！（对讲通道：${windowInfo.iAudioChannel}）`
          }
        })
      },

      /** 全屏 */
      fullScreen (iWndIndex) {
        WebVideoCtrl.I_FullScreen()
      },

      /** 录像搜索 */
      recordSearch (iWndIndex, szStartTime, szEndTime, callback) {
        const oWndInfo = getWindowStatus(iWndIndex),
          windowInfo = getWindowInfo(iWndIndex)

        if (!isDef(windowInfo)) {
          return
        }

        const szDeviceIdentify = windowInfo.szDeviceIdentify,
          iChannelID = windowInfo.iChannelID,
          bZeroChannel = windowInfo.bZeroChannel
        let iSearchTimes = 0

        if (null == szDeviceIdentify) {
          return
        }

        if (bZeroChannel) {
          return
        }

        const recordItems = []
        const putItem = (i, szFileName, szStartTime, szEndTime) => {
          recordItems.push({
            no: iSearchTimes * 40 + (i + 1),
            szFileName,
            szStartTime: (szStartTime.replace('T', ' ')).replace('Z', ''),
            szEndTime: (szEndTime.replace('T', ' ')).replace('Z', '')
          })
        }
        const serializeItems = xmlDoc => {
          const iLength = $(xmlDoc).find('searchMatchItem').length

          for (let i = 0; i < iLength; i++) {
            const szPlaybackURI = $(xmlDoc).find('playbackURI').eq(i).text()
            const index = szPlaybackURI.indexOf('name=')

            if (index < 0) {
              break
            }

            putItem(i, szPlaybackURI.substring(index + 5, szPlaybackURI.indexOf('&size=')), $(xmlDoc).find('startTime').eq(i).text(), $(xmlDoc).find('endTime').eq(i).text())
          }
        }

        recordSearch()

        function recordSearch () {
          WebVideoCtrl.I_RecordSearch(szDeviceIdentify, iChannelID, szStartTime, szEndTime, {
            iStreamType: 1,
            iSearchPos: iSearchTimes * 40,
            success (xmlDoc) {
              if ('MORE' === $(xmlDoc).find('responseStatusStrg').eq(0).text()) {
                serializeItems(xmlDoc)

                iSearchTimes++

                /** 继续搜索 */
                recordSearch()
              } else if ("OK" === $(xmlDoc).find("responseStatusStrg").eq(0).text()) {
                serializeItems(xmlDoc)

                callback && callback(recordItems)

                print(function () {
                  return szDeviceIdentify + ' 搜索录像文件成功！'
                })
              } else if("NO MATCHES" === $(xmlDoc).find("responseStatusStrg").eq(0).text()) {
                callback && callback(recordItems)

                setTimeout(function () {
                  print(function () {
                    return szDeviceIdentify + ' 没有录像文件！'
                  })
                }, 50)
              }
            },
            error () {
              print(function () {
                return szDeviceIdentify + ' 搜索录像文件失败！'
              })
            }
          })
        }
      },

      /** 慢放 */
      playSlow (iWndIndex) {
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_PlaySlow({
            iWndIndex,
            success () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 慢放成功！'
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 慢放失败！'
              })
            }
          })
        }
      },

      /** 快放 */
      playFast (iWndIndex) {
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_PlayFast({
            iWndIndex,
            success () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 快放成功！'
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 快放失败！'
              })
            }
          })
        }
      },

      /** 启用电子放大 */
      enableEZoom (iWndIndex, callback) {
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo) && !oWndInfo.bEZoom) {
          const iRet = WebVideoCtrl.I_EnableEZoom(iWndIndex)

          if (0 === +iRet) {
            callback && callback()
          }

          print(function () {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + ' ' + '启用电子放大成功！'
            }
            return oWndInfo.szDeviceIdentify + ' ' + '启用电子放大失败！'
          })
        }
      },

      /** 禁用电子放大 */
      disableEZoom (iWndIndex, callback) {
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo) && oWndInfo.bEZoom) {
          const iRet = WebVideoCtrl.I_DisableEZoom(iWndIndex)

          if (0 === +iRet) {
            callback && callback()
          }

          print(function () {
            if (0 === +iRet) {
              return oWndInfo.szDeviceIdentify + ' ' + '禁用电子放大成功！'
            }
            return oWndInfo.szDeviceIdentify + ' ' + '禁用电子放大失败！'
          })
        }
      },

      /** PTZ控制 */
      startPTZControl (iWndIndex, iPTZIndex) {
        let oWndInfo = getWindowStatus(iWndIndex),
          windowInfo = getWindowInfo(iWndIndex),
          iPTZSpeed = 4

        if (windowInfo.bZeroChannel) {
          return
        }

        if (isDef(oWndInfo)) {
          if (9 === iPTZIndex && windowInfo.bPTZAuto) {
            iPTZSpeed = 0
          } else {
            /** 点击其他方向，自动肯定会被关闭 */
            windowInfo.bPTZAuto = false
          }

          WebVideoCtrl.I_PTZControl(iPTZIndex, false, {
            iWndIndex,
            iPTZSpeed,
            success () {
              if (9 === iPTZIndex) {
                windowInfo.bPTZAuto = !windowInfo.bPTZAuto
              }

              print(function () {
                if (9 === iPTZIndex && windowInfo.bPTZAuto) {
                  return oWndInfo.szDeviceIdentify + ' 停止云台成功！'
                } else {
                  return oWndInfo.szDeviceIdentify + ' 开启云台成功！'
                }
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 开启云台失败！'
              })
            }
          });
        }
      },

      stopPTZControl (iWndIndex) {
        const oWndInfo = getWindowStatus(iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_PTZControl(1, true, {
            iWndIndex,
            success () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止云台成功！'
              })
            },
            error () {
              print(function () {
                return oWndInfo.szDeviceIdentify + ' 停止云台失败！'
              })
            }
          })
        }
      },

      /** 获取 OSD 时间 */
      getOSDTime (iWndIndex, success, error) {
        const oWndInfo = WebVideoCtrl.I_GetWindowStatus(iWndIndex)

        if (isDef(oWndInfo)) {
          WebVideoCtrl.I_GetOSDTime({
            iWndIndex,
            success (szOSDTime) {
              success && success(szOSDTime)

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 获取OSD时间成功！'
              })
            },
            error () {
              error && error()

              print(function () {
                return oWndInfo.szDeviceIdentify + ' 获取OSD时间失败！'
              })
            }
          })
        }
      }
    }
  }

  function parseDate (value) {
    return Date.parse(new Date(value.replace(/-/g, '/')))
  }

  function renderTimeline (container) {
    const dpr = window.devicePixelRatio || 1,
      canvas = container.find('canvas').get(0),
      ctx = canvas.getContext('2d', { alpha: false }),
      ONE_DAY_SECONDS = 24 * 60 * 60,
      LEVEL_RANGE = [1, 6, 30, 180, 360, 720]

    let viewWidth,
      viewHeight,
      currLevelRange = 0,
      divider = 10,
      itemWidth = 10,
      currPosition = 0,
      zoomLevel = 1,
      axisStaticTime,
      dataSource = []

    ctx.font = '12px Arial'

    function resize (width, height) {
      viewWidth = width
      viewHeight = height
      canvas.width = viewWidth * dpr
      canvas.height = viewHeight * dpr
      canvas.style.width = `${viewWidth}px`
      canvas.style.height = `${viewHeight}px`

      ctx.scale(dpr, dpr)
      requestAnimationFrame(draw)
    }

    resize(container.width(), container.height())

    function initAxisOptions (time, data) {
      const d = time ? new Date(time.replace(/-/g, '/')) : new Date()

      axisStaticTime = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0).getTime()
      dataSource = (data || []).slice()
      currLevelRange = 0
      currPosition = 0
      divider = 10
      itemWidth = 10

      requestAnimationFrame(draw)
    }

    function setZoomLevel (type) {
      if (type === 'increase') {
        currLevelRange = Math.min(currLevelRange + 1, LEVEL_RANGE.length - 1)
      } else if (type === 'decrease') {
        currLevelRange = Math.max(currLevelRange - 1, 0)
      }

      switch (currLevelRange) {
        case 0:
          divider = 10
          itemWidth = 10
          break
        case 1:
        case 2:
        case 3:
          divider = 5
          itemWidth = 20
          break
        case 4:
        case 5:
          divider = 2
          itemWidth = 50
          break
      }

      zoomLevel = LEVEL_RANGE[currLevelRange] * (10 / divider)
      currPosition = 0

      requestAnimationFrame(draw)
    }

    function fmtScaleTime (value) {
      if (currLevelRange > 0) {
        return `${toEven(parseInt(value / 60 / 60 % 24))}:${toEven(parseInt(value / 60 % 60))}`
      }
      return `${toEven(parseInt(value / 60 / 60 % 24))}:${toEven(parseInt(value / 60 % 60))}:${toEven(parseInt(value % 60))}`
    }

    function toSeconds (value) {
      return value / 1000
    }

    function alignScale (value) {
      return Math.floor(value / itemWidth) * itemWidth
    }

    function calcPerScalcSeconds () {
      return LEVEL_RANGE[currLevelRange] * 10 / divider
    }

    function calcAxisTimePoint () {
      const perScalcSeconds = calcPerScalcSeconds()
      const axisTimeStart = axisStaticTime + Math.floor(currPosition / itemWidth) * perScalcSeconds * 1000
      const axisTimeEnd = axisTimeStart + Math.floor(viewWidth / itemWidth) * perScalcSeconds * 1000
      const axisTimeCenter = axisTimeStart + (axisTimeEnd - axisTimeStart) / 2

      return { axisTimeStart, axisTimeEnd, axisTimeCenter, perScalcSeconds }
    }

    function calcBoundingRect (callback) {
      const { axisTimeStart, axisTimeEnd, perScalcSeconds } = calcAxisTimePoint()
      const perScalcPx = itemWidth / perScalcSeconds

      dataSource.forEach(function (item) {
        if (item.startTime > axisTimeEnd || item.endTime < axisTimeStart) {
          return
        }
        const x1 = Math.max(item.startTime, axisTimeStart)
        const x2 = Math.min(item.endTime, axisTimeEnd)

        callback(Math.max(0, toSeconds(x1 - axisTimeStart) * perScalcPx), toSeconds(x2 - x1) * perScalcPx)
      })
    }

    function drawRealRect () {
      ctx.save()
      ctx.beginPath()
      ctx.fillStyle = 'rgba(23, 136, 241, .5)'

      calcBoundingRect(function (left, width) {
        ctx.fillRect(left, 0, width, viewHeight)
      })

      ctx.restore()
    }

    function drawCenterSplitLine () {
      const centerX = alignScale(viewWidth / 2)

      ctx.save()
      ctx.beginPath()
      ctx.strokeStyle = 'rgb(23, 136, 241)'
      ctx.lineWidth = 2
      ctx.moveTo(centerX, 0)
      ctx.lineTo(centerX, viewHeight)
      ctx.stroke()
      ctx.restore()
    }

    function draw () {
      const str = currPosition.toString(),
        lastNumber = Number(str.charAt(str.length - 1))

      let offset = 0

      if (currPosition > 0) {
        offset = itemWidth - lastNumber
      } else if (currPosition < 0) {
        offset = lastNumber || itemWidth
      }

      ctx.clearRect(0, 0, viewWidth, viewHeight)

      drawRealRect()

      ctx.beginPath()
      ctx.textAlign = 'center'
      ctx.fillStyle = '#ffffff'
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 1

      for (let i = offset; i < viewWidth; i += itemWidth) {
        const scaleNumber = i + currPosition

        ctx.moveTo(i, 3)

        if (scaleNumber % (divider * itemWidth) === 0) {
          const value = scaleNumber / itemWidth * zoomLevel

          ctx.fillText(fmtScaleTime(value >= 0 ? value : Math.abs((value % ONE_DAY_SECONDS) + ONE_DAY_SECONDS)), i, 35)
          ctx.lineTo(i, 20)
        } else {
          ctx.lineTo(i, 10)
        }
      }

      ctx.stroke()
      drawCenterSplitLine()
    }

    let lastPosition,
      touchStartX,
      startValue

    function onTouchStart (evt) {
      touchStartX = evt.clientX
      startValue = currPosition
      lastPosition = currPosition

      container.bind({
        mousemove: onTouchMove,
        mouseup: onTouchEnd
      })
    }

    function onTouchMove (evt) {
      setPosition(startValue + touchStartX - evt.clientX)
    }

    function onTouchEnd () {
      calcBoundingRect(function (left, width) {
        if (left < viewWidth / 2 && (left + width) > viewWidth / 2) {
          //
        }
      })

      container.unbind({
        mousemove: onTouchMove,
        mouseup: onTouchEnd
      })
    }

    function getPosition () {
      return currPosition
    }

    function setPosition (value) {
      currPosition = alignScale(value)

      if (currPosition !== lastPosition) {
        lastPosition = currPosition
        requestAnimationFrame(draw)
      }
    }

    $(canvas).bind('mousedown', onTouchStart)

    return {
      initAxisOptions,
      getPosition,
      setPosition,
      setZoomLevel,
      resize
    }
  }

  function usePlayerControl (iPlayerUtils, { container, iWndIndex, template, isLive }) {
    const $iPlayerControl = $(template),
      $ptzButton = getPlayerButton('PTZ'),
      $PTZBox = $iPlayerControl.find('.iPlayer-ctrl-ptz-wrapper'),
      $ptzControlButtons = $iPlayerControl.find('.iPlayer-ctrl-ptz-wrapper .js-ctrl-btn'),
      $talkButton = getPlayerButton('talk'),
      $playButton = getPlayerButton('play'),
      $pauseButton = getPlayerButton('pause'),
      $soundButton = getPlayerButton('sound'),
      $muteButton = getPlayerButton('mute'),
      $EZoomButton = getPlayerButton('EZoom'),
      $captureButton = getPlayerButton('capture'),
      $fullscreenButton = getPlayerButton('fullscreen'),
      $exitFullscreenButton = getPlayerButton('exitFullscreen'),
      $startRecordButton = getPlayerButton('startRecord'),
      $recordLayer = $iPlayerControl.find('.iPlayer-ctrl-btn__layer__record'),
      $playSpeedButton = getPlayerButton('playSpeed'),
      $playSpeedLayer = $playSpeedButton.parent().find('.iPlayer-ctrl-btn__layer'),
      $recordTime = $iPlayerControl.find('.iPlayer-ctrl-btn__record__duration'),
      $volumeBar = $iPlayerControl.find('.iPlayer-ctrl__volume__bar'),
      $volumeLevel = $iPlayerControl.find('.iPlayer-ctrl__volume__level'),
      $volumeText = $iPlayerControl.find('.iPlayer-ctrl__volume__text'),
      $volumeThumb = $iPlayerControl.find('.iPlayer-ctrl__volume__thumb'),
      $volumeButton = $iPlayerControl.find('.iPlayer-ctrl-btn__volume'),
      $volumeLayer = $iPlayerControl.find('.iPlayer-ctrl-btn__layer__volume')

    container.append($iPlayerControl)

    let szStartTime,
      szEndTime,
      getPlayBackRealTime = noop,
      recordTime = '00:00',
      recordOSDTime = null,
      oldSound = 35,
      sound = 35

    if (isLive) {
      $playSpeedButton.parent().hide()
    } else {
      $ptzButton.parent().hide()
      $talkButton.parent().hide()
    }

    function setPlayBackTime (startTime, endTime, play) {
      szStartTime = startTime
      szEndTime = endTime

      if (play) {
        playVideo(true)
      }
    }

    function getPlayerButton (action) {
      return $iPlayerControl.find(`.js-ctrl-btn[data-action="${action}"]`)
    }

    function doPlayerMethod () {
      const args = [].slice.call(arguments)
      const fn = args.shift()

      isFunction(iPlayerUtils[fn]) && iPlayerUtils[fn].apply(iPlayerUtils, [iWndIndex, ...args])
    }

    function updateRecordTime (time) {
      $recordTime.html(time)
    }

    /** 播放 */
    function playVideo (isExec) {
      function fn () {
        $playButton.hide()
        $pauseButton.show()
      }

      if (isExec) {
        if (isLive) {
          doPlayerMethod('startRealPlay', fn)
        } else {
          doPlayerMethod('startPlayback', szStartTime, szEndTime, fn)
        }
      } else {
        fn()
      }
    }

    /** 暂停 */
    function stopVideo (isExec) {
      function fn () {
        $pauseButton.hide()
        $playButton.show()
      }

      if (isExec) {
        doPlayerMethod('stop', fn)
      } else {
        fn()
      }
    }

    /** 电子放大 */
    function openEZoom (isExec) {
      function fn () {
        $EZoomButton.addClass('is-active')
      }

      if (isExec) {
        doPlayerMethod('enableEZoom', fn)
      } else {
        fn()
      }
    }

    /** 关闭电子放大 */
    function closeEZoom (isExec) {
      function fn () {
        $EZoomButton.removeClass('is-active')
      }

      if (isExec) {
        doPlayerMethod('disableEZoom', fn)
      } else {
        fn()
      }
    }

    /** 开始录制 */
    function openRecord () {
      $startRecordButton.addClass('is-active')
      $recordLayer.show()
    }

    /** 结束录制 */
    function closeRecord () {
      $startRecordButton.removeClass('is-active')
      $recordLayer.hide()
    }

    $playButton.click(function () {
      if (iPlayerUtils.canHandle()) {
        playVideo(true)
      }
    })

    $pauseButton.click(function () {
      if (iPlayerUtils.canHandle()) {
        stopVideo(true)
      }
    })

    function getOSDTime () {
      let shouldStop = false, timer, startTime
      const run = function (callback) {
        if (shouldStop) {
          clear()
          return
        }

        timer = setTimeout(function () {
          doPlayerMethod('getOSDTime', function (value) {
            let seconds = 0

            if (startTime) {
              seconds = (parseDate(value) - startTime) / 1000
            } else {
              startTime = parseDate(value)
            }

            callback(seconds, startTime, value)
            getPlayBackRealTime(value)
            run(callback)
          })
        }, 950)
      }

      function clear () {
        clearTimeout(timer)
      }

      return {
        run (callback = noop) {
          shouldStop = false
          clear()
          run(callback)
        },
        stop () {
          shouldStop = true
          clear()
        }
      }
    }

    function setVolume (value) {
      const val = Math.max(Math.min(parseInt(value / 70 * 100), 100), 0)

      if (val > 0) {
        $muteButton.hide()
        $soundButton.show()
      } else {
        $muteButton.show()
        $soundButton.hide()
      }

      $volumeText.text(val)
      $volumeBar.css({ height: val + '%' })
      $volumeThumb.css({ transform: 'translateY(-' + (val / 100 * 70) + 'px)' })
      doPlayerMethod('setVolume', val)
      sound = val
    }

    function openPTZControl () {
      $PTZBox.css({
        transform: `translate(${(container.width() - 132) - $PTZBox.width()}px, ${-(container.height() - $PTZBox.height()) / 2}px)`
      })

      $PTZBox.fadeIn()
      $ptzButton.addClass('is-active')
    }

    function closePTZControl () {
      $PTZBox.fadeOut()
      $ptzButton.removeClass('is-active')
    }

    /** 开启对讲 */
    function openTalk (isExec) {
      function fn () {
        $talkButton.addClass('is-active')
      }

      if (isExec) {
        doPlayerMethod('startVoiceTalk', fn)
      } else {
        fn()
      }
    }

    /** 关闭对讲 */
    function closeTalk (isExec) {
      function fn () {
        $talkButton.removeClass('is-active')
      }

      if (isExec) {
        doPlayerMethod('stopVoiceTalk', fn)
      } else {
        fn()
      }
    }

    iPlayerUtils.mitt.on('startRealPlay', function ({ status }) {
      // status && playVideo()
    })

    let OSDTime = null

    iPlayerUtils.mitt.on('startPlayback', function ({ status }) {
      if (status) {
        // playVideo()
        OSDTime = getOSDTime()
        OSDTime.run()
      }
    })

    iPlayerUtils.mitt.on('stop', function ({ status }) {
      if (status) {
        // stopVideo()
        if (OSDTime) {
          OSDTime.stop()
          OSDTime = null
        }
      }
    })

    function dragVolume () {
      let isMousedown,
        bottom,
        timer

      function closeVolumeLayer () {
        clearTimeout(timer)
        timer = setTimeout(function () {
          $volumeLayer.hide()
        }, 300)
      }

      function mousedown (evt) {
        const rect = $volumeLevel.get(0).getBoundingClientRect()

        isMousedown = true
        bottom = rect.bottom

        setVolume(bottom - evt.clientY)
        container.bind({ mousemove, mouseup })
        evt.preventDefault()
      }

      function mousemove (evt) {
        evt.preventDefault()
        setVolume(bottom - evt.clientY)
      }

      function mouseup (evt) {
        isMousedown = false

        container.unbind({ mousemove, mouseup })

        if (!$volumeLayer.has($(evt.target)).length) {
          closeVolumeLayer()
        }
      }

      $volumeButton.hover(function () {
        clearTimeout(timer)
        $volumeLayer.show()
      }, function () {
        if (isMousedown) {
          return
        }
        closeVolumeLayer()
      })

      $volumeLevel.bind('mousedown', mousedown)

      $soundButton.click(function () {
        oldSound = sound
        setVolume(0)
      })

      $muteButton.click(function () {
        setVolume(oldSound)
      })
    }

    dragVolume()

    $talkButton.bind('click', function () {
      if (!iPlayerUtils.canHandle()) {
        return
      }

      if ($talkButton.hasClass('is-active')) {
        closeTalk(true)
      } else {
        openTalk(true)
      }
    })

    $ptzButton.click(function () {
      if (!iPlayerUtils.canHandle()) {
        return
      }

      if ($ptzButton.hasClass('is-active')) {
        closePTZControl()
      } else {
        openPTZControl()
      }
    })

    $EZoomButton.click(function () {
      if (!iPlayerUtils.canHandle()) {
        return
      }

      if ($(this).hasClass('is-active')) {
        closeEZoom(true)
      } else {
        openEZoom(true)
      }
    })

    $captureButton.click(function () {
      if (!iPlayerUtils.canHandle()) {
        return
      }

      doPlayerMethod('capturePic')
    })

    $startRecordButton.click(function () {
      if (!iPlayerUtils.canHandle()) {
        return
      }

      if ($startRecordButton.hasClass('is-active')) {
        doPlayerMethod('stopRecord', function () {
          closeRecord()

          if (recordOSDTime) {
            recordOSDTime.stop()
            recordOSDTime = null
          }
        })
      } else {
        doPlayerMethod('startRecord', function () {
          openRecord()
          updateRecordTime('00:00')
          recordTime = '00:00'
          recordOSDTime = getOSDTime()
          recordOSDTime.run(function (seconds) {
            recordTime = `${toEven(Math.floor(seconds / 60))}:${toEven(seconds % 60)}`
            updateRecordTime(recordTime)
          })
        })
      }
    })

    let playSpeedLayerTime = null

    function openPlaySpeedLayer () {
      clearTimeout(playSpeedLayerTime)
      $playSpeedLayer.fadeIn()
    }

    function closePlaySpeedLayer () {
      playSpeedLayerTime = setTimeout(function () {
        $playSpeedLayer.fadeOut()
      }, 300)
    }

    $playSpeedButton.hover(function () {
      openPlaySpeedLayer()
    }, function () {
      closePlaySpeedLayer()
    })

    $playSpeedLayer.hover(function () {
      clearTimeout(playSpeedLayerTime)
    }, function () {
      closePlaySpeedLayer()
    })

    $playSpeedLayer.find('ul > li').each(function () {
      $(this).click(function () {
        if (!iPlayerUtils.canHandle()) {
          return
        }

        switch ($(this).data('value')) {
          case 'fast':
            doPlayerMethod('playFast')
            break
          case 'slow':
            doPlayerMethod('playSlow')
            break
          default:
            break
        }
      })
    })

    $.each($ptzControlButtons, function () {
      const that = $(this)
      const value = +that.data('value')

      if (that.data('direction') === 'auto') {
        that.bind('click', function () {
          doPlayerMethod('startPTZControl', value)
        })
      } else {
        that.bind({
          mousedown () {
            doPlayerMethod('startPTZControl', value)
          },
          mouseup () {
            doPlayerMethod('stopPTZControl', value)
          }
        })
      }
    })

    function requestFullScreen (isExec) {
      $fullscreenButton.hide()
      $exitFullscreenButton.show()
      isExec && doPlayerMethod('fullScreen', true)
    }

    function exitFullscreen (isExec) {
      $exitFullscreenButton.hide()
      $fullscreenButton.show()
      isExec && doPlayerMethod('fullScreen', false)
    }

    $fullscreenButton.click(function () {
      requestFullScreen(true)
    })

    $exitFullscreenButton.click(function () {
      exitFullscreen(true)
    })

    function bookPlayBackRealTime (fn) {
      getPlayBackRealTime = fn || noop
    }

    function renderTimelineControl ({ search }) {
      const $iPlayerScheduler = $iPlayerControl.find('.iPlayer-scheduler'),
        $dateButton = $iPlayerScheduler.find('.iPlayer-date-btn .js-ctrl-btn'),
        $datePicker = $iPlayerScheduler.find('.iPlayer-date-btn__datepicker'),
        $iPlayerTimeline = $iPlayerScheduler.find('.iPlayer-timeline'),
        $iPlayerTimelineCtrl = $iPlayerScheduler.find('.iPlayer-timeline-ctrl'),
        $scaleButtons = $iPlayerTimelineCtrl.find('.iPlayer-scale-btn .js-ctrl-btn')

      $iPlayerScheduler.parent().show()

      const timeline = renderTimeline($iPlayerTimeline)

      timeline.initAxisOptions()

      $scaleButtons.eq(0).click(function () {
        timeline.setZoomLevel('increase')
      })

      $scaleButtons.eq(1).click(function () {
        timeline.setZoomLevel('decrease')
      })

      function togglePicker () {
        $datePicker.toggle()
      }

      $dateButton.click(function () {
        togglePicker()
      })

      useDatePicker({
        el: $datePicker,
        onSelect (date) {
          togglePicker()
          search(`${date} 00:00:00`, `${date} 23:59:59`)
        }
      })

      return timeline
    }

    let timeline

    function search (startTime, endTime) {
      doPlayerMethod('recordSearch', startTime, endTime, function (data) {
        timeline.initAxisOptions(startTime, data.map(function (item) {
          return {
            startTime: parseDate(item.szStartTime),
            endTime: parseDate(item.szEndTime)
          }
        }))

        if (data.length) {
          setPlayBackTime(data[0].szStartTime, data[0].szEndTime, true)
        }
      })
    }

    if (!isLive) {
      timeline = renderTimelineControl({ search })
    }

    function resize (width, height) {
      timeline && timeline.resize(width, height)
    }

    // $iPlayerControl.hide()

    return {
      requestFullScreen,
      exitFullscreen,
      play (options, callback) {
        doPlayerMethod('initWindowInfo', options, function () {
          function play () {
            if (isLive) {
              playVideo(true)
            } else {
              const date = new Date()
              const start = `${date.getFullYear()}-${toEven(date.getMonth() + 1)}-${toEven(date.getDate())} 00:00:00`
              const end = `${date.getFullYear()}-${toEven(date.getMonth() + 1)}-${toEven(date.getDate())} ${toEven(date.getHours())}:${toEven(date.getMinutes())}:00`

              search(start, end)
            }
          }

          callback && callback(play)
        })
      },
      stop () {
        stopVideo(true)
      },
      resize
    }
  }

  const URL_PARAMS =  window.URL_PARAMS = getURLParams()
  const LIVE = URL_PARAMS.live !== '0'
  let iPlayerUtils = null

  function getURLParams () {
    const obj = {}
    let url = window.location.search

    if (url.indexOf('?') === -1) {
      return obj
    }

    url = url.slice(1).split('&')

    for (let i = 0; i < url.length; i++) {
      const array = url[i].split('=')

      obj[array[0]] = decodeURI(array[1])
    }

    return obj
  }

  $(function () {
    const cacheControls = []

    iPlayerUtils = usePlayerUtils({ live: LIVE })

    iPlayerUtils.initPlugin({
      szWidth: window.innerWidth,
      szHeight: window.innerHeight,
      szContainerID: 'iPlayer',
      iWndowType: URL_PARAMS.iWndowType,
      cbUnSupportedNoPlugin (msg) {
        $('#iPlayer_unsupported').html(`<span>${msg}</span>`).show()
      },
      cbInitPluginComplete: function () {
        initControls(__LOCAL_CACHE__.playList)
      }
    })

    $(window).bind('resize', function () {
      if (!(document.fullscreen || document.webkitIsFullScreen || document.mozFullScreen)) {
        cacheControls.forEach(function (item) {
          item.exitFullscreen()
        })
      }

      WebVideoCtrl.I_Resize(window.innerWidth, window.innerHeight, function (width, height, isFullscreen) {
        !LIVE && cacheControls.forEach(function (item) {
          item.resize((isFullscreen ? width : width / 2 - 70) - 2, 50)
        })
      })
    })

    window.initControls = function initControls (playList) {
      if (!playList || !playList.length) {
        return
      }

      function toNumber (val, defaultVal) {
        if (val === null || val === undefined) {
          return defaultVal !== undefined ? defaultVal : val
        }
        return Number(val)
      }

      playList = playList.map(function (item, index) {
        return {
          ...item,
          iWndIndex: index,
          iPort: toNumber(item.iPort),
          iStreamType: toNumber(item.iStreamType, 2),
          iChannelID: toNumber(item.iChannelID),
          iRtspPort: toNumber(item.iRtspPort),
          iDevicePort: toNumber(item.iDevicePort),
          bZeroChannel: item.bZeroChannel || false
        }
      })

      const template = $('#iPlayer_template').html()
      const $videoWindows = $('.parent-wnd').children()

      if (!URL_PARAMS.iWndowType) {
        iPlayerUtils.changeWndNum(playList.length)
      }

      playList.forEach(function (item, index) {
        const container = $videoWindows.eq(index)
        let timer = null

        if (container.data('ctrl')) {
          return
        }

        container.data('ctrl', true)

        const ctrl = usePlayerControl(iPlayerUtils, {
          iWndIndex: index,
          container,
          template,
          isLive: LIVE
        })

        cacheControls.push(ctrl)

        ctrl.play(item, function (play) {
          setTimeout(play, 200 * index)
        })

        container.hover(function () {
          clearTimeout(timer)
          container.find('.iPlayer-controls').show()
        }, function () {
          timer = setTimeout(function () {
            // container.find('.iPlayer-controls').hide()
          }, 1000 * 4)
        })
      })
    }
  })
})($, window.WebVideoCtrl)
