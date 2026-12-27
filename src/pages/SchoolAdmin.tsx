import React, { useState } from 'react';
import { Avatar, BarChart, Empty, Icon, SectionTitle, Stat } from '../components/ui';
import type { AppCtx } from '../lib/context';
import { SUBJECTS, subjectName } from '../lib/curriculum';
import type { Role, SubjectId } from '../lib/types';
import { uid } from '../lib/store';

export function SchoolPage(ctx: AppCtx) {
  const { db, user } = ctx;
  const inst = db.institutions.find((i) => i.id === user.institutionId) ?? db.institutions[0];
  const members = db.users.filter((u) => u.institutionId === inst?.id);
  const students = members.filter((u) => u.role === 'student');
  const teachers = members.filter((u) => u.role === 'teacher');
  const classes = db.schoolClasses.filter((c) => c.institutionId === inst?.id);
  const [tab, setTab] = useState<'overview' | 'people' | 'classes'>('overview');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('student');
  const [clsLevel, setClsLevel] = useState(11);
  const [section, setSection] = useState('A');
  const [newCls, setNewCls] = useState(9);
  const [newSection, setNewSection] = useState('C');
  const [assignTeacher, setAssignTeacher] = useState('');
  const [assignSubject, setAssignSubject] = useState<SubjectId>('physics');

  const byClass = [9, 10, 11, 12].map((c) => {
    const ms = db.attempts.filter((a) => a.classLevel === c && a.correct !== null);
    return { label: `Class ${c}`, value: ms.length ? Math.round((ms.filter((a) => a.correct).length / ms.length) * 100) : 0 };
  });
  const bySubject = SUBJECTS.map((s) => {
    const ms = db.attempts.filter((a) => a.subjectId === s.id && a.correct !== null);
    return { label: s.name, value: ms.length ? Math.round((ms.filter((a) => a.correct).length / ms.length) * 100) : 0 };
  });
  const weakTopics = (() => {
    const m = new Map<string, number>();
    db.attempts.filter((a) => a.correct === false).forEach((a) => m.set(a.topicTitle, (m.get(a.topicTitle) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  })();

  const createUser = () => {
    if (!name.trim() || !email.trim()) { ctx.toast('Name and email are required.'); return; }
    if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) { ctx.toast('That email already has an account.'); return; }
    ctx.update((d) => d.users.push({
      id: uid(), name: name.trim(), email: email.toLowerCase(), passwordHash: 'djb2:demo', role,
      boardId: inst.boardId, classLevel: role === 'student' ? clsLevel : undefined, section: role === 'student' ? section : undefined,
      institutionId: inst.id, language: 'en', avatarHue: 180 + Math.floor(Math.random() * 140), active: true, createdAt: new Date().toISOString(),
    }), `${role.replace('_', ' ')} account created (temporary password: demo1234 — in production set via secure invite).`);
    setName(''); setEmail('');
  };

  return (
    <div className="fadein">
      <SectionTitle title={inst.name} sub={`${inst.city} · Session ${inst.session} · ${inst.plan} · Punjab Board`} />
      <div className="grid g4" style={{ marginBottom: 18 }}>
        <Stat icon="grad" label="Students" value={students.length} sub="Enrolled accounts" />
        <Stat icon="users" label="Teachers" value={teachers.length} sub="Active staff" color="#7657E8" />
        <Stat icon="layers" label="Classes & sections" value={classes.length} sub={`Session ${inst.session}`} color="#16a34a" />
        <Stat icon="clip" label="Assessments taken" value={db.attempts.length} sub="Across the institution" color="#d97706" />
      </div>
      <div className="tabs">
        <button className={`tab ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>Overview & analytics</button>
        <button className={`tab ${tab === 'people' ? 'active' : ''}`} onClick={() => setTab('people')}>Students & teachers</button>
        <button className={`tab ${tab === 'classes' ? 'active' : ''}`} onClick={() => setTab('classes')}>Classes & assignments</button>
      </div>

      {tab === 'overview' && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', alignItems: 'start' }}>
          <div className="card card-pad"><b>Class-wise performance (%)</b><BarChart data={byClass} /></div>
          <div className="card card-pad"><b>Subject-wise performance (%)</b><BarChart data={bySubject} /></div>
          <div className="card card-pad">
            <b>Topics needing attention institution-wide</b>
            {weakTopics.length === 0 ? <p className="muted small" style={{ marginTop: 8 }}>No repeated misses recorded yet.</p>
              : weakTopics.map(([t, n]) => <div key={t} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #EEF1FB', fontSize: 13.5 }}><span>{t}</span><span className="chip chip-warn">{n} misses</span></div>)}
          </div>
          <div className="card card-pad">
            <b>Assessment trends</b>
            <p className="muted small" style={{ lineHeight: 1.6, marginTop: 8 }}>
              {db.attempts.length} recorded attempts. Zekâ Schools surfaces class-wise and subject-wise accuracy plus the
              most-missed topics so department heads can schedule revision — deeper predictive analytics arrive in a later phase (PRD §19).
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <span className="chip chip-blue">{students.length} students</span><span className="chip">{teachers.length} teachers</span><span className="chip chip-good">{inst.plan}</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'people' && (
        <div>
          <div className="card card-pad" style={{ marginBottom: 18 }}>
            <b>Create account</b>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10, marginTop: 12 }}>
              <input className="input" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
              <input className="input" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <select className="input" value={role} onChange={(e) => setRole(e.target.value as Role)}><option value="student">Student</option><option value="teacher">Teacher</option></select>
              {role === 'student' && <select className="input" value={clsLevel} onChange={(e) => setClsLevel(Number(e.target.value))}>{[9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}</select>}
              {role === 'student' && <input className="input" placeholder="Section" value={section} onChange={(e) => setSection(e.target.value)} />}
              <button className="btn btn-p" onClick={createUser}>Create account</button>
            </div>
          </div>
          <div className="card card-pad">
            <table className="dt"><thead><tr><th>Person</th><th>Role</th><th>Class</th><th>Status</th><th /></tr></thead>
              <tbody>{members.map((u) => (
                <tr key={u.id}>
                  <td><span style={{ display: 'flex', gap: 10, alignItems: 'center' }}><Avatar name={u.name} hue={u.avatarHue} size={32} /><span><b>{u.name}</b><br /><span className="muted small">{u.email}</span></span></span></td>
                  <td><span className="chip">{u.role.replace('_', ' ')}</span></td>
                  <td>{u.classLevel ? `Class ${u.classLevel} · ${u.section ?? ''}` : '—'}</td>
                  <td><span className={`chip ${u.active ? 'chip-good' : 'chip-bad'}`}>{u.active ? 'active' : 'deactivated'}</span></td>
                  <td><button className="btn btn-ghost btn-sm" onClick={() => ctx.update((d) => { const x = d.users.find((y) => y.id === u.id)!; x.active = !x.active; }, `${u.name} ${u.active ? 'deactivated' : 'reactivated'}.`)}>{u.active ? 'Deactivate' : 'Reactivate'}</button></td>
                </tr>
              ))}</tbody></table>
          </div>
        </div>
      )}

      {tab === 'classes' && (
        <div>
          <div className="card card-pad" style={{ marginBottom: 18 }}>
            <b>Add class / section</b>
            <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
              <select className="input" style={{ width: 150 }} value={newCls} onChange={(e) => setNewCls(Number(e.target.value))}>{[9, 10, 11, 12].map((c) => <option key={c} value={c}>Class {c}</option>)}</select>
              <input className="input" style={{ width: 120 }} placeholder="Section" value={newSection} onChange={(e) => setNewSection(e.target.value)} />
              <button className="btn btn-p" onClick={() => ctx.update((d) => d.schoolClasses.push({ id: uid(), institutionId: inst.id, classLevel: newCls, section: newSection }), 'Class created.')}>Add section</button>
            </div>
          </div>
          <div className="grid g2">
            {classes.map((c) => {
              const teacher = db.users.find((u) => u.id === c.teacherId);
              const n = students.filter((s) => s.classLevel === c.classLevel && (!c.section || s.section === c.section)).length;
              return (
                <div key={c.id} className="card card-pad">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <b>Class {c.classLevel} — Section {c.section}</b><span className="chip">{n} students</span>
                  </div>
                  <p className="muted small" style={{ margin: '6px 0 12px', lineHeight: 1.6 }}>
                    Teacher: <b style={{ color: '#101A35' }}>{teacher?.name ?? 'Not assigned'}</b>{c.subjectId ? ` · ${subjectName(c.subjectId)}` : ''}
                  </p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <select className="input" style={{ width: 190 }} value={assignTeacher} onChange={(e) => setAssignTeacher(e.target.value)}>
                      <option value="">Select teacher…</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <select className="input" style={{ width: 170 }} value={assignSubject} onChange={(e) => setAssignSubject(e.target.value as SubjectId)}>
                      {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <button className="btn btn-p btn-sm" onClick={() => { if (!assignTeacher) { ctx.toast('Choose a teacher first.'); return; } ctx.update((d) => { const x = d.schoolClasses.find((y) => y.id === c.id)!; x.teacherId = assignTeacher; x.subjectId = assignSubject; }, 'Teacher assigned.'); }}>Assign</button>
                  </div>
                </div>
              );
            })}
            {classes.length === 0 && <Empty icon="school" title="No classes yet" body="Add a class/section above, then assign teachers and subjects." />}
          </div>
        </div>
      )}
    </div>
  );
}
