// test/steps.test.js: the kind of step a call is (steps.js), whether a command runs tests and whose its exit code is, and what a test run came to, from cases seen in real sessions.
const test = require('node:test'), assert = require('node:assert');
const { shellStep, toolStep, testOutcome, runnerExit, looseTests, printedExit } = require('../steps.js');

test('a command line takes the kind of its most serious part', () => {
  const cases = [
    ['cd app && cat x && rm y', 'delete'], ['npm test 2>&1 | tail -20', 'test'], ['npm test > log 2>&1', 'test', 'a test writing its log is a test'], ['echo hi > out.txt', 'write'],
    ['node --check server.js && node --check codex.js', 'test'], ['git add . && git commit -m x', 'git'], ['curl -s http://x | jq .', 'web'], ['sed -i "" s/a/b/ f.js', 'edit'],
    ['npm run build', 'build'], ['npm install', 'build'], ['find . -name "*.tmp" -delete', 'delete'], ['ls -la', 'search'], ['python3 -m pytest -q', 'test'], ['cargo test', 'test'],
    ["python3 - <<'EOF'\nprint(1)\nEOF\nrm -rf dist", 'delete', 'a command after a closed heredoc is read'], ["cat > a.js <<'EOF'\nrm -rf /\nEOF", 'write', 'a heredoc body is data'],
    ['npx -y @vscode/vsce ls', 'run'], ['', ''],
  ];
  for (const [cmd, want, why] of cases) assert.equal(shellStep(cmd).step, want, why || cmd);
  assert.equal(toolStep('Read'), 'read'); assert.equal(toolStep('MultiEdit'), 'edit'); assert.equal(toolStep('Agent'), 'delegate'); assert.equal(toolStep('mcp__Claude_Preview__preview_eval'), 'web'); assert.equal(toolStep('mcp__x__y'), '');
});

test('a test run, and how sure its exit code is the runner\'s own', () => {
  assert.equal(runnerExit('ls'), -1); assert.equal(runnerExit('tsc --noEmit'), -1, 'a type check is a check, not a test run'); assert.equal(runnerExit('eslint src'), -1);
  assert.equal(runnerExit('npm test'), 2); assert.equal(runnerExit('cd x && npm test'), 2); assert.equal(runnerExit('node --test test/a.test.js 2>&1'), 2, 'a redirect is not a later part');
  assert.equal(runnerExit('npm test && git commit -m x'), 1); assert.equal(runnerExit('npm test 2>&1 | tail -5'), 0); assert.equal(runnerExit('npm test; echo done'), 0);
  assert.equal(runnerExit('npm test > log 2>&1; echo "exit $?"'), 3); assert.equal(runnerExit('npm test > log 2>&1; echo "exit $?" >> log'), 0, 'printed into a file, not the output');
  assert.equal(runnerExit('python3 tests/test_social.py'), 2); assert.equal(runnerExit('cat test/a.test.js'), -1, 'reading a test file runs nothing');
  assert.equal(runnerExit("python3 - <<'EOF'\nopen('x').write('npm test')\nEOF\nnode --check a.js"), -1, 'words in a heredoc are data');
  assert.equal(shellStep('npm test | tail').tr, 0); assert.equal(shellStep('git status').tr, undefined);
});

test('common package, unittest and .NET commands are test runs', () => {
  for (const c of ['pnpm run test', 'yarn run test', 'bun run test', 'python -m unittest discover', 'python3 -m unittest tests.test_cart', 'py -m unittest', 'python -m unittest tests/test_x.py', 'dotnet test', '(dotnet test)', 'npm run tests', 'yarn run tests', 'yarn tests', 'python -W ignore -m unittest', 'python3 -X dev -m unittest discover', 'python -W error::DeprecationWarning -m unittest', 'dotnet  test', 'dotnet.exe test', 'dotnet watch test', 'dotnet watch  test --no-build'])
    assert.equal(shellStep(c).tr, 2, c);
  for (const c of ['dotnet watch test', 'dotnet.exe test', 'npm run tests']) assert.equal(shellStep(c).step, 'test', c);
  assert.equal(shellStep('dotnet test;echo done').tr, 0);
  assert.equal(runnerExit('pnpm run test && echo done'), 1);
  assert.equal(runnerExit('pnpm run test > log; echo "exit $?"'), 3);
  assert.equal(runnerExit('pnpm run test | tail -5'), 0);
  assert.equal(shellStep('node -e "dotnet test"').tr, shellStep('node -e "npm test"').tr, 'quoted arguments keep the existing runner behavior');
});

