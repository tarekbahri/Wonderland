import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyCueSlots } from '../stage/calibration';
import type { SavedStageProject } from '../types/stage';
import { persistSavedProjects, upsertSavedProjectSafe } from './projectStorage';

function makeDummyProject(id = 'proj-test-1'): SavedStageProject {
  return {
    version: 1,
    id,
    name: 'Test Mainstage',
    updatedAt: 1700000000000,
    blocks: [],
    stageConfig: { shape: 'cube', scaleW: 2, scaleH: 1 },
    ledConfig: { width: 4, height: 2, useMedia: false, videoPlaying: true, mappingMode: 'unified' },
    trussConfig: { subType: 'truss_vertical', spanLength: 2, whiteCanopy: true },
    modelCalibrations: {},
    laserGroups: {},
    logoLasText: 'BEYOND3D',
    savedCues: createEmptyCueSlots(),
  };
}

describe('projectStorage quota & write safety', () => {
  it('returns ok=true when storage write succeeds', () => {
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, v);
      },
      removeItem: (k: string) => {
        mem.delete(k);
      },
    };
    const res = upsertSavedProjectSafe(makeDummyProject(), storage);
    assert.equal(res.ok, true);
    assert.equal(res.quotaExceeded, false);
    assert.equal(res.projects.length, 1);
  });

  it('detects QuotaExceededError cleanly without crashing', () => {
    const quotaStorage = {
      getItem: () => null,
      setItem: () => {
        const err = new Error('Storage quota exceeded');
        err.name = 'QuotaExceededError';
        throw err;
      },
      removeItem: () => undefined,
    };

    const pRes = persistSavedProjects([makeDummyProject()], quotaStorage);
    assert.equal(pRes.ok, false);
    assert.equal(pRes.quotaExceeded, true);

    const uRes = upsertSavedProjectSafe(makeDummyProject(), quotaStorage);
    assert.equal(uRes.ok, false);
    assert.equal(uRes.quotaExceeded, true);
    assert.equal(uRes.projects.length, 1);
  });

  it('flags non-quota write failures cleanly', () => {
    const blockedStorage = {
      setItem: () => {
        throw new Error('SecurityError');
      },
    };
    const res = persistSavedProjects([makeDummyProject()], blockedStorage);
    assert.equal(res.ok, false);
    assert.equal(res.quotaExceeded, false);
  });
});
