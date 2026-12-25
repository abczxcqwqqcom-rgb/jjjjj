import { useEffect, useState, useRef } from 'react'
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSun,
  Moon,
  Sun,
  Snowflake,
  MapPin,
} from 'lucide-react'

const cities = {
  上海: [31.23, 121.47],
  北京: [39.9, 116.4],
  广州: [23.13, 113.26],
  深圳: [22.54, 114.06],
  杭州: [30.27, 120.16],
  南京: [32.06, 118.8],
  苏州: [31.3, 120.59],
  成都: [30.66, 104.07],
  武汉: [30.59, 114.31],
  重庆: [29.56, 106.55],
  西安: [34.26, 108.94],
  天津: [39.12, 117.2],
  厦门: [24.48, 118.09],
  青岛: [36.07, 120.38],
  长沙: [28.23, 112.94],
  昆明: [25.04, 102.71],
  香港: [22.32, 114.17],
  台北: [25.03, 121.56],
  澳门: [22.2, 113.55],
  新加坡: [1.35, 103.82],
}

function conditions({ weather_code: code, is_day }) {
  if (code === 0) return [is_day ? Sun : Moon, '晴']
  if (code < 3) return [is_day ? CloudSun : CloudMoon, '多云']
  if (code === 3) return [Cloud, '阴']
  if (code < 50) return [CloudFog, '雾']
  if (code >= 95) return [CloudLightning, '雷雨']
  if ((code >= 71 && code <= 77) || code >= 85) return [Snowflake, '雪']
  return [CloudRain, '雨']
}

export function useWeather(city) {
  const [result, setResult] = useState(null)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    if (!city) return
    const controller = new AbortController()
    async function refresh() {
      const [latitude, longitude] = city.coords
      const params = new URLSearchParams({
        latitude,
        longitude,
        current: 'temperature_2m,weather_code,is_day',
      })
      const timeout = AbortSignal.timeout(10000)
      try {
        const response = await fetch('https://api.open-meteo.com/v1/forecast?' + params, {
          signal: AbortSignal.any([controller.signal, timeout]),
        })
        if (!response.ok) throw new Error()
        const { current } = await response.json()
        if (!Number.isFinite(current?.temperature_2m)) throw new Error()
        setResult({ city, current })
      } catch {
        if (!controller.signal.aborted) setResult({ city, failed: true })
      }
    }
    refresh()
    const interval = setInterval(refresh, 20 * 60 * 1000)
    return () => {
      clearInterval(interval)
      controller.abort()
    }
  }, [city, retry])
  const data = city && result?.city === city ? result : null
  const [Icon, description] = data?.current ? conditions(data.current) : [CloudSun, '']
  return {
    Icon,
    description,
    temperature: data?.current ? Math.round(data.current.temperature_2m) + '°C' : '',
    failed: data?.failed,
    reload() {
      setResult(null)
      setRetry((n) => n + 1)
    },
  }
}

export function WeatherPanel({ city, update, weather }) {
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')
  const locationButton = useRef(null)
  function locate() {
    if (!navigator.geolocation) return setError('此浏览器不支持定位，请手动选择城市。')
    setLocating(true)
    setError('')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!locationButton.current) return
        const approx = [coords.latitude, coords.longitude].map((n) => Number(n.toFixed(1)))
        update({ city: { name: '本地', coords: approx } })
        setLocating(false)
      },
      () => {
        setError('未能获取位置，请检查定位权限或手动选择城市。')
        setLocating(false)
      },
      { timeout: 10000 },
    )
  }
  return (
    <>
      {city && (
        <div className="forecast" aria-live="polite">
          <weather.Icon size={28} />
          {city.name}
          {weather.failed ? (
            <>
              天气暂不可用 <button onClick={weather.reload}>重试</button>
            </>
          ) : weather.temperature ? (
            weather.temperature + ' ' + weather.description
          ) : (
            '查询中…'
          )}
        </div>
      )}
      <button ref={locationButton} className="locate" disabled={locating} onClick={locate}>
        <MapPin size={18} />
        {locating ? '正在定位…' : '使用当前位置'}
      </button>
      {error && <p role="alert">{error}</p>}
      <div className="cities">
        {Object.entries(cities).map(([name, coords]) => (
          <button
            key={name}
            disabled={locating}
            aria-pressed={city?.name === name}
            onClick={() => {
              setError('')
              update({ city: { name, coords } })
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="note">
        选择后，浏览器会将城市或大致位置的坐标发给{' '}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>{' '}
        查询天气，每 20 分钟更新。
      </p>
      {city && (
        <button className="muted" onClick={() => update({ city: null })}>
          清除位置并停止更新
        </button>
      )}
    </>
  )
}
