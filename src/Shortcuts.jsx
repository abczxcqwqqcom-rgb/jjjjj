import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { SiBilibili, SiGithub, SiXiaohongshu, SiYoutube } from 'react-icons/si'
import { RiOpenaiFill } from 'react-icons/ri'
import { webAddress } from './utils'

export const initialLinks = [
  { name: '知乎', url: 'https://www.zhihu.com/' },
  { name: '哔哩哔哩', url: 'https://www.bilibili.com/' },
  { name: 'GitHub', url: 'https://github.com/' },
  { name: 'YouTube', url: 'https://www.youtube.com/' },
  { name: 'ChatGPT', url: 'https://chatgpt.com/' },
  { name: '小红书', url: 'https://www.xiaohongshu.com/' },
]

function Logo({ link }) {
  const host = new URL(link.url).hostname.replace(/^www\./, '')
  switch (host) {
    case 'zhihu.com':
      return <strong className="zhihu">知</strong>
    case 'bilibili.com':
      return <SiBilibili color="#ff407f" />
    case 'github.com':
      return <SiGithub color="#0c0c0c" />
    case 'youtube.com':
      return <SiYoutube color="#ff0000" />
    case 'chatgpt.com':
      return <RiOpenaiFill color="#0b0b0b" size="1.18em" />
    case 'xiaohongshu.com':
      return <SiXiaohongshu color="#fa1026" size="1.25em" />
    default:
      return <b className="initial">{Array.from(link.name)[0]}</b>
  }
}

export function Shortcuts({ prefs, edit }) {
  return (
    <nav aria-label="快捷方式" className="shortcuts">
      {prefs.links.map((link, i) => (
        <div className="shortcut" key={link.url}>
          <a
            href={link.url}
            target={prefs.newTab ? '_blank' : '_self'}
            rel="noreferrer"
            title={link.name}
            onContextMenu={(event) => {
              event.preventDefault()
              edit(i)
            }}
          >
            <span className="tile">
              <Logo link={link} />
            </span>
            <span className="label">{link.name}</span>
          </a>
          <button className="edit" aria-label={'编辑' + link.name} onClick={() => edit(i)}>
            <Pencil size={14} />
          </button>
        </div>
      ))}
      <button className="shortcut add" onClick={() => edit(-1)}>
        <span className="tile glass">
          <Plus size="1em" strokeWidth={2} />
        </span>
        <span className="label">添加</span>
      </button>
    </nav>
  )
}

export function LinkForm({ prefs: { links }, index, update, close }) {
  const link = links[index]
  const [error, setError] = useState('')
  function save(e) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = data.get('name').trim()
    const url = webAddress(data.get('address'))
    if (!name) return setError('请输入网站名称')
    if (!url) return setError('请输入有效的网址，例如 example.com')
    if (links.some((item, i) => i !== index && item.url === url))
      return setError('这个网址已经添加过了')
    const next = [...links]
    next[link ? index : links.length] = { name, url }
    update({ links: next })
    close()
  }
  return (
    <form className="link-form" onSubmit={save}>
      <label>
        名称
        <input name="name" placeholder="网站名称" required maxLength={24} defaultValue={link?.name} />
      </label>
      <label>
        网址
        <input
          name="address"
          placeholder="https://example.com"
          inputMode="url"
          required
          maxLength={2048}
          defaultValue={link?.url}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        {link && (
          <button
            className="danger"
            type="button"
            onClick={() => {
              update({ links: links.filter((_, i) => i !== index) })
              close()
            }}
          >
            <Trash2 size={16} />
            删除
          </button>
        )}
        <button className="primary">{link ? '保存' : '添加'}</button>
      </div>
    </form>
  )
}
