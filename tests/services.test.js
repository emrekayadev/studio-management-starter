// Gerçek sunucuya bağlanmadan servislerin doğru adres, yöntem ve veriyle istek gönderdiğini sınar.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { API_URL, ApiError } from '../src/api.js';
import { getDashboardSummary } from '../src/services/dashboard.service.js';
import { createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRooms, updateLessonType, updateRoom } from '../src/services/catalog.service.js';
import { addSessionMember, createSession, deleteSession, getSessionById, getSessionMembers, getSessions, getTodaySessions, removeSessionMember, updateSession } from '../src/services/session.service.js';
import { createTrainer, deleteTrainer, getTrainers, updateTrainer, updateTrainerFee } from '../src/services/trainer.service.js';
import { createDue, deleteDue, getDues, updateDueStatus } from '../src/services/due.service.js';
import { changePassword, getSetupStatus, login, logout, setup } from '../src/services/auth.service.js';
import { getProgram } from '../src/services/public.service.js';
import { createStaff, deleteStaff, getStaff, resetStaffPassword, updateStaff } from '../src/services/staff.service.js';
import { getRevenueReport } from '../src/services/report.service.js';
import { addDays, weekStart } from '../src/api.js';
import {
  createMember, deleteMember, getMemberById, getMemberSessions, getMemberDue, getMemberLessons, getMemberMonthlyFee, getMembers,
  updateMember, updateMemberDue, updateMemberLessons, updateMemberMonthlyFee,
} from '../src/services/member.service.js';

const sessionValues = { date: '2026-12-17', time: '19:30', lessonTypeId: '2', roomId: '3', trainerId: '4', capacity: '12' };
const sessionBody = { date: '2026-12-17', time: '19.30', lessonTypeId: 2, roomId: 3, trainerId: 4, capacity: 12 };

