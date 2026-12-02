import { useState, useRef, useEffect } from 'react'
import { useOs } from '#store/osContext'
import { useWindows } from '#store/windowContext'
import { useContent } from '#store/contentContext'
import Window from '#components/Window'

const Terminal = () => {
  const { os, toggle } = useOs()
  const { openWindow } = useWindows()
  const { content } = useContent()
  const techStack = content.techStack || []
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([])
  const [showStack, setShowStack] = useState(true)
  const bottomRef = useRef(null)

  const promptUser = os === 'linux' ? 'kandi@pc' : 'visitor@portfolio'

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history])

  const runCommand = (raw) => {
    const cmd = raw.trim()
    if (!cmd) return
    const lower = cmd.toLowerCase()

    if (lower === 'clear') {
      setHistory([])
      setShowStack(false)
      return
    }

    if (lower === 'stack' || lower === 'stack --list') {
      setShowStack(true)
      setHistory((h) => [...h, { cmd, out: 'Displayed tech stack above.' }])
      return
    }

    let out = ''
    if (lower === 'help') {
      out =
        'Available commands: help, whoami, cat path.txt, ls, neofetch, stack, theme, open <finder|safari|photos|contact|resume>, clear'
    } else if (lower === 'whoami') {
      out =
        os === 'linux'
          ? 'Kandi. PM and UI/UX designer, Buea. Moving into blue team.'
          : 'Kandi — Software Engineer, Creative Technologist & Builder'
    } else if (lower === 'cat path.txt') {
      out = 'SOC + AppSec -> Cloud security -> DevSecOps'
    } else if (lower === 'ls' || lower === 'ls lab-notes' || lower === 'ls lab-notes/') {
      out =
        os === 'linux'
          ? '01-macbook-hardening  02-spot-the-phish  03-juice-shop-assessment  04-detection-as-code'
          : 'Projects/   README.md   Resume.pdf   Gallery/   Articles/   Contact.app'
    } else if (lower === 'neofetch') {
      out =
        os === 'linux'
          ? 'OS: Ubuntu 24.04 LTS (Kandi PC)\nShell: bash 5.2\nDE: GNOME 46 (Yaru Dark)\nAccent: #e95420\nAnimations: GSAP 3.15'
          : 'OS: macOS Sequoia (MacLifolio Edition)\nShell: zsh 5.9\nDE: Aqua Spatial Glass\nAccent: #0a84ff\nAnimations: GSAP 3.15'
    } else if (lower === 'theme') {
      toggle()
      out = `Switched OS theme to ${os === 'linux' ? 'macOS (light)' : 'Ubuntu Linux (dark)'}.`
    } else if (lower.startsWith('open ')) {
      const target = lower.replace('open ', '').trim()
      const valid = ['finder', 'safari', 'photos', 'contact', 'resume']
      if (valid.includes(target)) {
        openWindow(target)
        out = `Opening ${target}...`
      } else {
        out = `Unknown app "${target}". Try: ${valid.join(', ')}`
      }
    } else {
      out = `command not found: ${cmd}. Type "help" for available commands.`
    }

    setHistory((h) => [...h, { cmd, out }])
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    runCommand(input)
    setInput('')
  }

  return (
    <Window
      id="terminal"
      title={os === 'linux' ? 'Terminal — bash' : 'Skills — zsh'}
      icon="/images/terminal.png"
      initialPosition={{ x: 160, y: 100 }}
      className="os-window--terminal"
    >
      <div className="terminal">
        {showStack && (
          <>
            <div className="terminal__prompt">
              <span className="terminal__user">{promptUser}</span>
              <span className="terminal__path">~</span>
              <span className="terminal__cmd">stack --list</span>
            </div>

            <div className="terminal__stack">
              {techStack.map((group) => (
                <div key={group.category} className="terminal__group">
                  <div className="terminal__label">
                    <span className="terminal__check">✓</span>
                    <h3>{group.category}</h3>
                  </div>
                  <ul className="terminal__items">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="terminal__foot">
              <p>● Process finished with exit code 0 — type &quot;help&quot; below</p>
            </div>
          </>
        )}

        {history.length > 0 && (
          <div className="terminal__history">
            {history.map((entry, idx) => (
              <div key={idx} className="terminal__entry">
                <div className="terminal__prompt">
                  <span className="terminal__user">{promptUser}</span>
                  <span className="terminal__path">~</span>
                  <span className="terminal__cmd">{entry.cmd}</span>
                </div>
                {entry.out && <pre className="terminal__output">{entry.out}</pre>}
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="terminal__input-row">
          <span className="terminal__user">{promptUser}</span>
          <span className="terminal__path">~</span>
          <input
            type="text"
            className="terminal__input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type help, neofetch, theme..."
            aria-label="Terminal command input"
          />
        </form>
        <div ref={bottomRef} />
      </div>
    </Window>
  )
}

export default Terminal