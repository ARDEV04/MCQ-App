
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';

export default function ManageExam() {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [newQ, setNewQ] = useState('');
  const [newOptions, setNewOptions] = useState([{text:''},{text:''},{text:''},{text:''}]);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [error, setError] = useState('');

  async function load() {
    try {
      const data = await api(`/exams/${id}/full`);
      setExam(data.exam);
      setQuestions(data.questions);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function addQuestion(e) {
    e.preventDefault();
    try {
      const q = await api(`/exams/${id}/questions`, 'POST', { text: newQ });
      // add options
      for (let i=0;i<newOptions.length;i++) {
        const opt = newOptions[i];
        if (!opt.text.trim()) continue;
        await api(`/exams/questions/${q.id}/options`, 'POST', { text: opt.text, isCorrect: i === correctIndex });
      }
      setNewQ('');
      setNewOptions([{text:''},{text:''},{text:''},{text:''}]);
      setCorrectIndex(0);
      await load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <h2>Manage Exam</h2>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {exam && (
        <div style={{ marginBottom: 16 }}>
          <div><strong>Title:</strong> {exam.title}</div>
          <div><strong>Description:</strong> {exam.description || '—'}</div>
          <div><strong>Status:</strong> {exam.isPublished ? 'Published' : 'Draft'}</div>
        </div>
      )}

      <h3>Add Question</h3>
      <form onSubmit={addQuestion} style={{ display:'grid', gap:8, maxWidth: 600 }}>
        <textarea placeholder="Question text" value={newQ} onChange={e=>setNewQ(e.target.value)} />
        <div>
          <strong>Options</strong>
          {newOptions.map((o, idx) => (
            <div key={idx} style={{ display:'flex', gap:8, alignItems:'center', margin:'4px 0' }}>
              <input style={{ flex: 1 }} placeholder={`Option ${idx+1}`} value={o.text}
                     onChange={e=>{
                       const copy=[...newOptions]; copy[idx].text=e.target.value; setNewOptions(copy);
                     }} />
              <label>
                <input type="radio" name="correct" checked={correctIndex===idx} onChange={()=>setCorrectIndex(idx)} />
                Correct
              </label>
            </div>
          ))}
        </div>
        <button type="submit">Add Question</button>
      </form>

      <h3 style={{ marginTop: 24 }}>Questions</h3>
      <ol>
        {questions.map(q => (
          <li key={q.id} style={{ marginBottom: 12 }}>
            <div>{q.text}</div>
            <ul>
              {q.options.map(o => (
                <li key={o.id}>{o.text} {o.isCorrect ? '(correct)' : ''}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
