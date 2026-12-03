import test from 'node:test';
import assert from 'node:assert/strict';
import { canRoleTransitionTask, isValidTaskTransition } from './workflow.js';

test('workflow permits only adjacent forward transitions', () => {
  assert.equal(isValidTaskTransition('Backlog', 'To Do'), true);
  assert.equal(isValidTaskTransition('To Do', 'In Progress'), true);
  assert.equal(isValidTaskTransition('In Progress', 'Testing'), true);
  assert.equal(isValidTaskTransition('Backlog', 'Testing'), false);
  assert.equal(isValidTaskTransition('To Do', 'Done'), false);
});

test('testing can finish or return a task for rework', () => {
  assert.equal(isValidTaskTransition('Testing', 'Done'), true);
  assert.equal(isValidTaskTransition('Testing', 'In Progress'), true);
});

test('only managers can reopen a completed task', () => {
  assert.equal(isValidTaskTransition('Done', 'In Progress'), true);
  assert.equal(canRoleTransitionTask('project_manager', false, 'Done', 'In Progress'), true);
  assert.equal(canRoleTransitionTask('developer', true, 'Done', 'In Progress'), false);
});

test('developers can progress assigned tasks but not unassigned tasks', () => {
  assert.equal(canRoleTransitionTask('developer', true, 'To Do', 'In Progress'), true);
  assert.equal(canRoleTransitionTask('developer', false, 'To Do', 'In Progress'), false);
  assert.equal(canRoleTransitionTask('developer', true, 'In Progress', 'Done'), false);
});

test('testers can complete or return tasks from testing only', () => {
  assert.equal(canRoleTransitionTask('tester', false, 'Testing', 'Done'), true);
  assert.equal(canRoleTransitionTask('tester', false, 'Testing', 'In Progress'), true);
  assert.equal(canRoleTransitionTask('tester', false, 'To Do', 'Testing'), false);
});