const cases = [
  ['dashboard summary', () => getDashboardSummary(), '/api/dashboard/getDashboardSummary'],
  ['rooms', () => getRooms(), '/api/rooms/getRooms'],
  ['lesson types', () => getLessonTypes(), '/api/lesson-types/getLessonTypes'],
  ['trainers', () => getTrainers(), '/api/trainers/getTrainers'],
  ['trainer fee update', () => updateTrainerFee(2, '400.25'), '/api/trainers/updateTrainerFee/2', 'PUT', { hourlyFee: 400.25 }],
  ['today’s sessions', () => getTodaySessions(), '/api/sessions/getTodaySessions'],
  ['all sessions', () => getSessions({ date: '', roomId: '' }), '/api/sessions/getSessions'],
  ['filtered sessions', () => getSessions({ date: '2026-12-17', roomId: 3 }), '/api/sessions/getSessions?date=2026-12-17&roomId=3'],
  ['session detail', () => getSessionById(3), '/api/sessions/getSessionById/3'],
  ['session creation', () => createSession(sessionValues), '/api/sessions/createSession', 'POST', sessionBody],
  ['session update', () => updateSession(3, sessionValues), '/api/sessions/updateSession/3', 'PUT', sessionBody],
  ['members', () => getMembers(), '/api/members/getMembers'],
  ['member detail', () => getMemberById(1), '/api/members/getMemberById/1'],
  ['member creation', () => createMember('  Ada Yılmaz  '), '/api/members/createMember', 'POST', { name: 'Ada Yılmaz' }],
  ['member update', () => updateMember(1, '  Ada Yılmaz  '), '/api/members/updateMember/1', 'PUT', { name: 'Ada Yılmaz' }],
  ['member lessons', () => getMemberLessons(1), '/api/members/getMemberLessons/1'],
  ['empty member lessons update', () => updateMemberLessons(1, []), '/api/members/updateMemberLessons/1', 'PUT', { lessonTypeIds: [] }],
  ['member monthly fee', () => getMemberMonthlyFee(1), '/api/members/getMemberMonthlyFee/1'],
  ['member monthly fee update', () => updateMemberMonthlyFee(1, '1200.5'), '/api/members/updateMemberMonthlyFee/1', 'PUT', { monthlyFee: 1200.5 }],
  ['member period due', () => getMemberDue(1, '2026-12'), '/api/members/getMemberDue/1/2026-12'],
  ['unpaid member period due update', () => updateMemberDue(1, '2026-12', { amount: '1200.5', isPaid: false }), '/api/members/updateMemberDue/1/2026-12', 'PUT', { amount: 1200.5, isPaid: false }],
  ['member delete', () => deleteMember(7), '/api/members/deleteMember/7', 'DELETE'],
  ['member sessions', () => getMemberSessions(7), '/api/members/getMemberSessions/7'],
  ['room create trims the name', () => createRoom({ name: ' Lale ' }), '/api/rooms/createRoom', 'POST', { name: 'Lale' }],
  ['room update', () => updateRoom(2, { name: 'Lale' }), '/api/rooms/updateRoom/2', 'PUT', { name: 'Lale' }],
  ['room delete', () => deleteRoom(2), '/api/rooms/deleteRoom/2', 'DELETE'],
  ['lesson type create', () => createLessonType({ name: 'WhatsApp', prerequisiteId: '1' }), '/api/lesson-types/createLessonType', 'POST', { name: 'WhatsApp', prerequisiteId: 1 }],
  ['lesson type update', () => updateLessonType(3, { name: 'Temel', prerequisiteId: '' }), '/api/lesson-types/updateLessonType/3', 'PUT', { name: 'Temel', prerequisiteId: null }],
  ['lesson type delete', () => deleteLessonType(3), '/api/lesson-types/deleteLessonType/3', 'DELETE'],
  ['trainer create', () => createTrainer({ name: 'Ece', hourlyFee: '600' }), '/api/trainers/createTrainer', 'POST', { name: 'Ece', hourlyFee: 600 }],
  ['trainer update', () => updateTrainer(1, { name: 'Ece', hourlyFee: '650.5' }), '/api/trainers/updateTrainer/1', 'PUT', { name: 'Ece', hourlyFee: 650.5 }],
  ['trainer delete', () => deleteTrainer(1), '/api/trainers/deleteTrainer/1', 'DELETE'],
  ['week sessions', () => getSessions({ startDate: '2026-12-14', endDate: '2026-12-20' }), '/api/sessions/getSessions?startDate=2026-12-14&endDate=2026-12-20'],
  ['session delete', () => deleteSession(4), '/api/sessions/deleteSession/4', 'DELETE'],
  ['session members', () => getSessionMembers(4), '/api/sessions/getSessionMembers/4'],
  ['session member add', () => addSessionMember(4, '9'), '/api/sessions/addSessionMember/4', 'POST', { memberId: 9 }],
  ['session member remove', () => removeSessionMember(4, 9), '/api/sessions/removeSessionMember/4/9', 'DELETE'],
  ['dues with filters', () => getDues({ period: '2026-12', isPaid: 'false' }), '/api/dues/getDues?period=2026-12&isPaid=false'],
  ['due create', () => createDue({ memberId: '2', period: '2026-12', amount: '1000', isPaid: false }), '/api/dues/createDue', 'POST', { memberId: 2, period: '2026-12', amount: 1000, isPaid: false }],
  ['due status', () => updateDueStatus(2, '2026-12', true), '/api/dues/updateDueStatus/2/2026-12', 'PUT', { isPaid: true }],
  ['due delete', () => deleteDue(2, '2026-12'), '/api/dues/deleteDue/2/2026-12', 'DELETE'],
  ['revenue report', () => getRevenueReport({ range: 'week', date: '2026-12-19' }), '/api/reports/getRevenueReport?range=week&date=2026-12-19'],
  ['public program', () => getProgram(), '/api/public/getProgram'],
  ['setup status', () => getSetupStatus(), '/api/auth/getSetupStatus'],
  ['login', () => login({ username: ' ece ', password: ' a b ' }), '/api/auth/login', 'POST', { username: 'ece', password: ' a b ' }],
  ['setup', () => setup({ name: ' Ece ', username: 'ece', password: 'uzun-sifre' }), '/api/auth/setup', 'POST', { code: null, name: 'Ece', username: 'ece', password: 'uzun-sifre' }],
  ['logout', () => logout(), '/api/auth/logout', 'POST'],
  ['password change', () => changePassword({ currentPassword: 'eski', newPassword: 'yeni-sifre' }), '/api/auth/changePassword', 'PUT', { currentPassword: 'eski', newPassword: 'yeni-sifre' }],
  ['staff', () => getStaff(), '/api/staff/getStaff'],
  ['staff create', () => createStaff({ name: 'Ece', username: 'ece', role: 'personel', password: 'uzun-sifre' }), '/api/staff/createStaff', 'POST', { name: 'Ece', username: 'ece', role: 'personel', isActive: true, password: 'uzun-sifre' }],
  ['staff update', () => updateStaff(2, { id: 2, name: 'Ece', username: 'ece', role: 'personel', isActive: false }), '/api/staff/updateStaff/2', 'PUT', { name: 'Ece', username: 'ece', role: 'personel', isActive: false }],
  ['staff password reset', () => resetStaffPassword(2, 'yeni-sifre'), '/api/staff/resetStaffPassword/2', 'PUT', { newPassword: 'yeni-sifre' }],
  ['staff delete', () => deleteStaff(2), '/api/staff/deleteStaff/2', 'DELETE'],
];

