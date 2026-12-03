import test from 'node:test';
import assert from 'node:assert/strict';
import { makeTaskNumber } from './taskNumber.js';

test('task number uses the capitalized project prefix and normalized title', () => {
  assert.equal(
    makeTaskNumber('Website Refresh', 1, 'Build responsive project overview'),
    'WEB-1-BUILD-RESPONSIVE-PROJECT-OVERVIEW',
  );
});

test('task number normalization handles punctuation and empty values', () => {
  assert.equal(makeTaskNumber('QA & Release', 7, '  Fix: café login!  '), 'QAR-7-FIX-CAFE-LOGIN');
  assert.equal(makeTaskNumber('✨', 1, '---'), 'TSK-1-TASK');
});
