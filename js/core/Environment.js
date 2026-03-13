/**
 * 环境系统 - 天气
 */

export const DEFAULT_WEATHER = {
  temperature: 20,
  humidity: 60,
  weatherCode: 0,
  precipitation: 0,
  windSpeed: 5,
  cloudCover: 20
};

/**
 * 获取天气
 */
export function fetchWeather(lat = 39.9, lon = 116.4) {
  return new Promise((resolve, reject) => {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,cloud_cover`;
    
    wx.request({
      url: url,
      method: 'GET',
      success: (res) => {
        if (res.statusCode === 200 && res.data && res.data.current) {
          const c = res.data.current;
          resolve({
            temperature: c.temperature_2m || 20,
            humidity: c.relative_humidity_2m || 60,
            weatherCode: c.weather_code || 0,
            precipitation: c.precipitation || 0,
            windSpeed: c.wind_speed_10m || 5,
            cloudCover: c.cloud_cover || 20
          });
        } else {
          resolve(DEFAULT_WEATHER);
        }
      },
      fail: (err) => {
        console.error('天气请求失败:', err);
        resolve(DEFAULT_WEATHER);
      }
    });
  });
}
