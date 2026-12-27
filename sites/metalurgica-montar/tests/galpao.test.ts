import test from 'node:test';
import assert from 'node:assert/strict';
import { FASES, infoPecas, ordemTipos, pecas } from '../src/lib/galpao.ts';
import { posicaoCamera, projetar, quadroEm, quadros } from '../src/lib/camera.ts';
import { FOV } from '../src/lib/camera.ts';
import { PerspectiveCamera, Vector3 } from 'three';

test('toda fase tem peças e todo tipo tem descrição', () => {
  for (const f of FASES) assert.ok(pecas.some((p) => p.fase === f), f);
  assert.deepEqual([...new Set(pecas.map((p) => p.tipo))].sort(), [...ordemTipos].sort());
  for (const t of ordemTipos) assert.ok(infoPecas[t].funcao);
});

test('peças têm comprimento e ordem válida', () => {
  for (const p of pecas) {
    assert.ok(Math.hypot(...p.a.map((v, i) => v - p.b[i])) > 0.01, p.grupo);
    assert.ok(p.ordem >= 0 && p.ordem <= 1, p.grupo);
  }
});

test('projeção do SVG coincide com a câmera do Three.js', () => {
  for (const q of quadros) {
    const cam = new PerspectiveCamera(FOV, 1, 0.1, 500);
    cam.position.set(...posicaoCamera(q));
    cam.lookAt(...q.alvo);
    cam.updateMatrixWorld();
    for (const p of [pecas[0].a, pecas[60].b, pecas.at(-1)!.a]) {
      const v = new Vector3(...p).project(cam);
      const [x, y] = projetar(p, q);
      assert.ok(Math.abs(v.x / 2 - x) < 1e-6 && Math.abs(-v.y / 2 - y) < 1e-6);
    }
  }
});

test('quadros intermediários ficam dentro dos extremos', () => {
  assert.deepEqual(quadroEm(0), quadros[0]);
  assert.deepEqual(quadroEm(5), quadros[5]);
  assert.equal(quadroEm(9).az, quadros[5].az);
});
