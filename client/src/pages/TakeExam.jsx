
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';

export default function TakeExam() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [attemptId, setAttemptId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    async function start() {
      try {
        const data = await api(`/exams/${id}/start`, 'POST');
        setAttemptId(data.attemptId);
        setQuestions(data.questions);
      } catch (e) {
        setError(e.message);
      }
    }
    start();
  }, [id]);

  async function selectAnswer(qid, oid) {
    setAnswers({ ...answers, [qid]: oid });
    try {
      await api(`/attempts/${attemptId}/answer`, 'POST', { questionId: qid, optionId: oid });
    } catch (e) {
      setError(e.message);
    }
  }

  async function finish() {
    try {
      const res = await api(`/attempts/${attemptId}/finish`, 'POST');
      alert(`Score: ${res.score} / ${res.total}`);
      navigate('/student');
    } catch (e) { setError(e.message); }
  }

  return (
    <div>
      <h2>Take Exam</h2>
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <ol>
        {questions.map(q => (
          <li key={q.id} style={{ marginBottom: 12 }}>
            <div>{q.text}</div>
            <ul>
              {q.options.map(o => (
                <li key={o.id}>
                  <label style={{ cursor:'pointer' }}>
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      checked={answers[q.id] === o.id}
                      onChange={() => selectAnswer(q.id, o.id)}
                    />{' '}
                    {o.text}
                  </label>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      {questions.length > 0 && <button onClick={finish}>Submit Exam</button>}
    </div>
  );
}