test('existing package and Python test-runner forms keep their behavior', () => {
  for (const c of ['npm run test-unit', 'yarn test-ci', 'pnpm test-integration', 'npm run test:unit', 'python -m tests.test_cart', 'python3 -m test_cart', 'python -m unittest_x'])
    assert.equal(shellStep(c).tr, 2, c);
});

test('similar names and mentions of the added runners are not test runs', () => {
  for (const c of ['dotnet build', 'dotnet test-something', 'dotnet test.dll', 'dotnet test/app.dll', 'dotnet test.csproj', 'dotnet test:helper', 'dotnet watch run', 'npm run testsuite', 'python -W ignore -m unittest_x', 'python -m unittest-tools', 'python -m unittest:main', 'grep "dotnet test" build.log', 'echo dotnet test', 'cat dotnet test', 'git commit -m "dotnet test"', 'pnpm install'])
    assert.equal(shellStep(c).tr, undefined, c);
});

test('counts a run printed without its whole summary, and an exit code it printed', () => {
  assert.deepEqual(looseTests('# pass 22\n# fail 0\n M public/index.html'), { runner: 'node', pass: 22, fail: 0, skip: 0, total: 22, failed: [] });
  assert.deepEqual(looseTests('TAP version 13\nok 1 - a\nnot ok 2 - b\n1..2'), { runner: 'tap', pass: 1, fail: 1, skip: 0, total: 2, failed: ['b'] });
  assert.equal(looseTests('ok 1 file written'), null, 'TAP needs its plan'); assert.equal(looseTests('all good'), null);
  assert.deepEqual(looseTests('FAILED (failures=2, errors=1, skipped=1)'), { runner: 'unittest', pass: 0, fail: 3, skip: 1, total: 4, failed: [] });
  assert.equal(looseTests('OK'), null); assert.equal(looseTests('FAILED (skipped=1)'), null);
  assert.equal(printedExit('built\nexit=0'), 0); assert.equal(printedExit('eslint exit 1\n'), 1); assert.equal(printedExit('EXIT CODE: 2'), 2); assert.equal(printedExit('the exit 0 of grep'), null);
});