for (const [name, call, path, method = 'GET', body] of cases) {
  test(name, async ({ mock }) => {
    const transport = mock.method(globalThis, 'fetch', async () => Response.json({ id: 42 }));
    assert.deepEqual(await call(), { id: 42 });
    assert.equal(transport.mock.callCount(), 1);
    const [url, options] = transport.mock.calls[0].arguments;
    assert.equal(url, API_URL + path);
    assert.equal(options.method, method);
    assert.deepEqual(options.body === undefined ? undefined : JSON.parse(options.body), body);
  });
}

test('read signals are forwarded to the shared transport', async ({ mock }) => {
  let signal;
  mock.method(globalThis, 'fetch', async (_url, options) => {
    signal = options.signal;
    return Response.json([]);
  });
  const controller = new AbortController();
  await getMembers({ signal: controller.signal });
  assert.equal(signal.aborted, false);
  controller.abort();
  assert.equal(signal.aborted, true);
});

test('service errors preserve transport messages and validation details', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () =>
    Response.json({ title: 'Geçersiz istek', errors: { name: ['Ad zorunludur.'] } }, { status: 400 }),
  );
  await assert.rejects(createMember(''), (error) =>
    error instanceof ApiError && error.status === 400 && error.details[0] === 'Ad zorunludur.',
  );
});

test('page and hook files do not own API endpoints or make requests directly', () => {
  for (const directory of ['pages', 'hooks']) {
    const url = new URL(`../src/${directory}/`, import.meta.url);
    for (const name of readdirSync(url)) {
      const source = readFileSync(new URL(name, url), 'utf8');
      assert.doesNotMatch(source, /\/api\/|\brequest\s*\(|\bfetch\s*\(/, name);
    }
  }
});

test('a successful delete (204) has no JSON body', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
  assert.equal(await deleteRoom(1), null);
});

test('a blocked delete (409) keeps the reason from the API', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () => Response.json({ detail: 'Bu sınıfa bağlı 1 oturum var.' }, { status: 409 }));
  await assert.rejects(deleteRoom(1), (error) => error.status === 409 && error.message === 'Bu sınıfa bağlı 1 oturum var.');
});

test('weeks start on Monday and cross month boundaries', () => {
  assert.equal(weekStart('2026-12-20'), '2026-12-14');
  assert.equal(weekStart('2026-12-14'), '2026-12-14');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('the token is sent with requests and a 401 announces that the login expired', async ({ mock }) => {
  const { setToken } = await import('../src/api.js');
  const events = [];
  const original = globalThis.dispatchEvent;
  globalThis.dispatchEvent = (event) => { events.push(event.type); return true; };
  const reply = (body, status) => mock.method(globalThis, 'fetch', async (_, options) => { headers = options.headers; return Response.json(body, { status }); });
  let headers;
  reply({ detail: 'Kullanıcı adı veya şifre yanlış.' }, 401);
  await assert.rejects(login({ username: 'ece', password: 'yanlis' }), { status: 401 });
  assert.equal(headers.Authorization, undefined);
  assert.deepEqual(events, []); // yanlış şifre, süresi dolmuş giriş değildir
  setToken('abc');
  await assert.rejects(getRooms(), { status: 401 });
  assert.equal(headers.Authorization, 'Bearer abc');
  assert.deepEqual(events, ['login-expired']);
  setToken('');
  globalThis.dispatchEvent = original;
});
