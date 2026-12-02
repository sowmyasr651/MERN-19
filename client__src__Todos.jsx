import { useState, useEffect } from 'react';
import { api } from './api.js';

export default function Todos({ onLogout }) {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    api('/todos').then(setTodos).catch(onLogout);
  }, []);

  const addTodo = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const todo = await api('/todos', 'POST', { text });
    setTodos([...todos, todo]);
    setText('');
  };

  const toggleTodo = async (todo) => {
    const updated = await api(`/todos/${todo._id}`, 'PUT', {
      text: todo.text,
      done: !todo.done
    });
    setTodos(todos.map((t) => t._id === todo._id ? updated : t));
  };

  const deleteTodo = async (id) => {
    await api(`/todos/${id}`, 'DELETE');
    setTodos(todos.filter((t) => t._id !== id));
  };

  return (
    <div className="container mt-4" style={{ maxWidth: 500 }}>
      <div className="d-flex justify-content-between mb-3">
        <h3>My To-Dos</h3>
        <button className="btn btn-outline-secondary btn-sm" onClick={onLogout}>Logout</button>
      </div>

      <form className="d-flex gap-2 mb-3" onSubmit={addTodo}>
        <input className="form-control" placeholder="New task"
          value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-primary">Add</button>
      </form>

      <ul className="list-group">
        {todos.map((t) => (
          <li key={t._id} className="list-group-item d-flex justify-content-between align-items-center">
            <span
              style={{ textDecoration: t.done ? 'line-through' : 'none', cursor: 'pointer' }}
              onClick={() => toggleTodo(t)}
            >
              {t.text}
            </span>
            <button className="btn btn-sm btn-outline-danger" onClick={() => deleteTodo(t._id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