test('what a test run came to: its output first, then an exit code that is surely the runner\'s', () => {
  const run = (cmd) => ({ tr: runnerExit(cmd) });
  assert.deepEqual(testOutcome(run('npm test'), null), { st: 'running' });
  const fail = { runner: 'node', pass: 2, fail: 1, skip: 0, total: 3, failed: ['totals'] };
  assert.deepEqual(testOutcome(run('npm test 2>&1 | tail'), { err: false, out: '…', tests: fail }), { st: 'fail', tests: fail, hid: 1 }, 'a failure behind exit 0: only the output says so');
  assert.equal(testOutcome(run('npm test'), { err: true, out: 'Exit code 1\n…', tests: fail }).hid, undefined);
  assert.equal(testOutcome(run('npm test'), { err: true, out: 'Exit code 1\nboom' }).st, 'fail');
  assert.equal(testOutcome(run('npm test && git push'), { err: true, out: 'Exit code 1\n' }).st, 'ran', 'the push may have failed');
  assert.equal(testOutcome(run('npm test && git push'), { err: false, out: '' }).st, 'pass');
  assert.equal(testOutcome(run('npm test | tail -3'), { err: false, out: 'something' }).st, 'ran', 'the exit code is tail\'s');
  assert.equal(testOutcome(run('npm test > log; echo "exit $?"'), { err: false, out: 'exit 1', pexit: 1 }).st, 'fail');
  assert.equal(testOutcome(run('node --test | grep fail'), { err: false, out: '# fail 1', tcount: looseTests('# pass 3\n# fail 1') }).st, 'fail');
  assert.equal(testOutcome({}, { err: false, out: '', tcount: looseTests('# pass 3\n# fail 1') }).st, 'ran', 'loose counts only for a command known to run tests');
  assert.deepEqual(testOutcome(run('python -m unittest 2>&1 | tail -1'), { err: false, out: 'FAILED (failures=2)', tcount: looseTests('FAILED (failures=2)') }), { st: 'fail', tests: { runner: 'unittest', pass: 0, fail: 2, skip: 0, total: 2, failed: [] }, hid: 1 }, 'a failure behind the exit code of a pipe');
  assert.equal(testOutcome(run('npm test'), { err: false, out: 'Command running in background', bg: 'b1' }).st, 'ran');
  assert.equal(testOutcome(run('npm test'), { err: false, out: '', bg: 'b1', bgEnd: { st: 'completed', code: 1 } }).st, 'fail');
  assert.equal(testOutcome(run('npm test'), { err: false, out: '', bg: 'b1', bgEnd: { st: 'completed', code: 0 } }).st, 'pass');
  assert.equal(testOutcome(run('npm test'), { err: false, out: '', bg: 'b1', bgEnd: { st: 'killed' } }).st, 'ran');
});

test('a test runner is the program a part of the line runs, not a word in it; a line that prints its exit code is judged by that code only', () => {
  const steps = require('../steps.js');
  for (const c of ['grep -rn "pytest" .', 'grep -q jest package.json', 'which pytest', 'npm install --save-dev vitest', 'pip install pytest', 'git commit -m "Run mocha in CI"', 'rm -rf node_modules/.cache/jest', 'cat jest.config.js'])
    assert.equal(steps.shellStep(c).tr, undefined, c + ' runs no tests');
  for (const c of ['npm test', 'cd app && npm test', 'CI=1 npx vitest run', 'python -m pytest -q', 'uv run pytest', 'timeout 120 npm test', 'python3 tests/test_cart.py'])
    assert.equal(steps.shellStep(c).tr, 2, c + ' runs tests');
  for (const c of ['/opt/homebrew/bin/node --test test/a.test.js', '.venv/bin/pytest', './node_modules/.bin/jest', 'yarn jest', 'pnpm vitest', 'bundle exec rspec', 'docker compose run app npm test', 'bash -c "npm test"', '(npm test)', 'ls test/*.test.js | xargs node --test', 'env -u ELECTRON_RUN_AS_NODE npm test', 'nice -n 10 npm test', 'sudo npm test', 'for f in t/*.js; do node --test $f; done'])
    assert.notEqual(steps.shellStep(c).tr, undefined, c + ' runs tests, whatever starts it');
  assert.equal(steps.shellStep('grep -q jest package.json && npm test').tr, 2, 'judged by the runner, not by an earlier mention of its name');
  for (const c of ['git add test/x.test.js', 'uv pip install pytest', 'make build > jest.log', 'cp test/a.test.js b/']) assert.equal(steps.shellStep(c).tr, undefined, c + ' runs no tests');
  const out = (res) => steps.testOutcome({ tr: 3 }, res).st;
  assert.equal(out({ bg: 1, bgEnd: { code: 1 } }), 'ran', 'npm test > log; echo "exit=$?"; grep … log: the line ended 1 because of grep, the runner is unknown');
  assert.equal(out({ bg: 1, bgEnd: { code: 0 } }), 'ran', 'nor a pass from grep finding lines');
  assert.equal(out({ err: false, out: '1' }), 'ran', 'echo $? printed 1 without the word exit: not a pass');
  assert.equal(out({ err: false, out: 'exit=0', pexit: 0 }), 'pass');
  assert.equal(out({ err: false, out: 'EXIT=1', pexit: 1 }), 'fail');
});

