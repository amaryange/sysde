import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import test from 'node:test';

// Resolve the application's TypeScript alias with Node's built-in TS support.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      return nextResolve(new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { authenticateDemoAccount } = await import('../src/data/demo-accounts.ts');
const { canAccessTraining, hasTrainingAccess, trainingActivityForRoute } = await import('../src/lib/training-permissions.ts');
const { canAccessPlantation, hasPlantationAccess, plantationActivityForRoute } = await import('../src/lib/plantation-permissions.ts');
const { canAccessMeeting, hasMeetingAccess } = await import('../src/lib/meeting-permissions.ts');
const { TRAINING_SESSIONS } = await import('../src/data/training.ts');

const matrix = {
  FS: ['initial'],
  MO: ['in-situ'],
  CF: ['initial', 'in-situ', 'post-control', 'recycling'],
  CO: [],
  CS: [],
  ES: [],
  ADMIN: ['initial', 'in-situ', 'post-control', 'recycling'],
};

test('each role sees only the training activities assigned by the specification', () => {
  for (const [role, allowed] of Object.entries(matrix)) {
    assert.equal(hasTrainingAccess(role), allowed.length > 0);
    for (const activity of matrix.ADMIN) {
      assert.equal(canAccessTraining(role, activity), allowed.includes(activity), `${role}: ${activity}`);
      assert.equal(canAccessTraining(undefined, activity), false);
    }
  }
});

test('the seven demo accounts require their own credentials and expose no password in the session', () => {
  const credentials = [
    ['fs@dev.com', 'SysdeFS2026!', 'FS'],
    ['mo@dev.com', 'SysdeMO2026!', 'MO'],
    ['cf@dev.com', 'SysdeCF2026!', 'CF'],
    ['co@dev.com', 'SysdeCO2026!', 'CO'],
    ['cs@dev.com', 'SysdeCS2026!', 'CS'],
    ['es@dev.com', 'SysdeES2026!', 'ES'],
    ['admin@dev.com', 'SysdeAdmin2026!', 'ADMIN'],
  ];
  for (const [username, password, role] of credentials) {
    const account = authenticateDemoAccount(` ${username.toUpperCase()} `, password);
    assert.equal(account?.role, role);
    assert.equal(account?.username, username);
    assert.equal('password' in account, false);
    assert.equal(authenticateDemoAccount(username, `${password}wrong`), null);
    assert.equal(authenticateDemoAccount(username, password.toLowerCase()), null);
  }
  assert.equal(authenticateDemoAccount('unknown@dev.com', 'SysdeAdmin2026!'), null);
  assert.equal(authenticateDemoAccount('', ''), null);
});

const plantationMatrix = {
  FS: [],
  MO: ['visits', 'verger'],
  CF: [],
  CO: ['visits', 'conformite'],
  CS: ['visits'],
  ES: ['intervention'],
  ADMIN: ['visits', 'intervention', 'conformite', 'verger'],
};

test('plantation permissions match pages 4–5 and keep CF distinct from CO', () => {
  for (const [role, allowed] of Object.entries(plantationMatrix)) {
    assert.equal(hasPlantationAccess(role), allowed.length > 0);
    for (const activity of plantationMatrix.ADMIN) {
      assert.equal(canAccessPlantation(role, activity), allowed.includes(activity), `${role}: ${activity}`);
      assert.equal(canAccessPlantation(undefined, activity), false);
    }
  }
  assert.equal(hasPlantationAccess(undefined), false);
  assert.equal(hasTrainingAccess(undefined), false);
});

test('plantation detail, control, conformity and GPS capture links enforce their module permissions', () => {
  const routes = {
    visits: ['', '[plantation]', 'control', 'participant-control', 'control-recap'],
    conformite: ['', 'index', 'session'],
    verger: ['', 'index', '[plantation]'],
    intervention: ['', 'index', 'session'],
  };
  for (const [activity, screens] of Object.entries(routes)) {
    for (const screen of screens) {
      const route = screen ? `${activity}/${screen}` : activity;
      const resolved = plantationActivityForRoute(route);
      assert.equal(resolved, activity);
      for (const [role, allowed] of Object.entries(plantationMatrix)) {
        assert.equal(canAccessPlantation(role, resolved), allowed.includes(activity), `${role}: ${route}`);
      }
    }
  }
  for (const route of ['unknown', 'visits-other', 'verger-other', 'conformite-other', 'intervention-other']) {
    assert.equal(plantationActivityForRoute(route), undefined);
  }
});

