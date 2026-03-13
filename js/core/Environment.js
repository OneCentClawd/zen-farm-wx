/**
 * 环境系统 - 天气 + 土壤
 */

export const DEFAULT_WEATHER = {
  temperature: 20,
  humidity: 60,
  weatherCode: 0,
  precipitation: 0,
  windSpeed: 5,
  cloudCover: 20,
  sunlight: 0.7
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
          const cloudCover = c.cloud_cover || 20;
          resolve({
            temperature: c.temperature_2m || 20,
            humidity: c.relative_humidity_2m || 60,
            weatherCode: c.weather_code || 0,
            precipitation: c.precipitation || 0,
            windSpeed: c.wind_speed_10m || 5,
            cloudCover: cloudCover,
            sunlight: calculateSunlight(cloudCover)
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

/**
 * 根据云量计算日照
 */
function calculateSunlight(cloudCover) {
  const hour = new Date().getHours();
  
  // 夜间无日照
  if (hour < 6 || hour > 18) {
    return 0;
  }
  
  // 白天日照，受云量影响
  const baseSunlight = Math.sin((hour - 6) / 12 * Math.PI);
  const cloudFactor = 1 - cloudCover / 100 * 0.8;
  
  return baseSunlight * cloudFactor;
}

/**
 * 更新土壤湿度
 */
export function updateSoilMoisture(currentMoisture, weather, hours = 1, watered = false) {
  let moisture = currentMoisture;
  
  // 浇水增加
  if (watered) {
    moisture += 30;
  }
  
  // 降雨增加
  moisture += weather.precipitation * 2;
  
  // 蒸发减少（温度越高、风越大蒸发越快）
  const evapRate = (weather.temperature / 30) * (1 + weather.windSpeed / 50);
  moisture -= evapRate * hours * 0.5;
  
  // 植物吸收（假设有植物）
  moisture -= hours * 0.2;
  
  return Math.max(0, Math.min(100, moisture));
}

/**
 * 获取天气图标
 */
export function getWeatherIcon(weatherCode) {
  if (weatherCode === 0) return '☀️';
  if (weatherCode === 1) return '🌤️';
  if (weatherCode === 2) return '⛅';
  if (weatherCode === 3) return '☁️';
  if (weatherCode >= 51 && weatherCode <= 55) return '🌧️';
  if (weatherCode >= 56 && weatherCode <= 57) return '🌨️';
  if (weatherCode >= 61 && weatherCode <= 65) return '🌧️';
  if (weatherCode >= 66 && weatherCode <= 67) return '🌨️';
  if (weatherCode >= 71 && weatherCode <= 77) return '❄️';
  if (weatherCode >= 80 && weatherCode <= 82) return '🌧️';
  if (weatherCode >= 95 && weatherCode <= 99) return '⛈️';
  return '🌤️';
}

/**
 * 获取天气描述
 */
export function getWeatherDescription(weatherCode) {
  if (weatherCode === 0) return '晴朗';
  if (weatherCode === 1) return '少云';
  if (weatherCode === 2) return '多云';
  if (weatherCode === 3) return '阴天';
  if (weatherCode >= 51 && weatherCode <= 55) return '小雨';
  if (weatherCode >= 56 && weatherCode <= 57) return '冻雨';
  if (weatherCode >= 61 && weatherCode <= 65) return '雨';
  if (weatherCode >= 66 && weatherCode <= 67) return '冻雨';
  if (weatherCode >= 71 && weatherCode <= 77) return '雪';
  if (weatherCode >= 80 && weatherCode <= 82) return '阵雨';
  if (weatherCode >= 95 && weatherCode <= 99) return '雷暴';
  return '未知';
}