test('xargs options that take a value are skipped to the program xargs runs', () => {
  for (const [c, want] of [
    ['ls | xargs -J % rm %', 'delete'], ['xargs -R 2 -I % rm %', 'delete'], ['xargs -S 1024 -I % rm %', 'delete'], ['git ls-files | xargs -J % cp % ../backup', 'write'],
    ['xargs -a files.txt rm', 'delete'], ['xargs --arg-file files.txt rm', 'delete'], ['xargs --delimiter , rm', 'delete'], ['xargs --max-args 1 rm', 'delete'], ['xargs --max-procs 2 rm', 'delete'], ['xargs --max-chars 1024 rm', 'delete'], ['xargs --process-slot-var SLOT rm', 'delete'],
    ['xargs --arg-f names.txt rm', 'delete'], ['xargs --delim X rm', 'delete'], ['xargs --max-a 1 rm', 'delete'], ['xargs --max-p 2 rm', 'delete'], ['xargs --max-c 100 rm', 'delete'], ['xargs --process-s SLOT rm', 'delete'],
    ['xargs --max-args=1 rm', 'delete'], ['xargs -l rm', 'delete'], ['xargs -i rm {}', 'delete'], ['xargs -n 1 rm', 'delete'], ['xargs -I {} rm {}', 'delete'], ['xargs -0 rm', 'delete'],
    ['find . -print0 | xargs -0I {} rm {}', 'delete'], ['xargs -0n 1 rm', 'delete'], ['xargs -tL 1 rm', 'delete'], ['xargs -n1 rm', 'delete'], ['xargs -J% rm %', 'delete'], ['xargs -0t rm', 'delete'],
    ['xargs --max 1 rm', 'run'], ['xargs --max-l 1 rm', 'run'], ['xargs --null rm', 'delete'], ['xargs --nu rm', 'delete'], ['xargs --verb rm', 'delete'], ['xargs --no-run rm', 'delete'],
  ]) assert.equal(shellStep(c).step, want, c);
  assert.equal(shellStep('ls test/*.test.js | xargs node --test').tr, 2, 'xargs still finds the test runner after a pipe');
});

test('timeout options are skipped to the command timeout runs', () => {
  for (const c of [
    'timeout --signal KILL 10 rm old.log', 'timeout -k 2 10 rm old.log',
    'timeout --signal=KILL 10 rm old.log', 'timeout -sKILL 10 rm old.log',
    'timeout --preserve-status 10 rm old.log', 'timeout -- 10 rm old.log',
    'gtimeout --foreground 10 rm old.log', 'timeout --kill-after 2 10 rm old.log',
    'timeout --kill-after=2 10 rm old.log', 'timeout -k2 10 rm old.log',
    'timeout -s KILL 10 rm old.log', 'timeout -v 10 rm old.log',
    'timeout --verbose 10 rm old.log', 'timeout 30 rm old.log', 'gtimeout 5 rm old.log',
    'timeout -vk 2 10 rm old.log', 'timeout -vs KILL 10 rm old.log', 'timeout -vsKILL 10 rm old.log',
  ]) assert.equal(shellStep(c).step, 'delete', c);
});

test('nice options are skipped to the command nice runs', () => {
  for (const [c, want] of [
    ['nice -n 10 rm old.log', 'delete'], ['nice -10 rm a', 'delete'],
    ['nice -n10 rm a', 'delete'], ['nice -n+5 rm a', 'delete'], ['nice --adjustment=5 rm a', 'delete'],
    ['nice --adjust=5 rm a', 'delete'], ['nice --adjustment 5 rm a', 'delete'],
    ['nice --adj 5 rm a', 'delete'], ['nice -- rm a', 'delete'],
    ['nice --help rm a', 'run'], ['nice --version rm a', 'run'],
    ['nice --bogus rm a', 'run'], ['nice -n -5 rm a', 'delete'],
    ['nice -n nope rm a', 'run'], ['nice --adjustment=oops rm a', 'run'],
    ['nice --adj oops rm a', 'run'], ['nice --adjustment=-5 rm a', 'delete'],
    ['nice rm a', 'delete'], ['nice -n 5 timeout 10 rm a', 'delete'],
    ['nice -n 10', 'run'],
  ]) assert.equal(shellStep(c).step, want, c);
});

