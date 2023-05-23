const KEY = 'b35a7df9bfedc0af6920cb3314e7889d';

export function fetchMapSDK (key = KEY) {
  return new Promise((resolve, reject) => {
    if (window.T) {
      return resolve(window.T);
    }

    const script = document.createElement('script');

    script.type = 'text/javascript';
    script.src = `http://api.tianditu.gov.cn/api?v=4.0&tk=${key}`;

    script.onload = function () {
      resolve(window.T);
    };

    script.onerror = function () {
      // eslint-disable-next-line prefer-promise-reject-errors
      reject();
    };

    document.body.appendChild(script);
  });
}

export function useMapUtil (MapUtil, map, options) {
  options = options || {};

  function setCenterAndZoom (center, zoom = 12) {
    if (map) {
      map.centerAndZoom(new MapUtil.LngLat(center.lng, center.lat), zoom);
    }
  }

  // 清除标注点
  function removeMarker () {
    map.clearOverLays();
  }

  return {
    setCenterAndZoom,
    removeMarker
  };
}

export function mapLocalSearch (MapUtil, map, options) {
  options = options || {};

  const selected = {};
  const divWrapper = document.getElementById(options.suggestsDivId);

  // 创建索引对象
  const config = {
    pageCapacity: 10, // 每页显示的数量
    onSearchComplete: localSearchResult // 接收数据的回调函数
  };

  const localSearch = new MapUtil.LocalSearch(map, config);

  function localSearchResult (result) {
    // 清空地图及搜索列表
    clearAll();

    // 解析建议词信息
    suggests(result.getPois());
  }

  // 鼠标点击事件
  function MapClick (e) {
    const poi = {
      lng: e.lnglat.getLng(),
      lat: e.lnglat.getLat()
    };
    removeMarker();
    addMarker(poi);
    toGeoCoder(e);
  }

  // 添加标注点
  function addMarker (poi) {
    // 创建标注对象
    const marker = new MapUtil.Marker(new MapUtil.LngLat(poi.lng, poi.lat));
    // 向地图上添加标注
    map.addOverLay(marker);
  }

  // 清除标注点
  function removeMarker () {
    map.clearOverLays();
  }

  // 逆解析获取选中地址名称
  function toGeoCoder (e) {
    const geoCoder = new MapUtil.Geocoder();
    geoCoder.getLocation(e.lnglat, (result) => {
      if (result.getStatus() === 0) {
        selected.poi = {
          name: result.getAddress(),
          lat: result.getLocationPoint().lat,
          lng: result.getLocationPoint().lng
        };
      } else {
        this.$message.error('地址解析失败！');
      }
    });
  }

  // 解析建议词信息
  function suggests (obj) {
    if (obj) {
      // 建议词提示
      for (let i = 0; i < obj.length; i++) {
        const suggestsHtml = document.createElement('div');
        suggestsHtml.innerHTML += obj[i].name + "&nbsp;&nbsp;<font style='color:#666666'>" + obj[i].address + '</font>';
        suggestsHtml.onclick = function () {
          selectedResultItem(obj[i]);
        };
        divWrapper.appendChild(suggestsHtml);
      }
      divWrapper.style.cursor = 'pointer';
      divWrapper.style.display = 'block';
    }
  }

  // 选择建议词
  function selectedResultItem (item) {
    divWrapper.style.display = 'none';
    const arr = item.lonlat.split(' ');
    const poi = {
      lng: arr[0],
      lat: arr[1]
    };
    addMarker(poi);

    selected.poi = {
      name: item.name,
      lng: arr[0],
      lat: arr[1]
    };
  }

  // 清空地图及搜索列表
  function clearAll () {
    map.clearOverLays();
    divWrapper.innerHTML = '';
    divWrapper.style.display = 'none';
  }

  return {
    localSearch,
    MapClick,
    selected
  };
}
