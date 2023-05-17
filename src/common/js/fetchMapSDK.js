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