test('sudo and env options are skipped to the command they run', () => {
  for (const [c, step, tr] of [
    ['sudo rm old.log', 'delete'], ['sudo -- rm old.log', 'delete'],
    ['sudo -u www -g staff -p "Password please" -D app -C 3 -r role -t type -R root rm old.log', 'delete'],
    ['sudo -p "-Password please" rm old.log', 'delete'],
    ['sudo -C +3 rm old.log', 'delete'], ['sudo --close-from=+2147483647 rm old.log', 'delete'],
    ['sudo -uwww -gstaff -pprompt -Dapp -C3 -rrole -ttype -Rroot rm old.log', 'delete'],
    ['sudo -nu www -ng staff -np prompt -nD app -nC 3 -nr role -nt type -nR root rm old.log', 'delete'],
    ['sudo -Enuwww rm old.log', 'delete'],
    ['sudo --user www --group staff --prompt "Password please" --chdir app --close-from 3 --role role --type type --chroot root rm old.log', 'delete'],
    ['sudo --user=www --group=staff --prompt=prompt --chdir=app --close-from=3 --role=role --type=type --chroot=root rm old.log', 'delete'],
    ['sudo -ABbEHk rm old.log', 'delete'], ['sudo -NnP rm old.log', 'delete'],
    ['sudo -Ss rm old.log', 'delete'], ['sudo -Bi rm old.log', 'delete'],
    ['sudo --askpass --bell --background --preserve-env --set-home --reset-timestamp rm old.log', 'delete'],
    ['sudo --no-update --non-interactive --preserve-groups rm old.log', 'delete'],
    ['sudo --stdin --shell rm old.log', 'delete'], ['sudo --bell --login rm old.log', 'delete'],
    ['sudo --preserve-env=CI,PATH rm old.log', 'delete'],
    ['sudo -u www CI=1 env -i rm old.log', 'delete'], ['sudo -E npm test', 'test', 2],
    ['sudo FOO=1 --bogus=/bin/rm x', 'delete'],
    ['env FOO=1 rm old.log', 'delete'], ['env -- FOO=1 rm old.log', 'delete'],
    ['env FOO=1 > out.txt', 'write'],
    ['env -i PATH=/bin rm old.log', 'delete'], ['env - PATH=/bin rm old.log', 'delete'],
    ['env -v rm old.log', 'delete'],
    ['env --ignore-environment --debug rm old.log', 'delete'],
    ['env -u CI -C "app folder" -P /bin rm old.log', 'delete'],
    ['env -u -CI rm old.log', 'delete'],
    ['env -uCI -Capp -P/bin rm old.log', 'delete'],
    ['env -ivu CI -iC app -iP /bin rm old.log', 'delete'], ['env -iuCI rm old.log', 'delete'],
    ['env --unset CI --chdir "app folder" rm old.log', 'delete'], ['env --unset=CI --chdir=app rm old.log', 'delete'],
    ['env -u CI npm test', 'test', 2],
    ['sudo -e file', 'run'], ['sudo --edit rm old.log', 'run'],
    ['sudo -l', 'run'], ['sudo --list rm old.log', 'run'], ['sudo -v rm old.log', 'run'],
    ['sudo -K rm old.log', 'run'], ['sudo -V rm old.log', 'run'], ['sudo --help', 'run'],
    ['sudo -s', 'run'], ['sudo -i', 'run'], ['sudo --shell', 'run'], ['sudo --login', 'run'],
    ['sudo -s > out.txt', 'run'],
    ['sudo -h', 'run'], ['sudo -h host rm old.log', 'run'], ['sudo --host=host rm old.log', 'run'],
    ['sudo --bogus rm old.log', 'run'], ['sudo -nZ rm old.log', 'run'], ['sudo --us=www rm old.log', 'run'],
    ['sudo -n --bogus=/bin/rm old.log', 'run'], ['sudo -n --bogus --help > out.txt', 'run'],
    ['sudo -u', 'run'], ['sudo --user= rm old.log', 'run'], ['sudo -u -- rm old.log', 'run'], ['sudo -- -u rm old.log', 'run'],
    ['sudo -U user rm old.log', 'run'], ['sudo --other-user=user rm old.log', 'run'],
    ['sudo -C 2 rm old.log', 'run'], ['sudo --close-from=2 rm old.log', 'run'],
    ['sudo -C 2147483648 rm old.log', 'run'],
    ['sudo -C ++3 rm old.log', 'run'], ['sudo -C +2 rm old.log', 'run'],
    ['sudo --close-from=+2147483648 rm old.log', 'run'],
    ['sudo -C nope rm old.log', 'run'], ['sudo --command-timeout= rm old.log', 'run'],
    ['sudo -T 5 rm old.log', 'run'], ['sudo -T 1h30m rm old.log', 'run'],
    ['sudo --command-timeout=90s rm old.log', 'run'], ['sudo -T nonsense rm old.log', 'run'],
    ['sudo -T 30s10m4h rm old.log', 'run'], ['sudo -- FOO=1 rm old.log', 'run'],
    ['sudo -n ENV-NAME=/tmp/rm npm test', 'run', 2],
    ['sudo -u www > out.txt', 'run'], ['sudo --', 'run'],
    ['sudo -u www FOO=1 > out.txt', 'run'],
    ['sudo --non-interactive=yes rm old.log', 'run'], ['sudo --preserve-env= rm old.log', 'run'],
    ['sudo --preserve-env=#CI rm old.log', 'run'],
    ['sudo --prompt="a b" rm old.log', 'run'],
    ['sudo -p Enter\\ rm npm test', 'run', 2], ['sudo -u w\\ rm npm test', 'run', 2],
    ['sudo -n LABEL="do rm later" npm test', 'run', 2],
    ['env --bogus rm old.log', 'run'], ['env -iZ rm old.log', 'run'], ['env --un=CI rm old.log', 'run'], ['env --null=yes rm old.log', 'run'],
    ['env -0 rm old.log', 'run'], ['env --null rm old.log', 'run'], ['env -i0vu CI -iC app -iP /bin rm old.log', 'run'],
    ['env -u', 'run'], ['env --unset', 'run'], ['env -C', 'run'], ['env -u X=1 rm old.log', 'run'],
    ['env -u # rm', 'run'], ['env --unset=#CI rm old.log', 'run'],
    ['env -u CI > out.txt', 'run'], ['env -u CI', 'run'],
    ['env -i FOO=1 > out.txt', 'run'],
    ['env -i FOO="app rm folder" npm test', 'run', 2], ['env -i FOO=app\\ rm npm test', 'run', 2],
    ['env -i /tmp/a=b/rm true', 'run'], ['env -i A-B=1 rm old.log', 'run'],
    ['env -- -i rm old.log', 'run'], ['env FOO=1 -i rm old.log', 'run'],
    ['env - -i npm test', 'run', 2], ['env --chdir="app folder" npm test', 'run', 2],
    ['env --chdir="app rm folder" npm test', 'run', 2], ['env --unset="" rm old.log', 'run'],
    ["env -C'app rm' npm test", 'run', 2],
    ['env -C app\\ rm npm test', 'run', 2], ['env --chdir=app\\ rm npm test', 'run', 2],
    ['env --default-signal rm old.log', 'run'], ['env --ignore-signal=PIPE rm old.log', 'run'],
    ['env --block-signal=INT rm old.log', 'run'],
    ['env -S "npm test"', 'run', 2], ['env --split-string "rm old.log"', 'run'],
    ['env -i --bogus npm test', 'run', 2],
  ]) {
    const actual = shellStep(c);
    assert.equal(actual.step, step, c);
    assert.equal(actual.tr, tr, c);
  }
});
