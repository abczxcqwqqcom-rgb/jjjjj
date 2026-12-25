import { useEffect, useRef, useState } from 'react'
import { Check, ChevronRight, ListChecks, Plus, Trash2, Upload, X } from 'lucide-react'
import day from './art/day.webp'
import dusk from './art/dusk.webp'
import night from './art/night.webp'

export const scenes = { day, dusk, night }
const names = { day: '海风晴日', dusk: '落日余晖', night: '星河夜色', custom: '我的壁纸' }

export function Panel({ title, close, children }) {
  const dialog = useRef(null)
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-labelledby="panel-title"
      onCancel={close}
      onClick={(event) => {
        if (event.target === dialog.current) close()
      }}
    >
      <div className="panel">
        <div className="panel-title">
          <h2 id="panel-title">{title}</h2>
          <button className="icon-btn" aria-label="关闭" onClick={close}>
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Todos({ todos, update }) {
  const input = useRef(null)
  const done = todos.filter((item) => item.done).length
  function add(event) {
    event.preventDefault()
    const text = input.current.value.trim()
    if (!text) return input.current.focus()
    update({ todos: [{ text, done: false, id: Date.now() }, ...todos] })
    input.current.value = ''
    input.current.focus()
  }
  return (
    <>
      <form className="new-todo" onSubmit={add}>
        <input ref={input} aria-label="新待办" placeholder="添加一件待办…" maxLength={160} />
        <button aria-label="添加待办" className="primary">
          <Plus size={22} />
        </button>
      </form>
      {!todos.length && (
        <div className="empty">
          <ListChecks size={34} />
          还没有待办
        </div>
      )}
      {todos.map((item) => (
        <div className="todo" key={item.id}>
          <label>
            <input
              type="checkbox"
              checked={item.done}
              onChange={() =>
                update({
                  todos: todos.map((t) => (t.id === item.id ? { ...t, done: !t.done } : t)),
                })
              }
            />
            <span>{item.text}</span>
          </label>
          <button
            className="icon-btn"
            aria-label={'删除' + item.text}
            onClick={() => update({ todos: todos.filter((t) => t.id !== item.id) })}
          >
            <Trash2 size={17} />
          </button>
        </div>
      ))}
      {!!todos.length && (
        <div className="summary">
          <span>
            已完成 {done} / {todos.length}
          </span>
          {done > 0 && (
            <button onClick={() => update({ todos: todos.filter((t) => !t.done) })}>清除已完成</button>
          )}
        </div>
      )}
    </>
  )
}

export function Settings({ prefs, update, open }) {
  return (
    <>
      {Object.entries({
        newTab: '在新标签页打开搜索和网站',
        seconds: '时钟显示秒数',
        lunar: '显示农历',
        auto: '跟随时间切换壁纸',
        dark: '深色模式',
      }).map(([key, label]) => (
        <label className="setting" key={key}>
          {label}
          <input
            type="checkbox"
            role="switch"
            checked={prefs[key]}
            onChange={(e) => update({ [key]: e.target.checked })}
          />
        </label>
      ))}
      <label className="motto">
        首页寄语
        <input
          placeholder="留空即可隐藏"
          value={prefs.quote}
          onChange={(e) => update({ quote: e.target.value })}
          maxLength={32}
        />
      </label>
      <button className="setting" onClick={() => open('links')}>
        管理快捷方式
        <ChevronRight size={19} />
      </button>
      <button className="setting" onClick={() => open('wall')}>
        选择壁纸
        <ChevronRight size={19} />
      </button>
      <p className="note">设置、快捷方式和待办仅保存在此浏览器里。</p>
    </>
  )
}

export function Wallpapers({ choices, active, update, close, saveCustom }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function choose(key) {
    update({ scene: key, auto: false })
    close()
  }
  async function upload(e) {
    const input = e.target
    const file = input.files[0]
    if (!file) return
    e.target.value = ''
    if (file.size > 20 * 1024 * 1024) return setError('请选择小于 20 MB 的图片')
    setBusy(true)
    try {
      const image = await createImageBitmap(file)
      if (!input.isConnected) return image.close()
      const scale = Math.min(1, 1920 / Math.max(image.width, image.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.width * scale))
      canvas.height = Math.max(1, Math.round(image.height * scale))
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
      image.close()
      saveCustom(canvas.toDataURL('image/jpeg', 0.86))
      choose('custom')
    } catch {
      setBusy(false)
      setError('图片读取或保存失败，请尝试较小的 JPG 或 PNG 图片。')
    }
  }
  return (
    <>
      <div className="wall-grid">
        {Object.entries(choices).map(([key, url]) => (
          <button key={key} onClick={() => choose(key)} aria-pressed={key === active} disabled={busy}>
            <img alt="" src={url} />
            <span>
              {names[key]}
              {key === active && <Check size={16} />}
            </span>
          </button>
        ))}
        <label className="upload">
          <Upload size={24} />
          {busy ? '正在处理…' : '上传壁纸'}
          <input
            type="file"
            disabled={busy}
            accept="image/png,image/jpeg,image/webp"
            onChange={upload}
          />
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      {choices.custom && (
        <button
          className="muted"
          onClick={() => {
            saveCustom('')
            if (active === 'custom') update({ scene: 'day' })
          }}
        >
          移除我的壁纸
        </button>
      )}
      <p className="note">手动选择壁纸会关闭自动切换。上传的图片只保存在当前浏览器。</p>
    </>
  )
}
