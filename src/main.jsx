import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Image, Settings as Gear, Shuffle, SquareCheckBig, ChevronRight } from 'lucide-react'
import { RiDoubleQuotesR } from 'react-icons/ri'
import { Shortcuts, initialLinks, LinkForm } from './Shortcuts'
import Search from './Search'
import { useWeather, WeatherPanel } from './Weather'
import { Panel, Wallpapers, Settings, Todos, scenes } from './Panels'
import { lunarDate } from './utils'
import './style.css'
import './panels.css'

const defaults = {
  engine: 'google',
  links: initialLinks,
  todos: [],
  scene: 'day',
  city: null,
  quote: '慢慢来，比较快。',
  dark: false,
  lunar: true,
  newTab: true,
  seconds: false,
  auto: false,
}
const key = 'qingyu:prefs:1'
const wallKey = 'qingyu:photo'
const titles = {
  weather: '当地天气',
  tasks: '待办',
  settings: '设置',
  wall: '选择壁纸',
  links: '管理快捷方式',
}
function readPrefs() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(key)) }
  } catch {
    return defaults
  }
}
function readPhoto() {
  try {
    return localStorage.getItem(wallKey)
  } catch {
    return null
  }
}

function Brand() {
  return (
    <div className="brand">
      <svg
        viewBox="0 0 70 50"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.1"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M14 29a21.5 21.5 0 0 1 42 0M35 2v5M17 6l3 5M5 20l5 2M53 6l-3 5M65 20l-5 2" />
        <path d="M2 36c9 0 11-6 22-3s10 6 21 2 10-4 23 0M8 45c12-5 12-5 22-1s13 2 19-1 8-1 13 1" />
      </svg>
      晴屿
    </div>
  )
}

const weekday = new Intl.DateTimeFormat('zh-CN', { weekday: 'long' })
function Clock({ seconds, lunar }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const refresh = () => setNow(new Date())
    const interval = setInterval(refresh, 1000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  const time = now.toTimeString().slice(0, seconds ? 8 : 5)
  return (
    <div className="clock">
      <time className={seconds ? 'with-seconds' : ''} dateTime={time} aria-label={time}>
        {Array.from(time, (digit, i) => (
          <span key={i} className={digit === ':' ? 'colon' : ''}>
            {digit}
          </span>
        ))}
      </time>
      <div className="date">
        <span>
          {now.getMonth() + 1}月{now.getDate()}日
        </span>
        <span>{weekday.format(now)}</span>
        {lunar && <span>{lunarDate(now)}</span>}
      </div>
    </div>
  )
}

function currentScene() {
  const hour = new Date().getHours()
  if (hour < 6 || hour >= 19) return 'night'
  return hour >= 17 ? 'dusk' : 'day'
}

function App() {
  const [prefs, setPrefs] = useState(readPrefs)
  const [custom, setCustom] = useState(readPhoto)
  const [storageError, setStorageError] = useState(false)
  const [panel, open] = useState(null)
  const [period, setPeriod] = useState(currentScene)
  const weather = useWeather(prefs.city)
  const choices = custom ? { ...scenes, custom } : scenes
  const active = prefs.auto ? period : choices[prefs.scene] ? prefs.scene : 'day'
  const pending = prefs.todos.filter((t) => !t.done).length
  const close = () => open(null)
  const editing = typeof panel === 'number'

  useEffect(() => {
    function sync(event) {
      if (event.key === key || !event.key) setPrefs(readPrefs())
      if (event.key === wallKey || !event.key) setCustom(readPhoto())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    if (!prefs.auto) return
    const refresh = () => setPeriod(currentScene())
    refresh()
    const interval = setInterval(refresh, 60000)
    return () => clearInterval(interval)
  }, [prefs.auto])

  function update(patch) {
    const next = { ...prefs, ...patch }
    setPrefs(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }
  function saveCustom(url) {
    if (url) localStorage.setItem(wallKey, url)
    else localStorage.removeItem(wallKey)
    setCustom(url)
  }
  function shuffle() {
    const others = Object.keys(choices).filter((id) => id !== active)
    update({ auto: false, scene: others[Math.floor(Math.random() * others.length)] })
  }

  return (
    <div className={'home' + (prefs.dark ? ' dark' : '')}>
      <div className="scenery">
        <img alt="" src={choices[active]} key={active} />
      </div>
      <header>
        <Brand />
        <div className="tools">
          <button onClick={() => open('weather')} title="当地天气">
            <weather.Icon />
            {weather.temperature && <span>{weather.temperature}</span>}
            <span>{prefs.city?.name || '当地天气'}</span>
          </button>
          <i />
          <button onClick={() => open('tasks')}>
            <SquareCheckBig />
            待办{pending > 0 && <small>{pending}</small>}
          </button>
          <button aria-label="设置" onClick={() => open('settings')}>
            <Gear />
          </button>
        </div>
      </header>
      <main>
        <Clock seconds={prefs.seconds} lunar={prefs.lunar} />
        <Search prefs={prefs} update={update} />
        <Shortcuts prefs={prefs} edit={open} />
      </main>
      <footer>
        {prefs.quote.trim() && (
          <button className="quote" title="编辑寄语" onClick={() => open('settings')}>
            <RiDoubleQuotesR />
            {prefs.quote}
          </button>
        )}
        <div className="wall-buttons">
          <button className="glass" aria-label="选择壁纸" title="选择壁纸" onClick={() => open('wall')}>
            <Image />
          </button>
          <button className="glass" aria-label="随机切换壁纸" title="随机切换壁纸" onClick={shuffle}>
            <Shuffle />
          </button>
        </div>
      </footer>
      {storageError && (
        <div className="storage-error" role="alert">
          浏览器存储不可用，本次修改未保存
        </div>
      )}
      {panel !== null && (
        <Panel
          key={panel}
          title={editing ? (panel === -1 ? '添加快捷方式' : '编辑快捷方式') : titles[panel]}
          close={close}
        >
          {panel === 'tasks' && <Todos todos={prefs.todos} update={update} />}
          {panel === 'weather' && <WeatherPanel city={prefs.city} weather={weather} update={update} />}
          {panel === 'settings' && <Settings prefs={prefs} update={update} open={open} />}
          {panel === 'wall' && (
            <Wallpapers
              choices={choices}
              active={active}
              update={update}
              close={close}
              saveCustom={saveCustom}
            />
          )}
          {panel === 'links' && (
            <>
              {prefs.links.map((link, i) => (
                <button className="setting" key={link.url} onClick={() => open(i)}>
                  {link.name}
                  <ChevronRight size={18} />
                </button>
              ))}
              <button className="locate" onClick={() => open(-1)}>
                添加快捷方式
              </button>
            </>
          )}
          {editing && <LinkForm index={panel} prefs={prefs} update={update} close={close} />}
        </Panel>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
