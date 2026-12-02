import React, { useState, useEffect } from 'react'
import {
  Film, Plus, BookOpen, Users,
  Clapperboard, Save, Download
} from 'lucide-react'

const KEY = 'hikaya-projects'

export default function App() {
  const [projects, setProjects] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || []
    } catch {
      return []
    }
  })

  const [active, setActive] = useState(null)
  const [tab, setTab] = useState('story')
  const [status, setStatus] = useState('')

  const project = projects.find(p => p.id === active)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(projects))
      setStatus('تم الحفظ محلياً')
    } catch {
      setStatus('تعذر الحفظ المحلي')
    }
  }, [projects])

  function createProject() {
    const p = {
      id: crypto.randomUUID(),
      title: 'مشروع سينمائي جديد',
      genre: 'دراما',
      story: '',
      script: '',
      characters: [],
      scenes: []
    }

    setProjects(old => [...old, p])
    setActive(p.id)
    setTab('story')
  }

  function update(data) {
    setProjects(old =>
      old.map(p => p.id === active ? { ...p, ...data } : p)
    )
  }

  function addCharacter() {
    update({
      characters: [
        ...project.characters,
        { name: '', description: '' }
      ]
    })
  }

  function addScene() {
    update({
      scenes: [
        ...project.scenes,
        { title: '', location: '', description: '', dialogue: '' }
      ]
    })
  }

  function editItem(key, index, field, value) {
    update({
      [key]: project[key].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    })
  }

  function removeItem(key, index) {
    update({
      [key]: project[key].filter((_, i) => i !== index)
    })
  }

  function exportProject() {
    const blob = new Blob(
      [JSON.stringify(project, null, 2)],
      { type: 'application/json' }
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'hikaya-project.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="studio" dir="rtl">
      <header className="header">
        <Film size={36} />
        <div>
          <h1>استوديو الحكاية</h1>
          <small>HIKAYA AI STUDIO</small>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <h2>من الفكرة إلى الشاشة</h2>
          <p>مساحتك لصناعة الأفلام والمسلسلات</p>
          <button onClick={createProject}>
            <Plus size={20} /> مشروع جديد
          </button>
        </section>

        <section className="projects">
          <h2>مشاريعي</h2>
          {projects.length === 0 && (
            <p>ابدأ بإنشاء مشروعك السينمائي الأول</p>
          )}

          {projects.map(p => (
            <button
              key={p.id}
              className={active === p.id ? 'active' : ''}
              onClick={() => setActive(p.id)}
            >
              <Film size={18} /> {p.title}
            </button>
          ))}
        </section>

        {project && (
          <section className="workspace">
            <input
              value={project.title}
              placeholder="اسم المشروع"
              onChange={e => update({ title: e.target.value })}
            />

            <select
              value={project.genre}
              onChange={e => update({ genre: e.target.value })}
            >
              {['دراما', 'أكشن', 'رعب', 'كوميديا',
                'خيال علمي', 'تاريخي', 'رومانسي'].map(g => (
                <option key={g}>{g}</option>
              ))}
            </select>

            <nav className="tabs">
              <button onClick={() => setTab('story')}>
                <BookOpen size={18} /> القصة
              </button>
              <button onClick={() => setTab('script')}>
                <Film size={18} /> السيناريو
              </button>
              <button onClick={() => setTab('characters')}>
                <Users size={18} /> الشخصيات
              </button>
              <button onClick={() => setTab('scenes')}>
                <Clapperboard size={18} /> المشاهد
              </button>
            </nav>

            {tab === 'story' && (
              <textarea
                placeholder="اكتب فكرة الفيلم أو المسلسل..."
                value={project.story}
                onChange={e => update({ story: e.target.value })}
              />
            )}

            {tab === 'script' && (
              <textarea
                placeholder="اكتب السيناريو والحوارات..."
                value={project.script}
                onChange={e => update({ script: e.target.value })}
              />
            )}

            {tab === 'characters' && (
              <div>
                <h2>تصميم الشخصيات</h2>
                {project.characters.map((c, i) => (
                  <article className="panel" key={i}>
                    <input
                      placeholder="اسم الشخصية"
                      value={c.name}
                      onChange={e => editItem(
                        'characters', i, 'name', e.target.value
                      )}
                    />
                    <textarea
                      placeholder="الملامح والعمر والملابس والصفات"
                      value={c.description}
                      onChange={e => editItem(
                        'characters', i, 'description', e.target.value
                      )}
                    />
                    <button onClick={() => removeItem('characters', i)}>
                      حذف الشخصية
                    </button>
                  </article>
                ))}
                <button onClick={addCharacter}>
                  <Plus size={18} /> إضافة شخصية
                </button>
              </div>
            )}

            {tab === 'scenes' && (
              <div>
                <h2>إدارة المشاهد</h2>
                {project.scenes.map((s, i) => (
                  <article className="panel" key={i}>
                    <h3>المشهد {i + 1}</h3>
                    {[
                      ['title', 'عنوان المشهد'],
                      ['location', 'مكان التصوير'],
                      ['description', 'وصف المشهد والإضاءة والكاميرا'],
                      ['dialogue', 'الحوار واللهجة العراقية']
                    ].map(([field, label]) => (
                      <textarea
                        key={field}
                        placeholder={label}
                        value={s[field]}
                        onChange={e => editItem(
                          'scenes', i, field, e.target.value
                        )}
                      />
                    ))}
                    <button onClick={() => removeItem('scenes', i)}>
                      حذف المشهد
                    </button>
                  </article>
                ))}
                <button onClick={addScene}>
                  <Plus size={18} /> إضافة مشهد
                </button>
              </div>
            )}

            <div className="actions">
              <span><Save size={18} /> {status}</span>
              <button onClick={exportProject}>
                <Download size={18} /> تصدير المشروع
              </button>
            </div>
          </section>
        )}

        <footer>
          استوديو الحكاية © 2026 | V0.1.0
        </footer>
      </main>
    </div>
  )
}