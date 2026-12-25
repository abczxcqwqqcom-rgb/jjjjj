import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Search as Magnifier } from 'lucide-react'
import { FcGoogle } from 'react-icons/fc'
import { SiBaidu, SiDuckduckgo } from 'react-icons/si'
import { destination, engines } from './utils'

function EngineIcon({ name }) {
  if (name === 'google') return <FcGoogle />
  if (name === 'baidu') return <SiBaidu color="#2932e1" />
  if (name === 'duck') return <SiDuckduckgo color="#ea582b" />
  return <b style={{ color: '#008b88' }}>B</b>
}

export default function Search({ prefs, update }) {
  const [open, setOpen] = useState(false)
  const container = useRef(null)
  const input = useRef(null)
  const { engine, newTab } = prefs
  useEffect(() => {
    if (!open) return
    const outside = (e) => {
      if (!container.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  function submit(e) {
    e.preventDefault()
    const url = destination(input.current.value, engine)
    if (!url) return input.current.focus()
    if (newTab) window.open(url, '_blank', 'noopener,noreferrer')
    else window.location.assign(url)
  }

  return (
    <form className="search" role="search" onSubmit={submit}>
      <div
        className="engine"
        ref={container}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setOpen(false)
            input.current.focus()
          }
        }}
      >
        <button
          className="switcher"
          type="button"
          aria-label={'切换搜索引擎，当前为' + engines[engine][0]}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <EngineIcon name={engine} />
          <ChevronDown size="0.72em" strokeWidth={2.5} />
        </button>
        {open && (
          <div className="engine-menu">
            {Object.entries(engines).map(([id, [label]]) => (
              <button
                type="button"
                key={id}
                onClick={() => {
                  update({ engine: id })
                  setOpen(false)
                  input.current.focus()
                }}
              >
                <EngineIcon name={id} />
                {label}
                {id === engine && <Check size={16} />}
              </button>
            ))}
          </div>
        )}
      </div>
      <input
        aria-label="搜索或输入网址"
        ref={input}
        placeholder="搜索或输入网址"
        enterKeyHint="search"
        spellCheck="false"
        autoComplete="off"
      />
      <button className="search-go" aria-label="搜索">
        <Magnifier size="1em" strokeWidth={2} />
      </button>
    </form>
  )
}
