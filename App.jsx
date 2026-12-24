import React, { useEffect, useMemo, useState } from "react";
import {
  Search, Plus, SlidersHorizontal, MoreHorizontal, CalendarDays, UserRound,
  Circle, CheckCircle2, X, Trash2, Pencil, ArrowRight, LayoutGrid,
  PanelTop, ChevronDown, Command, ListTodo
} from "lucide-react";

const STATUSES = [
  { id: "backlog", title: "Бэклог", subtitle: "Идеи и будущие задачи", tone: "lavender" },
  { id: "progress", title: "В работе", subtitle: "Сейчас выполняются", tone: "blue" },
  { id: "review", title: "Ревью", subtitle: "Ожидают проверки", tone: "peach" },
  { id: "testing", title: "Тестирование", subtitle: "Проверка результата", tone: "mint" },
  { id: "done", title: "Готово", subtitle: "Завершённые задачи", tone: "pink" }
];

const initialTasks = [
  { id: 1, title: "Продумать структуру проекта", description: "Определить основные страницы и компоненты приложения.", status: "backlog", priority: "Средний", tag: "Планирование", due: "2026-12-28", assignee: "Алексей" },
  { id: 2, title: "Собрать дизайн-систему", description: "Подобрать цвета, типографику, отступы и состояния элементов.", status: "backlog", priority: "Низкий", tag: "Дизайн", due: "2026-12-30", assignee: "Мария" },
  { id: 3, title: "Сверстать Kanban-доску", description: "Создать пять колонок и адаптивную сетку карточек.", status: "progress", priority: "Высокий", tag: "Frontend", due: "2026-12-26", assignee: "Алексей" },
  { id: 4, title: "Реализовать создание задач", description: "Добавить форму с названием, описанием, приоритетом и сроком.", status: "progress", priority: "Средний", tag: "Frontend", due: "2026-12-27", assignee: "Ирина" },
  { id: 5, title: "Проверить отображение карточек", description: "Проверить длинные названия, пустые поля и разные приоритеты.", status: "review", priority: "Средний", tag: "QA", due: "2026-12-25", assignee: "Мария" },
  { id: 6, title: "Протестировать адаптивность", description: "Проверить интерфейс на мобильных и планшетных экранах.", status: "testing", priority: "Высокий", tag: "QA", due: "2026-12-29", assignee: "Ирина" },
  { id: 7, title: "Создать репозиторий", description: "Подготовить Git-репозиторий и базовую структуру проекта.", status: "done", priority: "Низкий", tag: "Подготовка", due: "2026-12-22", assignee: "Алексей" },
  { id: 8, title: "Настроить окружение", description: "Установить зависимости и проверить запуск приложения.", status: "done", priority: "Средний", tag: "Frontend", due: "2026-12-23", assignee: "Ирина" }
];

