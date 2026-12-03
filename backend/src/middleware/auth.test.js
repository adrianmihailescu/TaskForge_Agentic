import test from 'node:test';
import assert from 'node:assert/strict';
import { requireRole } from './roles.js';

function invokeRole(role, allowedRoles) {
  let responseStatus;
  let responseBody;
  let passed = false;
  const req = { user: { role } };
  const res = {
    status(code) { responseStatus = code; return this; },
    json(body) { responseBody = body; return this; },
  };
  requireRole(...allowedRoles)(req, res, () => { passed = true; });
  return { responseStatus, responseBody, passed };
}

test('role guard continues for an allowed role', () => {
  assert.deepEqual(invokeRole('project_manager', ['project_manager']), {
    responseStatus: undefined, responseBody: undefined, passed: true,
  });
});

test('role guard rejects a role that is not allowed', () => {
  const result = invokeRole('viewer', ['project_manager']);
  assert.equal(result.passed, false);
  assert.equal(result.responseStatus, 403);
  assert.match(result.responseBody.message, /permission/i);
});
