export default (function () {
  const prefix = 'detect_dev_v0.0.1_1665467499230';

  function getKey (key) {
    return `${prefix}_${key}`;
  }

  return {
    get (key) {
      const obj = sessionStorage.getItem(getKey(key)) || localStorage.getItem(getKey(key));

      if (obj) {
        return JSON.parse(obj).data;
      }
    },
    set (key, value, local = true) {
      const obj = JSON.stringify({
        data: value
      });

      if (local) {
        localStorage.setItem(getKey(key), obj);
      } else {
        sessionStorage.setItem(getKey(key), obj);
      }
    },
    clear (key) {
      if (key) {
        sessionStorage.removeItem(getKey(key));
        localStorage.removeItem(getKey(key));
      } else {
        sessionStorage.clear();
        localStorage.clear();
      }
    }
  };
})();
