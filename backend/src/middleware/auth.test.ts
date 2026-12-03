import test from 'node:test';
import assert from 'node:assert/strict';
import type { Request, Response, NextFunction } from 'express';
import { requireRole } from './roles.js';

function invokeRole(role: string | undefined, allowedRoles: Parameters<typeof requireRole>): {
  responseStatus: number | undefined;
  responseBody: { message: string } | undefined;
  passed: boolean;
} {
  let responseStatus: number | undefined;
  let responseBody: { message: string } | undefined;
  let passed = false;
  const req = { user: role ? { role } : undefined } as Request;
  const res = {
    status(code: number) { responseStatus = code; return this; },
    json(body: { message: string }) { responseBody = body; return this; },
  } as unknown as Response;
  const next: NextFunction = () => { passed = true; };
  requireRole(...allowedRoles)(req, res, next);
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
  assert.match(result.responseBody?.message || '', /permission/i);
});

test('role guard rejects unauthenticated requests', () => {
  const result = invokeRole(undefined, ['project_manager']);
  assert.equal(result.passed, false);
  assert.equal(result.responseStatus, 403);
});
