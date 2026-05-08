/**
 * Registers optional Web Vitals reporting callbacks.
 *
 * The metrics package is imported lazily so production bundles only load it
 * when a caller passes a reporting function.
 *
 * @param {Function} [onPerfEntry] Callback that receives Web Vitals entries.
 * @returns {void}
 */
const reportWebVitals = onPerfEntry => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(onPerfEntry);
      getFID(onPerfEntry);
      getFCP(onPerfEntry);
      getLCP(onPerfEntry);
      getTTFB(onPerfEntry);
    });
  }
};

export default reportWebVitals;
