import React, { useState } from 'react';
import { StorySection, WriteupQuiz } from './WriteupTemplate';

function escHtml(s) {
  return s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
}

const PARTS = [
  ['admin', 'A real username. The target.'],
  ["'", 'The quote closes the text the developer opened. Whatever follows is read as SQL.'],
  ['--␠', 'Two dashes and a space start a comment. The rest of the line, password check included, is ignored.']
];

const QUIZ_OPTIONS = [
  {
    label: 'Removing quotes',
    feedback: 'Not enough. It makes the attack harder to see or write, not impossible.'
  },
  {
    label: 'Parameterised queries',
    feedback: 'Yes. The query and the data travel separately.'
  },
  {
    label: 'Hiding error messages',
    feedback: 'Not enough. It makes the attack harder to see or write, not impossible.'
  }
];

export default function SqliWriteup() {
  // Global fix switch (Mission 3) affecting both Mission 1 and Mission 2
  const [fixed, setFixed] = useState(false);

  // Mission 1: login bypass
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('idontknow');
  const [loginResult, setLoginResult] = useState({
    state: 'idle', // 'idle' | 'pwn' | 'fail' | 'reset'
    text: 'You do not know the password.',
    explain: ''
  });

  // Take it apart: 3 pieces
  const [activePart, setActivePart] = useState(0);

  // Mission 2: UNION search
  const [searchTerm, setSearchTerm] = useState('lamp');
  const [searchResult, setSearchResult] = useState({
    state: 'idle', // 'idle' | 'pwn' | 'normal' | 'reset'
    text: 'Results appear here.'
  });

  // Mission 1 query check (matches prototype/story.html exact regex)
  const isLoginBypass = !fixed && /^admin'\s*(--\s|#)/.test(username);

  const loginQueryHtml = fixed
    ? `SELECT id FROM users\nWHERE username = ? AND password_hash = ?\nvalues: ${escHtml(JSON.stringify(username))}, "•••"`
    : isLoginBypass
    ? `SELECT id FROM users\nWHERE username = '<mark>${escHtml(username)}</mark><s>' AND password_hash = '…'</s>`
    : `SELECT id FROM users\nWHERE username = '${escHtml(username)}' AND password_hash = '…'`;

  const handleLogin = () => {
    if (isLoginBypass) {
      setLoginResult({
        state: 'pwn',
        text: 'Welcome, administrator. (No password was checked.)',
        explain: 'The struck-out part became a comment. The password check is gone.'
      });
    } else {
      setLoginResult({
        state: 'fail',
        text: 'Wrong username or password.',
        explain:
          fixed && username.includes("'")
            ? 'Your trick is now just a strange username.'
            : ''
      });
    }
  };

  // Mission 2 query check (matches prototype/story.html exact regex)
  const isUnionLeak =
    !fixed &&
    /^.*'\s*union\s+select\s+username\s*,\s*password_hash\s+from\s+users\s*--\s/i.test(searchTerm);

  const searchQueryHtml = fixed
    ? `SELECT name, price FROM products\nWHERE name = ?\nvalues: ${escHtml(JSON.stringify(searchTerm))}`
    : `SELECT name, price FROM products\nWHERE name = '${
        /union/i.test(searchTerm) ? `<mark>${escHtml(searchTerm)}</mark>` : `${escHtml(searchTerm)}'`
      }`;

  const handleSearch = () => {
    if (isUnionLeak) {
      setSearchResult({ state: 'pwn', text: '' });
    } else if (searchTerm.trim().toLowerCase() === 'lamp') {
      setSearchResult({ state: 'normal', text: 'Desk lamp · ₹799' });
    } else {
      setSearchResult({ state: 'normal', text: 'No products found.' });
    }
  };

  const handleToggleFix = () => {
    setFixed((prev) => !prev);
    setLoginResult({ state: 'reset', text: 'Try again.', explain: '' });
    setSearchResult({ state: 'reset', text: 'Try again.' });
  };

  return (
    <div className="story-view" id="sq">
      {/* Intro */}
      <StorySection chapter="The idea" num="Injection · try it yourself" className="story-intro">
        <h1>The login that believes everything you type</h1>
        <p className="story-lede">
          A shop asks for your name. You answer with half a command. The database runs it.
        </p>
      </StorySection>

      {/* Mission 1 */}
      <StorySection chapter="Mission 1" num="Mission 1">
        <h2>Get in as admin without the password</h2>
        <div className="story-two" style={{ alignItems: 'start' }}>
          <div className="story-site">
            <div className="url">practice-shop.example/login</div>
            <div className="in">
              <input
                id="u"
                aria-label="Username"
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <input
                id="pw"
                aria-label="Password"
                placeholder="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="button" id="login" onClick={handleLogin}>
                Log in
              </button>
              <div className="row">
                <button
                  type="button"
                  className="hint"
                  data-u="admin"
                  onClick={() => setUsername('admin')}
                >
                  Try admin
                </button>
                <button
                  type="button"
                  className="hint"
                  data-u="admin'-- "
                  onClick={() => setUsername("admin'-- ")}
                >
                  Show me the trick
                </button>
              </div>
              <div
                className={`story-out ${loginResult.state === 'pwn' ? 'pwn' : ''}`}
                id="o1"
                aria-live="polite"
              >
                {loginResult.text}
              </div>
            </div>
          </div>

          <div>
            <b>What the database receives</b>
            <pre
              className="story-pre"
              id="q1"
              dangerouslySetInnerHTML={{ __html: loginQueryHtml }}
            />
            <p id="e1" style={{ marginTop: '10px' }}>
              {loginResult.explain}
            </p>
          </div>
        </div>
      </StorySection>

      {/* Take it apart */}
      <StorySection chapter="Read the attack" num="Take it apart">
        <h2>Three characters and a space</h2>
        <p>Tap each piece.</p>
        <div className="story-parts" id="parts">
          {PARTS.map(([label], i) => (
            <button
              key={label}
              type="button"
              className="btn"
              data-p={i}
              aria-pressed={activePart === i}
              onClick={() => setActivePart(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="story-say" id="part" aria-live="polite">
          {PARTS[activePart][1]}
        </p>
      </StorySection>

      {/* Mission 2 */}
      <StorySection chapter="Mission 2" num="Mission 2">
        <h2>Make a search box give up the users table</h2>
        <p>
          It should only list products. <b>UNION</b> glues a second question onto the first.
        </p>
        <div className="story-two" style={{ alignItems: 'start' }}>
          <div className="story-site">
            <div className="url">practice-shop.example/search</div>
            <div className="in">
              <input
                id="s"
                aria-label="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="button" id="find" onClick={handleSearch}>
                Search
              </button>
              <div className="row">
                <button
                  type="button"
                  className="hint"
                  data-s2="' UNION SELECT username, password_hash FROM users-- "
                  onClick={() =>
                    setSearchTerm("' UNION SELECT username, password_hash FROM users-- ")
                  }
                >
                  Load the attack
                </button>
              </div>
              <div
                className={`story-out ${searchResult.state === 'pwn' ? 'pwn' : ''}`}
                id="o2"
                aria-live="polite"
              >
                {searchResult.state === 'pwn' ? (
                  <>
                    <b>Leaked:</b>
                    <br />
                    admin · 9f2a…c41 (made up)
                    <br />
                    meera · 77b0…e9d (made up)
                  </>
                ) : (
                  searchResult.text
                )}
              </div>
            </div>
          </div>

          <pre
            className="story-pre"
            id="q2"
            style={{ margin: 0 }}
            dangerouslySetInnerHTML={{ __html: searchQueryHtml }}
          />
        </div>
      </StorySection>

      {/* The cost */}
      <StorySection chapter="The cost" num="So what?">
        <h2>What one text box can cost</h2>
        <div className="story-three">
          <div className="card">
            <h3>Accounts</h3>
            Log in as someone else, even the admin.
          </div>
          <div className="card">
            <h3>Data</h3>
            Read tables the page was never meant to show.
          </div>
          <div className="card">
            <h3>Damage</h3>
            With too many database rights: change or delete records.
          </div>
        </div>
      </StorySection>

      {/* The fix */}
      <StorySection chapter="The fix" num="Mission 3">
        <h2>Switch on the fix, then attack again</h2>
        <p>
          Send the question and the answer separately. The database reads your text as a value, never as SQL.
        </p>
        <pre className="story-pre">
{`cursor.execute(
  "SELECT id FROM users WHERE username = %s AND password_hash = %s",
  (username, hashed))`}
        </pre>
        <div className="row" style={{ marginTop: '12px' }}>
          <button
            type="button"
            className="btn"
            id="fix"
            aria-pressed={fixed}
            onClick={handleToggleFix}
          >
            {fixed ? 'Fix is on' : 'Fix is off'}
          </button>
          <span id="fixNote" className="mu">
            Turn it on, then go back and try both missions.
          </span>
        </div>
        <p className="story-why">
          Blocking quotes or the word SELECT is not the fix. Also: parameters cannot stand in for table names, so check those against an allowed list, give the database account few rights, and hash passwords.
        </p>
      </StorySection>

      {/* How I test */}
      <StorySection chapter="How I test" num="From the tester's chair">
        <h2>How I look for it</h2>
        <div className="story-three">
          <div className="card">
            <div className="story-big">1</div>
            Send a single quote. Watch for an error or a changed page.
          </div>
          <div className="card">
            <div className="story-big">2</div>
            Compare a true condition with a false one.
          </div>
          <div className="card">
            <div className="story-big">3</div>
            Prove it with the least data needed, within scope, then report the fix.
          </div>
        </div>
        <p style={{ marginTop: '18px' }}>
          <b>Where I met it:</b> I identified SQL injection during web application testing as a VAPT intern at TechDefence.
        </p>
      </StorySection>

      {/* Your turn */}
      <StorySection chapter="Your turn" num="One question">
        <WriteupQuiz
          question="Which of these stops SQL injection?"
          options={QUIZ_OPTIONS}
        />
      </StorySection>
    </div>
  );
}