const emptyForm = { title: "", description: "", status: "backlog", priority: "Средний", tag: "Frontend", due: "", assignee: "" };
const priorityClass = { "Высокий": "high", "Средний": "medium", "Низкий": "low" };

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem("pastelflow-tasks");
      return saved ? JSON.parse(saved) : initialTasks;
    } catch { return initialTasks; }
  });
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Все");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [dragged, setDragged] = useState(null);
  const [menuFor, setMenuFor] = useState(null);

  useEffect(() => localStorage.setItem("pastelflow-tasks", JSON.stringify(tasks)), [tasks]);

  const visibleTasks = useMemo(() => tasks.filter(task => {
    const matchesQuery = `${task.title} ${task.description} ${task.tag} ${task.assignee}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "Все" || task.priority === filter;
    return matchesQuery && matchesFilter;
  }), [tasks, query, filter]);

  const completed = tasks.filter(t => t.status === "done").length;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;

  function openCreate(status = "backlog") {
    setEditing(null); setForm({ ...emptyForm, status }); setModal(true);
  }
  function openEdit(task) {
    setEditing(task.id);
    setForm({ ...emptyForm, ...task });
    setModal(true); setMenuFor(null);
  }
  function saveTask(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editing) setTasks(prev => prev.map(t => t.id === editing ? { ...t, ...form, title: form.title.trim() } : t));
    else setTasks(prev => [{ ...form, id: Date.now(), title: form.title.trim() }, ...prev]);
    setModal(false); setEditing(null); setForm(emptyForm);
  }
  function deleteTask(id) {
    setTasks(prev => prev.filter(t => t.id !== id)); setMenuFor(null);
  }
  function moveTask(id, status) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  }
  function onDrop(e, status) {
    e.preventDefault();
    if (dragged) moveTask(dragged, status);
    setDragged(null);
  }
  function formatDate(date) {
    if (!date) return "";
    return new Date(`${date}T00:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
  }

  return (
    <div className="app-shell" onClick={() => menuFor && setMenuFor(null)}>
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><LayoutGrid size={19} /></div>
          <div><strong>Tanin</strong><span>пространство для идей</span></div>
        </div>
        <div className="workspace"><PanelTop size={16} /><span>Мой проект</span><ChevronDown size={15} /></div>
        <div className="top-actions">
          <div className="searchbox"><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Поиск задач..." /><kbd>⌘ K</kbd></div>
          <div className="avatar-stack"><span>А</span><span>М</span><span>И</span><b>+2</b></div>
          <button className="invite-button" onClick={() => openCreate()}><Plus size={16} /> Новая задача</button>
        </div>
      </header>

      <main className="main-content">
        <section className="page-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-dot" /> РАБОЧЕЕ ПРОСТРАНСТВО</div>
            <h1>Доска проекта <span className="heading-emoji">✳</span></h1>
            <p>Планируйте работу, следите за прогрессом и достигайте целей вместе.</p>
          </div>
          <div className="heading-right">
            <div className="progress-card">
              <div className="progress-copy"><span>Общий прогресс</span><strong>{progress}%</strong></div>
              <div className="progress-track"><div style={{ width: `${progress}%` }} /></div>
              <small>{completed} из {tasks.length} задач завершено</small>
            </div>
          </div>
        </section>

        <section className="toolbar">
          <div className="view-tabs"><button className="active"><LayoutGrid size={16} /> Доска</button><button><ListTodo size={16} /> Список</button></div>
          <div className="toolbar-right">
            <label className="filter-control"><SlidersHorizontal size={15} /><select value={filter} onChange={e => setFilter(e.target.value)}><option>Все</option><option>Высокий</option><option>Средний</option><option>Низкий</option></select><ChevronDown size={13} /></label>
            <span className="task-total">{visibleTasks.length} задач</span>
          </div>
        </section>

        <section className="board" aria-label="Kanban-доска">
          {STATUSES.map((status, index) => {
            const columnTasks = visibleTasks.filter(t => t.status === status.id);
            return (
              <div className="column" key={status.id} onDragOver={e => e.preventDefault()} onDrop={e => onDrop(e, status.id)}>
                <div className="column-header">
                  <div className={`column-icon ${status.tone}`}><span /></div>
                  <div className="column-title-wrap"><h2>{status.title}</h2><p>{status.subtitle}</p></div>
                  <span className="column-count">{columnTasks.length}</span>
                  <button className="icon-button add-column" title="Добавить задачу" onClick={() => openCreate(status.id)}><Plus size={17} /></button>
                </div>
                <div className="task-list">
                  {columnTasks.map(task => (
                    <article className={`task-card ${task.status === "done" ? "is-done" : ""}`} key={task.id}
                      draggable onDragStart={() => setDragged(task.id)} onDragEnd={() => setDragged(null)}>
                      <div className="card-topline">
                        <span className={`tag tag-${status.tone}`}>{task.tag || "Без категории"}</span>
                        <div className="card-menu-wrap" onClick={e => e.stopPropagation()}>
                          <button className="icon-button more-button" onClick={() => setMenuFor(menuFor === task.id ? null : task.id)} aria-label="Меню задачи"><MoreHorizontal size={18} /></button>
                          {menuFor === task.id && <div className="context-menu">
                            <button onClick={() => openEdit(task)}><Pencil size={14} /> Редактировать</button>
                            <button className="danger" onClick={() => deleteTask(task.id)}><Trash2 size={14} /> Удалить</button>
                          </div>}
                        </div>
                      </div>
                      <h3>{task.title}</h3>
                      {task.description && <p className="task-description">{task.description}</p>}
                      <div className="card-bottom">
                        <div className="card-meta">
                          <span className={`priority ${priorityClass[task.priority] || "medium"}`}><i />{task.priority}</span>
                          {task.due && <span className="date-meta"><CalendarDays size={13} />{formatDate(task.due)}</span>}
                        </div>
                        <div className="assignee" title={task.assignee || "Не назначено"}>{task.assignee ? task.assignee.slice(0, 1).toUpperCase() : <UserRound size={13} />}</div>
                      </div>
                      <div className="card-move">
                        <span>Переместить</span>
                        <select aria-label="Изменить статус" value={task.status} onChange={e => moveTask(task.id, e.target.value)}>
                          {STATUSES.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                        </select>
                        <ArrowRight size={13} />
                      </div>
                    </article>
                  ))}
                  {columnTasks.length === 0 && <div className="empty-column"><div className="empty-icon"><Plus size={18} /></div><span>Пока здесь пусто</span><button onClick={() => openCreate(status.id)}>Добавить задачу</button></div>}
                </div>
                <button className="add-task" onClick={() => openCreate(status.id)}><Plus size={16} /> Добавить задачу</button>
              </div>
            );
          })}
        </section>
        <footer className="footer"><span>✳ Сделано с заботой о продуктивности</span><span><span className="online-dot" /> Все изменения сохранены</span></footer>
      </main>

      {modal && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setModal(false)}>
        <form className="task-modal" onSubmit={saveTask}>
          <div className="modal-heading"><div><span className="modal-kicker">{editing ? "ИЗМЕНЕНИЕ ЗАДАЧИ" : "НОВАЯ ЗАДАЧА"}</span><h2>{editing ? "Редактировать задачу" : "Создать задачу"}</h2></div><button type="button" className="icon-button close-button" onClick={() => setModal(false)}><X size={19} /></button></div>
          <label className="field-label">Название задачи <em>*</em><input autoFocus required maxLength={90} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Например, разработать главную страницу" /></label>
          <label className="field-label">Описание<textarea rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Добавьте немного подробностей..." /></label>
          <div className="form-grid">
            <label className="field-label">Статус<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>{STATUSES.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
            <label className="field-label">Приоритет<select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}><option>Низкий</option><option>Средний</option><option>Высокий</option></select></label>
            <label className="field-label">Категория<input value={form.tag} onChange={e => setForm({ ...form, tag: e.target.value })} placeholder="Frontend" /></label>
            <label className="field-label">Срок выполнения<input type="date" value={form.due} onChange={e => setForm({ ...form, due: e.target.value })} /></label>
          </div>
          <label className="field-label">Ответственный<input value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })} placeholder="Имя участника" /></label>
          <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setModal(false)}>Отмена</button><button className="save-button" type="submit">{editing ? "Сохранить изменения" : "Создать задачу"}</button></div>
        </form>
      </div>}
    </div>
  );
}

export default App;