test('Expo nests all plantation pages under the protected layout with a permission rule', () => {
  const require = createRequire(import.meta.url);
  const { getExactRoutes } = require('expo-router/build/getRoutes');
  const files = readdirSync(new URL('../src/app', import.meta.url), { recursive: true })
    .filter((file) => /\.(ts|tsx)$/.test(file)).map((file) => `./${file}`);
  const context = () => ({ default: () => null });
  context.keys = () => files;
  const root = getExactRoutes(context, { platform: 'android', importMode: 'sync' });
  const activities = root.children.find((node) => node.route === '(tabs)')
    .children.find((node) => node.route === 'activities');
  const plantation = activities.children.filter((node) => node.route === 'plantation');
  assert.equal(plantation.length, 1);
  assert.equal(plantation[0].type, 'layout');
  assert.equal(plantation[0].contextKey, './(tabs)/activities/plantation/_layout.tsx');
  assert.equal(plantation[0].children.filter((node) => node.route === 'index').length, 1);
  for (const page of plantation[0].children.filter((node) => node.route !== 'index')) {
    assert.ok(plantationActivityForRoute(page.route), page.contextKey);
  }
});

test('every dedicated training route enforces its activity, including deep links', () => {
  const routes = {
    'in-situ': ['', 'session', 'saigneur', 'evaluation', 'evaluate'],
    'post-control': ['', 'saigneurs', 'report', 'evaluate'],
    recycling: ['', 'group'],
  };
  for (const [activity, screens] of Object.entries(routes)) {
    for (const screen of screens) {
      const route = screen ? `${activity}/${screen}` : activity;
      const resolved = trainingActivityForRoute(route);
      assert.equal(resolved, activity);
      for (const [role, allowed] of Object.entries(matrix)) {
        assert.equal(canAccessTraining(role, resolved), allowed.includes(activity), `${role}: ${route}`);
      }
    }
  }
});

test('shared pages cannot grant FS or MO access to a recycling session through a forged kind', () => {
  for (const route of ['session', 'dry-school', 'participants', 'evaluation', 'evaluate', 'report']) {
    for (const session of TRAINING_SESSIONS) {
      const resolved = trainingActivityForRoute(route, { session: session.id, kind: 'initial' }, TRAINING_SESSIONS);
      assert.equal(resolved, session.kind);
      for (const [role, allowed] of Object.entries(matrix)) {
        assert.equal(canAccessTraining(role, resolved), allowed.includes(session.kind), `${role}: ${route}/${session.id}`);
      }
    }
    for (const params of [{}, { session: 'unknown' }, { session: ['initial-modelis-sep'] }]) {
      assert.equal(trainingActivityForRoute(route, params, TRAINING_SESSIONS), undefined);
    }
  }
});

test('session lists resolve their kind and unknown routes or malformed kinds fail closed', () => {
  assert.equal(trainingActivityForRoute('sessions'), 'initial');
  assert.equal(trainingActivityForRoute('sessions', { kind: 'initial' }), 'initial');
  assert.equal(trainingActivityForRoute('sessions', { kind: 'recycling' }), 'recycling');
  for (const kind of ['admin', '', ['initial'], null]) {
    assert.equal(trainingActivityForRoute('sessions', { kind }), undefined);
  }
  assert.equal(trainingActivityForRoute('unknown'), undefined);
});

test('Expo nests every training page under the protected layout and every page has a permission rule', () => {
  const require = createRequire(import.meta.url);
  const { getExactRoutes } = require('expo-router/build/getRoutes');
  const files = readdirSync(new URL('../src/app', import.meta.url), { recursive: true })
    .filter((file) => /\.(ts|tsx)$/.test(file)).map((file) => `./${file}`);
  const context = () => ({ default: () => null });
  context.keys = () => files;
  const root = getExactRoutes(context, { platform: 'android', importMode: 'sync' });
  const activities = root.children.find((node) => node.route === '(tabs)')
    .children.find((node) => node.route === 'activities');
  const formation = activities.children.filter((node) => node.route === 'formation');
  assert.equal(formation.length, 1);
  assert.equal(formation[0].type, 'layout');
  assert.equal(formation[0].contextKey, './(tabs)/activities/formation/_layout.tsx');
  const pages = formation[0].children;
  assert.equal(pages.filter((node) => node.route === 'index').length, 1);
  for (const page of pages.filter((node) => node.route !== 'index')) {
    const params = page.route === 'sessions' ? {} : { session: TRAINING_SESSIONS[0].id };
    assert.ok(trainingActivityForRoute(page.route, params, TRAINING_SESSIONS), page.contextKey);
  }
});

test('FS, CF, CO and ES have no access to the rencontres techniques', () => {
  for (const role of Object.keys(matrix)) {
    assert.equal(hasMeetingAccess(role), !['FS', 'CF', 'CO', 'ES'].includes(role), role);
  }
  assert.equal(hasMeetingAccess(undefined), false);
});

test('rencontre formats follow the matrix: MO only vulgarisation, CS everything but vulgarisation', () => {
  const meetings = ['vulgarisation', 'conference', 'voyage', 'foire'];
  for (const role of Object.keys(matrix)) {
    for (const meeting of meetings) {
      const expected = ['FS', 'CF', 'CO', 'ES'].includes(role) ? false : role === 'MO' ? meeting === 'vulgarisation' : role === 'CS' ? meeting !== 'vulgarisation' : true;
      assert.equal(canAccessMeeting(role, meeting), expected, `${role}: ${meeting}`);
      assert.equal(canAccessMeeting(undefined, meeting), false);
    }
  }
});
